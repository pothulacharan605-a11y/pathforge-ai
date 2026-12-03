import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInitialState } from './seedData.js';
import {
  resolveApiKey,
  generateAgentChatReply,
  generateWeeklyPlan,
  generateSkillChallenge,
  generateProjectBlueprint,
  generateCareerDiscovery
} from './gemini.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const STATE_FILE = path.join(DATA_DIR, 'student-state.json');

function loadState() {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (!parsed.discover || !parsed.discover.questionBanks) {
        parsed.discover = createInitialState().discover;
        saveState(parsed);
      }
      return parsed;
    }
  } catch (err) {
    console.warn('Could not load saved state, initializing fresh seed:', err.message);
  }
  const initial = createInitialState();
  saveState(initial);
  return initial;
}

function saveState(state) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  state.profile.lastUpdated = new Date().toISOString();
  fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
  return state;
}

function applyDecisionAction(state, decision) {
  const { actionType, payload = {} } = decision;

  if (actionType === 'adjust_hours' && typeof payload.weeklyHours === 'number') {
    state.profile.weeklyHours = payload.weeklyHours;
    state.weeklyPlan.weekLabel = `Adjusted Week (${payload.weeklyHours} hrs budget)`;
    const scale = payload.weeklyHours / 14;
    state.weeklyPlan.days = state.weeklyPlan.days.map((d) => ({
      ...d,
      minutes: Math.max(25, Math.round(d.minutes * Math.min(1, Math.max(0.55, scale))))
    }));
  } else if (actionType === 'switch_track' && payload.trackId) {
    const track = state.roadmap.tracks.find((t) => t.id === payload.trackId);
    if (track) {
      state.roadmap.activeTrackId = track.id;
      state.profile.targetRole = `${track.title} Intern`;
    }
  } else if (actionType === 'pin_skill_focus' && payload.skillId) {
    state.skills = state.skills.map((s) =>
      s.id === payload.skillId ? { ...s, priority: 'critical' } : s
    );
  } else if (actionType === 'choose_career') {
    if (payload.careerTitle) {
      state.profile.targetRole = payload.careerTitle;
    }
    if (payload.stage) {
      state.discover.stage = payload.stage;
      if (payload.stage === 'class10') state.profile.year = 'Class 10 Student';
      if (payload.stage === 'class12') state.profile.year = 'Intermediate / Class 12';
      if (payload.stage === 'undergrad') state.profile.year = '2nd Year B.Tech';
    }
    if (payload.mappedTrackId) {
      const track = state.roadmap.tracks.find((t) => t.id === payload.mappedTrackId);
      if (track) state.roadmap.activeTrackId = track.id;
    }
  }
}

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    hasEnvGeminiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10),
    hasRequestGeminiKey: Boolean(resolveApiKey(req))
  });
});

app.get('/api/state', (_req, res) => {
  const state = loadState();
  res.json(state);
});

app.put('/api/state', (req, res) => {
  const nextState = req.body;
  if (!nextState || typeof nextState !== 'object' || !nextState.profile) {
    return res.status(400).json({ error: 'Invalid student state payload' });
  }
  saveState(nextState);
  res.json(nextState);
});

app.post('/api/state/reset', (_req, res) => {
  const fresh = createInitialState();
  saveState(fresh);
  res.json(fresh);
});

app.post('/api/roadmap/propose-switch', (req, res) => {
  const { trackId } = req.body || {};
  const state = loadState();
  const track = state.roadmap.tracks.find((t) => t.id === trackId);
  if (!track) return res.status(404).json({ error: 'Track not found' });

  if (track.id === state.roadmap.activeTrackId) {
    return res.json({ state, message: 'Already on this track' });
  }

  const existing = state.pendingDecisions.find(
    (d) => d.status === 'pending' && d.actionType === 'switch_track' && d.payload?.trackId === trackId
  );
  if (!existing) {
    state.pendingDecisions.unshift({
      id: `dec-${Date.now()}`,
      title: `Switch active career roadmap to "${track.title}"?`,
      source: 'Roadmap Pathway Explorer (Block 2)',
      reason: `You selected ${track.title} (${track.fitScore}% fit). Compass keeps your completed core skills and asks your confirmation before rewriting your target milestones.`,
      impactSummary: [
        `Sets active roadmap track to ${track.title}`,
        `Updates target role to "${track.title} Intern"`,
        'Preserves existing completed skill & project progress'
      ],
      actionType: 'switch_track',
      payload: { trackId: track.id },
      status: 'pending',
      createdAt: new Date().toISOString()
    });
    saveState(state);
  }
  res.json({ state });
});

app.post('/api/agent/decisions/:id/resolve', (req, res) => {
  const { id } = req.params;
  const { decision: outcome } = req.body || {};
  if (!['approved', 'dismissed'].includes(outcome)) {
    return res.status(400).json({ error: 'decision must be "approved" or "dismissed"' });
  }
  const state = loadState();
  const target = state.pendingDecisions.find((d) => d.id === id);
  if (!target) return res.status(404).json({ error: 'Decision proposal not found' });

  target.status = outcome;
  target.resolvedAt = new Date().toISOString();

  if (outcome === 'approved') {
    applyDecisionAction(state, target);
    state.agentMessages.push({
      id: `msg-${Date.now()}`,
      role: 'assistant',
      timestamp: new Date().toISOString(),
      content: `Applied your decision: **${target.title}**. Your Roadmap, Weekly Action Plan, and PathForge priorities are now synced.`
    });
  } else {
    state.agentMessages.push({
      id: `msg-${Date.now()}`,
      role: 'assistant',
      timestamp: new Date().toISOString(),
      content: `Understood—kept your current plan unchanged and dismissed: "${target.title}". You remain in full control.`
    });
  }

  saveState(state);
  res.json({ state });
});

app.post('/api/agent/chat', async (req, res) => {
  const { message } = req.body || {};
  if (!message || !String(message).trim()) {
    return res.status(400).json({ error: 'Message is required' });
  }
  const state = loadState();
  const userMsg = {
    id: `msg-u-${Date.now()}`,
    role: 'user',
    timestamp: new Date().toISOString(),
    content: String(message).trim()
  };
  state.agentMessages.push(userMsg);

  const apiKey = resolveApiKey(req);
  const result = await generateAgentChatReply({
    apiKey,
    state,
    userMessage: userMsg.content
  });

  state.agentMessages.push({
    id: `msg-a-${Date.now() + 1}`,
    role: 'assistant',
    timestamp: new Date().toISOString(),
    mode: result.mode,
    content: result.reply,
    suggestedNextAction: result.suggestedNextAction || null
  });

  if (result.proposal) {
    state.pendingDecisions.unshift({
      id: `dec-${Date.now()}`,
      title: result.proposal.title,
      source: 'Compass Career Agent (Block 8)',
      reason: result.proposal.reason,
      impactSummary: result.proposal.impactSummary || [],
      actionType: result.proposal.actionType,
      payload: result.proposal.payload || {},
      status: 'pending',
      createdAt: new Date().toISOString()
    });
  }

  saveState(state);
  res.json({ state, mode: result.mode });
});

app.post('/api/agent/weekly-plan', async (req, res) => {
  const state = loadState();
  const apiKey = resolveApiKey(req);
  const result = await generateWeeklyPlan({ apiKey, state });
  state.weeklyPlan = result.plan;
  state.agentMessages.push({
    id: `msg-wp-${Date.now()}`,
    role: 'assistant',
    timestamp: new Date().toISOString(),
    mode: result.mode,
    content: `Generated a fresh 7-day plan (${result.plan.weekLabel}) focused on **${result.plan.focusTheme}**.`
  });
  saveState(state);
  res.json({ state, mode: result.mode });
});

app.post('/api/agent/challenge', async (req, res) => {
  const { skillName } = req.body || {};
  const state = loadState();
  const chosenSkill = skillName || state.skills[0]?.name || 'PostgreSQL & SQL';
  const apiKey = resolveApiKey(req);
  const result = await generateSkillChallenge({ apiKey, state, skillName: chosenSkill });
  state.challenges.unshift(result.challenge);
  saveState(state);
  res.json({ state, challenge: result.challenge, mode: result.mode });
});

app.post('/api/agent/project-plan', async (req, res) => {
  const { ideaPrompt } = req.body || {};
  const state = loadState();
  const apiKey = resolveApiKey(req);
  const result = await generateProjectBlueprint({ apiKey, state, ideaPrompt });
  state.projects.unshift(result.project);
  saveState(state);
  res.json({ state, project: result.project, mode: result.mode });
});

app.post('/api/discover/assess', async (req, res) => {
  const { stage, eduLevel, age, customDegree, answers, interestsNote } = req.body || {};
  const state = loadState();
  const nextStage = stage || state.discover.stage || 'undergrad';
  const nextEdu = eduLevel || state.discover.eduLevel || 'btech';
  const nextAge = Number(age) || state.discover.age || 19;
  const nextAnswers = answers || state.discover.answers || {};
  const nextNote = typeof interestsNote === 'string' ? interestsNote : state.discover.interestsNote;

  const apiKey = resolveApiKey(req);
  const result = await generateCareerDiscovery({
    apiKey,
    stage: nextStage,
    eduLevel: nextEdu,
    age: nextAge,
    customDegree: customDegree || '',
    answers: nextAnswers,
    interestsNote: nextNote
  });

  state.discover.stage = nextStage;
  state.discover.eduLevel = nextEdu;
  state.discover.age = nextAge;
  state.discover.answers = nextAnswers;
  state.discover.interestsNote = nextNote;
  state.discover.recommendations = result.recommendations;
  state.discover.lastAssessmentSummary = result.summary;

  state.agentMessages.push({
    id: `msg-disc-${Date.now()}`,
    role: 'assistant',
    timestamp: new Date().toISOString(),
    mode: result.mode,
    content: result.summary,
    suggestedNextAction: `Review your top match (${result.recommendations[0]?.title}) and click "Choose This Career" to sync your roadmap.`
  });

  saveState(state);
  res.json({ state, summary: result.summary, mode: result.mode });
});

app.post('/api/discover/choose-career', (req, res) => {
  const { careerTitle, stagePath, mappedTrackId } = req.body || {};
  if (!careerTitle) return res.status(400).json({ error: 'careerTitle is required' });
  const state = loadState();

  const existing = state.pendingDecisions.find(
    (d) => d.status === 'pending' && d.actionType === 'choose_career' && d.payload?.careerTitle === careerTitle
  );

  if (!existing) {
    state.pendingDecisions.unshift({
      id: `dec-${Date.now()}`,
      title: `Adopt "${careerTitle}" as your primary career goal?`,
      source: 'AI Career Discovery (Block 1)',
      reason: stagePath
        ? `Recommended path: ${stagePath}. Approving this locks your target goal and aligns your Roadmap, Skill Gaps, and Weekly Plan.`
        : 'Approving this updates your target role and aligns your Roadmap, Skill Gaps, and Weekly Plan.',
      impactSummary: [
        `Sets your PathForge target role to "${careerTitle}"`,
        `Syncs Roadmap (Block 2) to the matching track`,
        'Keeps you in control before changing your active milestones'
      ],
      actionType: 'choose_career',
      payload: {
        careerTitle,
        stage: state.discover.stage,
        mappedTrackId: mappedTrackId || 'ai-fullstack'
      },
      status: 'pending',
      createdAt: new Date().toISOString()
    });
    saveState(state);
  }

  res.json({ state });
});

// Serve production frontend if built
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`PathForge AI server running on http://localhost:${PORT}`);
});
