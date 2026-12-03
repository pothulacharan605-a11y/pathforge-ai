import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import crypto from 'node:crypto';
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
  generateTailoredCareerOS,
  evaluateMockInterviewAnswer,
  optimizeResumeForRole
} from './gemini.js';
import {
  hashPassword,
  verifyPassword,
  createSessionToken,
  verifySessionToken,
  findUserByEmail,
  createOrUpdateUser,
  savePendingOtp,
  verifyPendingOtp,
  loadWorkspace,
  saveWorkspace,
  recordAssessment,
  isSupabaseConfiguredOnBackend
} from './db.js';
import { isEmailDeliveryConfigured, sendVerificationOtpEmail } from './mailer.js';
import { createInitialState } from './seedData.js';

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

function getBearerUser(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return verifySessionToken(token);
}

function requireAuth(req, res, next) {
  const user = getBearerUser(req);
  if (!user) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }
  req.user = user;
  next();
}

function makeInitials(name) {
  return String(name || 'PF')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'PF';
}

const app = express();
const PORT = Number(process.env.PORT) || 3001;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

function getOriginUrl(req) {
  const proto = req.headers['x-forwarded-proto'] || req.protocol || 'http';
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  return `${proto}://${host}`;
}

function isGoogleOAuthConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID?.trim() && process.env.GOOGLE_CLIENT_SECRET?.trim());
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    database: isSupabaseConfiguredOnBackend() ? 'supabase' : 'persistent-db',
    aiConfigured: Boolean(resolveApiKey()),
    googleOAuthEnabled: isGoogleOAuthConfigured(),
    emailOtpDelivery: isEmailDeliveryConfigured()
  });
});

// Authentication Routes (Sign Up + One-Time Verification OTP + Sign In + Gmail/Google OAuth)
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim();

  if (!cleanName || cleanName.length < 2) {
    return res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
  }
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid Gmail or email address.' });
  }
  if (!password || String(password).length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  const existing = await findUserByEmail(cleanEmail);
  if (existing && existing.password_hash && existing.email_verified) {
    return res.status(409).json({ error: 'An account with this email already exists. Please Sign In.' });
  }

  await createOrUpdateUser({
    email: cleanEmail,
    fullName: cleanName,
    passwordHash: hashPassword(String(password)),
    authProvider: 'email',
    emailVerified: false
  });

  const code = String(crypto.randomInt(100000, 1000000));
  await savePendingOtp(cleanEmail, code);

  let delivery = { delivered: false, provider: 'none' };
  try {
    delivery = await sendVerificationOtpEmail({ toEmail: cleanEmail, fullName: cleanName, code });
  } catch (err) {
    console.warn('OTP email send failed, falling back to instant code:', err.message);
  }

  res.status(201).json({
    requiresVerification: true,
    email: cleanEmail,
    deliveryProvider: delivery.provider,
    ...(delivery.delivered ? {} : { otpPreview: code })
  });
});

app.post('/api/auth/verify-otp', async (req, res) => {
  const { email, code } = req.body || {};
  const result = await verifyPendingOtp(email, code);
  if (!result.ok) {
    return res.status(400).json({ error: result.error });
  }
  const user = result.user;
  const token = createSessionToken(user);
  const workspace = await loadWorkspace(user.email, user.full_name);

  res.json({
    token,
    user: {
      name: user.full_name,
      email: user.email,
      initials: makeInitials(user.full_name),
      provider: user.auth_provider
    },
    state: workspace
  });
});

app.post('/api/auth/resend-otp', async (req, res) => {
  const cleanEmail = String(req.body?.email || '').trim().toLowerCase();
  const user = await findUserByEmail(cleanEmail);
  if (!user) {
    return res.status(404).json({ error: 'No pending account found for this email.' });
  }

  const code = String(crypto.randomInt(100000, 1000000));
  await savePendingOtp(cleanEmail, code);

  let delivery = { delivered: false, provider: 'none' };
  try {
    delivery = await sendVerificationOtpEmail({ toEmail: cleanEmail, fullName: user.full_name, code });
  } catch (err) {
    console.warn('OTP resend warning:', err.message);
  }

  res.json({
    ok: true,
    email: cleanEmail,
    deliveryProvider: delivery.provider,
    ...(delivery.delivered ? {} : { otpPreview: code })
  });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();

  if (!cleanEmail || !password) {
    return res.status(400).json({ error: 'Email ID and password are required.' });
  }

  const user = await findUserByEmail(cleanEmail);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email ID or password.' });
  }
  if (!user.password_hash) {
    return res.status(400).json({ error: 'This account uses Gmail / Google Sign-In. Click "Sign in with Google".' });
  }
  if (!verifyPassword(String(password), user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email ID or password.' });
  }

  if (user.email_verified === false) {
    const code = String(crypto.randomInt(100000, 1000000));
    await savePendingOtp(cleanEmail, code);
    let delivery = { delivered: false, provider: 'none' };
    try {
      delivery = await sendVerificationOtpEmail({ toEmail: cleanEmail, fullName: user.full_name, code });
    } catch (err) {
      console.warn('OTP send on unverified login warning:', err.message);
    }
    return res.status(200).json({
      requiresVerification: true,
      email: cleanEmail,
      deliveryProvider: delivery.provider,
      ...(delivery.delivered ? {} : { otpPreview: code })
    });
  }

  const token = createSessionToken(user);
  const workspace = await loadWorkspace(user.email, user.full_name);

  res.json({
    token,
    user: {
      name: user.full_name,
      email: user.email,
      initials: makeInitials(user.full_name),
      provider: user.auth_provider
    },
    state: workspace
  });
});

// Real Google / Gmail OAuth 2.0 Start + Callback (when GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET are configured)
app.get('/api/auth/google/start', (req, res) => {
  if (!isGoogleOAuthConfigured()) {
    return res.redirect('/?google_oauth=unconfigured');
  }
  const redirectUri = `${getOriginUrl(req)}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID.trim(),
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'select_account'
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

app.get('/api/auth/google/callback', async (req, res) => {
  const { code } = req.query;
  if (!code || !isGoogleOAuthConfigured()) {
    return res.redirect('/?auth_error=google_oauth_failed');
  }

  try {
    const redirectUri = `${getOriginUrl(req)}/api/auth/google/callback`;
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: String(code),
        client_id: process.env.GOOGLE_CLIENT_ID.trim(),
        client_secret: process.env.GOOGLE_CLIENT_SECRET.trim(),
        redirect_uri: redirectUri,
        grant_type: 'authorization_code'
      })
    });
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      return res.redirect('/?auth_error=google_token_error');
    }

    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` }
    });
    const profile = await userRes.json();
    if (!profile.email) {
      return res.redirect('/?auth_error=google_email_missing');
    }

    const user = await createOrUpdateUser({
      email: profile.email,
      fullName: profile.name || profile.email.split('@')[0],
      authProvider: 'google',
      emailVerified: true
    });
    const sessionToken = createSessionToken(user);
    res.redirect(`/?auth_token=${encodeURIComponent(sessionToken)}`);
  } catch (err) {
    console.warn('Google OAuth callback error:', err.message);
    res.redirect('/?auth_error=google_callback_error');
  }
});

// Direct Gmail Sign-In fallback (verifies Gmail via one-time OTP when OAuth client isn't configured)
app.post('/api/auth/google', async (req, res) => {
  const { email, name, skipOtp } = req.body || {};
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || cleanEmail.split('@')[0] || 'Student').trim();

  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'Please enter a valid Gmail address.' });
  }

  const existing = await findUserByEmail(cleanEmail);
  if (existing && existing.email_verified && skipOtp !== false) {
    const token = createSessionToken(existing);
    const workspace = await loadWorkspace(existing.email, existing.full_name);
    return res.json({
      token,
      user: {
        name: existing.full_name,
        email: existing.email,
        initials: makeInitials(existing.full_name),
        provider: 'google'
      },
      state: workspace
    });
  }

  await createOrUpdateUser({
    email: cleanEmail,
    fullName: existing?.full_name || cleanName,
    passwordHash: existing?.password_hash || null,
    authProvider: 'google',
    emailVerified: Boolean(existing?.email_verified)
  });

  if (!existing?.email_verified) {
    const code = String(crypto.randomInt(100000, 1000000));
    await savePendingOtp(cleanEmail, code);
    let delivery = { delivered: false, provider: 'none' };
    try {
      delivery = await sendVerificationOtpEmail({ toEmail: cleanEmail, fullName: cleanName, code });
    } catch (err) {
      console.warn('Gmail OTP send warning:', err.message);
    }
    return res.json({
      requiresVerification: true,
      email: cleanEmail,
      deliveryProvider: delivery.provider,
      ...(delivery.delivered ? {} : { otpPreview: code })
    });
  }

  const user = await findUserByEmail(cleanEmail);
  const token = createSessionToken(user);
  const workspace = await loadWorkspace(user.email, user.full_name);

  res.json({
    token,
    user: {
      name: user.full_name,
      email: user.email,
      initials: makeInitials(user.full_name),
      provider: 'google'
    },
    state: workspace
  });
});

app.get('/api/auth/me', requireAuth, async (req, res) => {
  const workspace = await loadWorkspace(req.user.email, req.user.name);
  res.json({
    user: {
      name: req.user.name,
      email: req.user.email,
      initials: makeInitials(req.user.name),
      provider: req.user.provider || 'email'
    },
    state: workspace
  });
});

// Workspace State Routes
app.get('/api/state', requireAuth, async (req, res) => {
  const state = await loadWorkspace(req.user.email, req.user.name);
  res.json(state);
});

app.put('/api/state', requireAuth, async (req, res) => {
  const nextState = { ...req.body };
  if (!nextState || typeof nextState !== 'object' || !nextState.profile) {
    return res.status(400).json({ error: 'Invalid student state payload' });
  }
  const saved = await saveWorkspace(req.user.email, nextState);
  res.json(saved);
});

app.post('/api/state/reset', requireAuth, async (req, res) => {
  const fresh = createInitialState();
  fresh.profile.email = req.user.email;
  fresh.profile.name = req.user.name || fresh.profile.name;
  const saved = await saveWorkspace(req.user.email, fresh);
  res.json(saved);
});

// Block 2: Roadmap
app.post('/api/roadmap/propose-switch', requireAuth, async (req, res) => {
  const { trackId } = req.body || {};
  const state = await loadWorkspace(req.user.email, req.user.name);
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
      reason: `You selected ${track.title} (${track.fitScore}% fit). PathForge keeps your completed core skills and asks your confirmation before rewriting your target milestones.`,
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
    await saveWorkspace(req.user.email, state);
  }
  res.json({ state });
});

// Block 3: Courses Enrollment & Lesson Progress
app.post('/api/courses/:id/enroll', requireAuth, async (req, res) => {
  const state = await loadWorkspace(req.user.email, req.user.name);
  state.resources = state.resources.map((r) =>
    r.id === req.params.id ? { ...r, enrolled: true } : r
  );
  await saveWorkspace(req.user.email, state);
  res.json({ state });
});

app.post('/api/courses/:id/progress', requireAuth, async (req, res) => {
  const state = await loadWorkspace(req.user.email, req.user.name);
  state.resources = state.resources.map((r) => {
    if (r.id !== req.params.id) return r;
    const total = r.lessonsTotal || 5;
    const nextDone = Math.min(total, (r.lessonsCompleted || 0) + 1);
    const pct = Math.round((nextDone / total) * 100);
    const completed = pct >= 100;
    const certId = completed && !r.certificateId ? `PF-${r.id.toUpperCase()}-${Date.now().toString().slice(-5)}` : r.certificateId;
    return {
      ...r,
      enrolled: true,
      lessonsTotal: total,
      lessonsCompleted: nextDone,
      progressPct: pct,
      completed,
      certificateId: certId
    };
  });
  await saveWorkspace(req.user.email, state);
  res.json({ state });
});

// Block 5: Opportunities (Internships, Hackathons, Scholarships)
app.post('/api/opportunities/:id/apply', requireAuth, async (req, res) => {
  const state = await loadWorkspace(req.user.email, req.user.name);
  const opp = state.opportunities.find((o) => o.id === req.params.id);
  if (!opp) return res.status(404).json({ error: 'Opportunity not found' });

  opp.applicationStatus = 'applied';
  opp.appliedAt = new Date().toISOString();
  state.agentMessages.push({
    id: `msg-app-${Date.now()}`,
    role: 'assistant',
    timestamp: new Date().toISOString(),
    content: `Submitted your application for **${opp.title}** at **${opp.company}**! I added it to your Application Tracker so you can update interview stages.`
  });
  await saveWorkspace(req.user.email, state);
  res.json({ state });
});

app.post('/api/opportunities/:id/bookmark', requireAuth, async (req, res) => {
  const state = await loadWorkspace(req.user.email, req.user.name);
  state.opportunities = state.opportunities.map((o) =>
    o.id === req.params.id ? { ...o, bookmarked: !o.bookmarked } : o
  );
  await saveWorkspace(req.user.email, state);
  res.json({ state });
});

app.patch('/api/opportunities/:id/status', requireAuth, async (req, res) => {
  const { status } = req.body || {};
  const allowed = ['not_applied', 'applied', 'shortlisted', 'interviewing', 'offer'];
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Invalid application status' });
  }
  const state = await loadWorkspace(req.user.email, req.user.name);
  state.opportunities = state.opportunities.map((o) =>
    o.id === req.params.id ? { ...o, applicationStatus: status } : o
  );
  await saveWorkspace(req.user.email, state);
  res.json({ state });
});

// Block 6: Resume Optimization & Mock Interviews
app.post('/api/resume/optimize', requireAuth, async (req, res) => {
  const { targetRoleTitle } = req.body || {};
  const state = await loadWorkspace(req.user.email, req.user.name);
  const apiKey = resolveApiKey();
  const result = await optimizeResumeForRole({ apiKey, state, targetRoleTitle });

  state.resume = {
    ...state.resume,
    headline: result.headline,
    summary: result.summary,
    atsScore: result.atsScore,
    lastTailoredFor: targetRoleTitle || state.profile.targetRole,
    tailoredSuggestions: result.suggestions || []
  };
  await saveWorkspace(req.user.email, state);
  res.json({ state });
});

app.post('/api/interview/evaluate', requireAuth, async (req, res) => {
  const { role, question, answer } = req.body || {};
  if (!answer || !String(answer).trim()) {
    return res.status(400).json({ error: 'Please enter your interview answer first.' });
  }
  const state = await loadWorkspace(req.user.email, req.user.name);
  const apiKey = resolveApiKey();
  const targetRole = role || state.profile.targetRole;
  const evalResult = await evaluateMockInterviewAnswer({
    apiKey,
    state,
    role: targetRole,
    question,
    answer: String(answer).trim()
  });

  state.mockInterviews.unshift({
    id: `mi-${Date.now()}`,
    role: targetRole,
    question,
    userAnswer: String(answer).trim(),
    score: evalResult.score,
    feedback: {
      strengths: evalResult.strengths || [],
      improvements: evalResult.improvements || [],
      followUpQuestion: evalResult.followUpQuestion || ''
    },
    createdAt: new Date().toISOString()
  });

  await saveWorkspace(req.user.email, state);
  res.json({ state, evaluation: evalResult });
});

// Block 8: Agent & Decision Gates
app.post('/api/agent/decisions/:id/resolve', requireAuth, async (req, res) => {
  const { id } = req.params;
  const { decision: outcome } = req.body || {};
  if (!['approved', 'dismissed'].includes(outcome)) {
    return res.status(400).json({ error: 'decision must be "approved" or "dismissed"' });
  }
  const state = await loadWorkspace(req.user.email, req.user.name);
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

  await saveWorkspace(req.user.email, state);
  res.json({ state });
});

app.post('/api/agent/chat', requireAuth, async (req, res) => {
  const { message } = req.body || {};
  if (!message || !String(message).trim()) {
    return res.status(400).json({ error: 'Message is required' });
  }
  const state = await loadWorkspace(req.user.email, req.user.name);
  const userMsg = {
    id: `msg-u-${Date.now()}`,
    role: 'user',
    timestamp: new Date().toISOString(),
    content: String(message).trim()
  };
  state.agentMessages.push(userMsg);

  const apiKey = resolveApiKey();
  const result = await generateAgentChatReply({
    apiKey,
    state,
    userMessage: userMsg.content
  });

  state.agentMessages.push({
    id: `msg-a-${Date.now() + 1}`,
    role: 'assistant',
    timestamp: new Date().toISOString(),
    content: result.reply,
    suggestedNextAction: result.suggestedNextAction || null
  });

  if (result.proposal) {
    state.pendingDecisions.unshift({
      id: `dec-${Date.now()}`,
      title: result.proposal.title,
      source: 'PathForge Career Agent (Block 8)',
      reason: result.proposal.reason,
      impactSummary: result.proposal.impactSummary || [],
      actionType: result.proposal.actionType,
      payload: result.proposal.payload || {},
      status: 'pending',
      createdAt: new Date().toISOString()
    });
  }

  await saveWorkspace(req.user.email, state);
  res.json({ state });
});

app.post('/api/agent/weekly-plan', requireAuth, async (req, res) => {
  const state = await loadWorkspace(req.user.email, req.user.name);
  const apiKey = resolveApiKey();
  const result = await generateWeeklyPlan({ apiKey, state });
  state.weeklyPlan = result.plan;
  state.agentMessages.push({
    id: `msg-wp-${Date.now()}`,
    role: 'assistant',
    timestamp: new Date().toISOString(),
    content: `Generated a fresh 7-day plan (${result.plan.weekLabel}) focused on **${result.plan.focusTheme}**.`
  });
  await saveWorkspace(req.user.email, state);
  res.json({ state });
});

app.post('/api/agent/challenge', requireAuth, async (req, res) => {
  const { skillName } = req.body || {};
  const state = await loadWorkspace(req.user.email, req.user.name);
  const chosenSkill = skillName || state.skills[0]?.name || 'PostgreSQL & SQL';
  const apiKey = resolveApiKey();
  const result = await generateSkillChallenge({ apiKey, state, skillName: chosenSkill });
  state.challenges.unshift(result.challenge);
  await saveWorkspace(req.user.email, state);
  res.json({ state, challenge: result.challenge });
});

app.post('/api/agent/project-plan', requireAuth, async (req, res) => {
  const { ideaPrompt } = req.body || {};
  const state = await loadWorkspace(req.user.email, req.user.name);
  const apiKey = resolveApiKey();
  const result = await generateProjectBlueprint({ apiKey, state, ideaPrompt });
  state.projects.unshift(result.project);
  await saveWorkspace(req.user.email, state);
  res.json({ state, project: result.project });
});

// Block 1: Career Discovery & Study-Tailored Path Generation
app.post('/api/discover/assess', requireAuth, async (req, res) => {
  const { stage, eduLevel, age, customDegree, answers, interestsNote } = req.body || {};
  const state = await loadWorkspace(req.user.email, req.user.name);
  const nextStage = stage || state.discover.stage || 'undergrad';
  const nextEdu = eduLevel || state.discover.eduLevel || 'btech';
  const nextAge = Number(age) || state.discover.age || 19;
  const nextAnswers = answers || state.discover.answers || {};
  const nextNote = typeof interestsNote === 'string' ? interestsNote : state.discover.interestsNote;

  const apiKey = resolveApiKey();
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
    content: result.summary,
    suggestedNextAction: `Review your top match (${result.recommendations[0]?.title}) and click "Choose This Career" to sync your roadmap.`
  });

  await recordAssessment(req.user.email, {
    eduLevel: nextEdu,
    age: nextAge,
    answers: nextAnswers,
    topRecommendation: result.recommendations[0]?.title
  });

  await saveWorkspace(req.user.email, state);
  res.json({ state, summary: result.summary });
});

app.post('/api/path/generate', requireAuth, async (req, res) => {
  const { stage, eduLevel, age, studentName, customDegree, answers, interestsNote } = req.body || {};
  const state = await loadWorkspace(req.user.email, req.user.name);
  const nextStage = stage || state.discover.stage || 'undergrad';
  const nextEdu = eduLevel || state.discover.eduLevel || 'btech';
  const nextAge = Number(age) || state.discover.age || 19;
  const nextAnswers = answers || state.discover.answers || {};
  const nextNote = typeof interestsNote === 'string' ? interestsNote : state.discover.interestsNote;

  const apiKey = resolveApiKey();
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

  state.roadmap.tracks = [
    forged.customTrack,
    ...state.roadmap.tracks.filter((t) => t.id !== forged.customTrack.id)
  ];
  state.roadmap.activeTrackId = forged.customTrack.id;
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
    content: `Forged your personalized **${yearLabel} (Age ${nextAge})** path toward **${topMatch?.title}**! Your Roadmap, Skill Gaps, Starter Project, and Weekly Plan are now aligned with your study level and answers.`,
    suggestedNextAction: forged.weeklyPlan?.days?.[0]?.task || 'Start Milestone 1 in your Roadmap.'
  });

  await recordAssessment(req.user.email, {
    eduLevel: nextEdu,
    age: nextAge,
    answers: nextAnswers,
    topRecommendation: topMatch?.title
  });

  await saveWorkspace(req.user.email, state);
  res.json({
    state,
    summary: forged.discovery.summary,
    recommendations: forged.discovery.recommendations
  });
});

app.post('/api/discover/choose-career', requireAuth, async (req, res) => {
  const { careerTitle, stagePath, mappedTrackId } = req.body || {};
  if (!careerTitle) return res.status(400).json({ error: 'careerTitle is required' });
  const state = await loadWorkspace(req.user.email, req.user.name);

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
        'Syncs Roadmap (Block 2) to the matching track',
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
    await saveWorkspace(req.user.email, state);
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

if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PathForge AI production server listening on port ${PORT}`);
  });
}

export default app;
