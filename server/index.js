import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  resolveApiKey,
  generateAgentChatReply,
  generateWeeklyPlan,
  generateSkillChallenge,
  generateProjectBlueprint,
  generateCareerDiscovery,
  generateTailoredCareerOS
} from './gemini.js';
import {
  resolveSupabaseConfig,
  loadStudentState,
  saveStudentState,
  resetStudentState,
  logCareerAssessment,
  testSupabaseConnection
} from './supabase.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
      if (payload.stage === 'class12') state.profile.year = 'Intermediate (12th)';
      if (payload.stage === 'undergrad') state.profile.year = 'B.Tech Undergrad';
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

app.get('/api/health', async (req, res) => {
  const supaCfg = resolveSupabaseConfig(req);
  const supaTest = supaCfg ? await testSupabaseConnection(req) : { connected: false };
  res.json({
    ok: true,
    hasEnvGeminiKey: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10),
    hasRequestGeminiKey: Boolean(resolveApiKey(req)),
    hasSupabaseConfig: Boolean(supaCfg),
    supabaseConnected: Boolean(supaTest.connected),
    storageMode: supaTest.connected ? 'supabase' : 'local'
  });
});

app.post('/api/supabase/test', async (req, res) => {
  const result = await testSupabaseConnection(req);
  res.json(result);
});

app.get('/api/state', async (req, res) => {
  const { state, storageMode } = await loadStudentState(req);
  res.json({ ...state, _storageMode: storageMode });
});

app.put('/api/state', async (req, res) => {
  const nextState = { ...req.body };
  delete nextState._storageMode;
  if (!nextState || typeof nextState !== 'object' || !nextState.profile) {
    return res.status(400).json({ error: 'Invalid student state payload' });
  }
  const { state, storageMode } = await saveStudentState(req, nextState);
  res.json({ ...state, _storageMode: storageMode });
});

app.post('/api/state/reset', async (req, res) => {
  const { state, storageMode } = await resetStudentState(req);
  res.json({ ...state, _storageMode: storageMode });
});

app.post('/api/roadmap/propose-switch', async (req, res) => {
  const { trackId } = req.body || {};
  const { state, storageMode } = await loadStudentState(req);
  const track = state.roadmap.tracks.find((t) => t.id === trackId);
  if (!track) return res.status(404).json({ error: 'Track not found' });

  if (track.id === state.roadmap.activeTrackId) {
    return res.json({ state: { ...state, _storageMode: storageMode }, message: 'Already on this track' });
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
    const saved = await saveStudentState(req, state);
    return res.json({ state: { ...saved.state, _storageMode: saved.storageMode } });
  }
  res.json({ state: { ...state, _storageMode: storageMode } });
});

app.post('/api/agent/decisions/:id/resolve', async (req, res) => {
  const { id } = req.params;
  const { decision: outcome } = req.body || {};
  if (!['approved', 'dismissed'].includes(outcome)) {
    return res.status(400).json({ error: 'decision must be "approved" or "dismissed"' });
  }
  const { state } = await loadStudentState(req);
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

  const saved = await saveStudentState(req, state);
  res.json({ state: { ...saved.state, _storageMode: saved.storageMode } });
});

app.post('/api/agent/chat', async (req, res) => {
  const { message } = req.body || {};
  if (!message || !String(message).trim()) {
    return res.status(400).json({ error: 'Message is required' });
  }
  const { state } = await loadStudentState(req);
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

  const saved = await saveStudentState(req, state);
  res.json({ state: { ...saved.state, _storageMode: saved.storageMode }, mode: result.mode });
});

app.post('/api/agent/weekly-plan', async (req, res) => {
  const { state } = await loadStudentState(req);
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
  const saved = await saveStudentState(req, state);
  res.json({ state: { ...saved.state, _storageMode: saved.storageMode }, mode: result.mode });
});

app.post('/api/agent/challenge', async (req, res) => {
  const { skillName } = req.body || {};
  const { state } = await loadStudentState(req);
  const chosenSkill = skillName || state.skills[0]?.name || 'PostgreSQL & SQL';
  const apiKey = resolveApiKey(req);
  const result = await generateSkillChallenge({ apiKey, state, skillName: chosenSkill });
  state.challenges.unshift(result.challenge);
  const saved = await saveStudentState(req, state);
  res.json({
    state: { ...saved.state, _storageMode: saved.storageMode },
    challenge: result.challenge,
    mode: result.mode
  });
});

app.post('/api/agent/project-plan', async (req, res) => {
  const { ideaPrompt } = req.body || {};
  const { state } = await loadStudentState(req);
  const apiKey = resolveApiKey(req);
  const result = await generateProjectBlueprint({ apiKey, state, ideaPrompt });
  state.projects.unshift(result.project);
  const saved = await saveStudentState(req, state);
  res.json({
    state: { ...saved.state, _storageMode: saved.storageMode },
    project: result.project,
    mode: result.mode
  });
});

app.post('/api/discover/assess', async (req, res) => {
  const { stage, eduLevel, age, customDegree, answers, interestsNote } = req.body || {};
  const { state } = await loadStudentState(req);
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

  await logCareerAssessment(req, {
    eduLevel: nextEdu,
    age: nextAge,
    answers: nextAnswers,
    topRecommendation: result.recommendations[0]?.title
  });

  const saved = await saveStudentState(req, state);
  res.json({
    state: { ...saved.state, _storageMode: saved.storageMode },
    summary: result.summary,
    mode: result.mode
  });
});

app.post('/api/path/generate', async (req, res) => {
  const { stage, eduLevel, age, studentName, customDegree, answers, interestsNote } = req.body || {};
  const { state } = await loadStudentState(req);
  const nextStage = stage || state.discover.stage || 'undergrad';
  const nextEdu = eduLevel || state.discover.eduLevel || 'btech';
  const nextAge = Number(age) || state.discover.age || 19;
  const nextAnswers = answers || state.discover.answers || {};
  const nextNote = typeof interestsNote === 'string' ? interestsNote : state.discover.interestsNote;

  const apiKey = resolveApiKey(req);
  const forged = await generateTailoredCareerOS({
    apiKey,
    state,
    stage: nextStage,
    eduLevel: nextEdu,
    age: nextAge,
    customDegree: customDegree || '',
    answers: nextAnswers,
    interestsNote: nextNote
  });

  const topMatch = forged.discovery.recommendations[0];
  const yearLabel =
    nextEdu === 'class10'
      ? 'Class 10 Student'
      : nextEdu === 'class12'
        ? 'Intermediate (12th)'
        : nextEdu === 'btech'
          ? 'B.Tech Undergrad'
          : customDegree?.trim() || 'Custom Degree Student';

  state.profile = {
    ...state.profile,
    name: studentName?.trim() || state.profile.name,
    age: nextAge,
    year: yearLabel,
    major: customDegree?.trim() || (nextEdu === 'class10' ? 'Secondary School (Class 10)' : nextEdu === 'class12' ? 'Intermediate (11th–12th)' : state.profile.major),
    targetRole: topMatch?.title || state.profile.targetRole,
    weeklyHours: nextEdu === 'class10' ? 6 : nextEdu === 'class12' ? 9 : 12
  };

  state.discover = {
    ...state.discover,
    stage: nextStage,
    eduLevel: nextEdu,
    age: nextAge,
    answers: nextAnswers,
    interestsNote: nextNote,
    recommendations: forged.discovery.recommendations,
    lastAssessmentSummary: forged.discovery.summary
  };

  // Replace or prepend the newly generated study-tailored track & set active
  state.roadmap.tracks = [
    forged.customTrack,
    ...state.roadmap.tracks.filter((t) => t.id !== forged.customTrack.id)
  ];
  state.roadmap.activeTrackId = forged.customTrack.id;

  // Update skills, active project, and weekly plan to match the student's study & query answers
  state.skills = forged.skills;
  state.projects = [
    forged.project,
    ...state.projects.filter((p) => p.id !== forged.project.id).map((p) => ({ ...p, status: 'idea' }))
  ];
  state.weeklyPlan = forged.weeklyPlan;

  state.agentMessages.push({
    id: `msg-forge-${Date.now()}`,
    role: 'assistant',
    timestamp: new Date().toISOString(),
    mode: forged.mode,
    content: `Forged your personalized **${yearLabel} (Age ${nextAge})** path toward **${topMatch?.title}**! Your Roadmap, Skill Gaps, Starter Project, and Weekly Plan are now 100% aligned with your study level and answers.`,
    suggestedNextAction: forged.weeklyPlan?.days?.[0]?.task || `Start Milestone 1 in your Roadmap.`
  });

  await logCareerAssessment(req, {
    eduLevel: nextEdu,
    age: nextAge,
    answers: nextAnswers,
    topRecommendation: topMatch?.title
  });

  const saved = await saveStudentState(req, state);
  res.json({
    state: { ...saved.state, _storageMode: saved.storageMode },
    summary: forged.discovery.summary,
    recommendations: forged.discovery.recommendations,
    mode: forged.mode
  });
});

app.post('/api/discover/choose-career', async (req, res) => {
  const { careerTitle, stagePath, mappedTrackId } = req.body || {};
  if (!careerTitle) return res.status(400).json({ error: 'careerTitle is required' });
  const { state, storageMode } = await loadStudentState(req);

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
    const saved = await saveStudentState(req, state);
    return res.json({ state: { ...saved.state, _storageMode: saved.storageMode } });
  }

  res.json({ state: { ...state, _storageMode: storageMode } });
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
