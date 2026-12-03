import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';
import { createInitialState } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// On Vercel/serverless, /tmp is writable if local filesystem is read-only
const DATA_DIR = process.env.VERCEL ? '/tmp/pathforge-data' : path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'pathforge-db.json');
const TOKEN_SECRET = process.env.AUTH_SECRET || 'pathforge-production-signing-secret-change-in-env';

function getBackendSupabase() {
  const url = process.env.SUPABASE_URL?.trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY)?.trim();
  if (url && url.startsWith('http') && key && key.length > 20) {
    return createClient(url, key);
  }
  return null;
}

function readLocalDb() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      return {
        users: parsed.users || {},
        pendingOtps: parsed.pendingOtps || {},
        workspaces: parsed.workspaces || {},
        assessments: parsed.assessments || []
      };
    }
  } catch (err) {
    console.warn('Local DB init fallback:', err.message);
  }
  return { users: {}, pendingOtps: {}, workspaces: {}, assessments: [] };
}

function writeLocalDb(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, key] = storedHash.split(':');
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

export function createSessionToken(user) {
  const payload = Buffer.from(
    JSON.stringify({
      email: user.email,
      name: user.full_name,
      provider: user.auth_provider,
      iat: Date.now(),
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  if (sig.length !== expected.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (decoded.exp && Date.now() > decoded.exp) return null;
    return decoded;
  } catch {
    return null;
  }
}

export async function findUserByEmail(email) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) return null;

  const supabase = getBackendSupabase();
  if (supabase) {
    const { data, error } = await supabase
      .from('users')
      .select('email, full_name, password_hash, auth_provider, email_verified, created_at')
      .eq('email', cleanEmail)
      .maybeSingle();
    if (!error && data) return data;
  }

  const db = readLocalDb();
  return db.users[cleanEmail] || null;
}

export async function createOrUpdateUser({
  email,
  fullName,
  passwordHash = null,
  authProvider = 'email',
  emailVerified = false
}) {
  const cleanEmail = String(email).trim().toLowerCase();
  const cleanName = String(fullName || cleanEmail.split('@')[0]).trim();
  const now = new Date().toISOString();

  const record = {
    email: cleanEmail,
    full_name: cleanName,
    password_hash: passwordHash,
    auth_provider: authProvider,
    email_verified: Boolean(emailVerified),
    created_at: now
  };

  const db = readLocalDb();
  const existing = db.users[cleanEmail];
  db.users[cleanEmail] = existing
    ? {
        ...existing,
        full_name: cleanName || existing.full_name,
        ...(passwordHash ? { password_hash: passwordHash } : {}),
        email_verified: Boolean(emailVerified || existing.email_verified)
      }
    : record;
  writeLocalDb(db);

  const supabase = getBackendSupabase();
  if (supabase) {
    try {
      await supabase.from('users').upsert(
        {
          email: cleanEmail,
          full_name: db.users[cleanEmail].full_name,
          password_hash: db.users[cleanEmail].password_hash,
          auth_provider: authProvider,
          email_verified: db.users[cleanEmail].email_verified
        },
        { onConflict: 'email' }
      );
    } catch (err) {
      console.warn('Supabase user upsert warning:', err.message);
    }
  }

  return db.users[cleanEmail];
}

export async function savePendingOtp(email, code) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

  const db = readLocalDb();
  db.pendingOtps[cleanEmail] = { code: String(code), expires_at: expiresAt };
  writeLocalDb(db);

  const supabase = getBackendSupabase();
  if (supabase) {
    try {
      await supabase.from('pending_otps').upsert(
        { email: cleanEmail, code: String(code), expires_at: expiresAt },
        { onConflict: 'email' }
      );
    } catch (err) {
      console.warn('Supabase OTP upsert warning:', err.message);
    }
  }
}

export async function verifyPendingOtp(email, submittedCode) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanCode = String(submittedCode || '').trim();
  if (!cleanEmail || !cleanCode) return { ok: false, error: 'Email and verification code are required.' };

  let record = null;
  const supabase = getBackendSupabase();
  if (supabase) {
    const { data, error } = await supabase
      .from('pending_otps')
      .select('code, expires_at')
      .eq('email', cleanEmail)
      .maybeSingle();
    if (!error && data) record = data;
  }

  const db = readLocalDb();
  if (!record) record = db.pendingOtps[cleanEmail] || null;
  if (!record) return { ok: false, error: 'No pending verification code found. Please click Resend OTP.' };
  if (Date.now() > new Date(record.expires_at).getTime()) {
    return { ok: false, error: 'Verification code expired. Please click Resend OTP.' };
  }
  if (record.code !== cleanCode) {
    return { ok: false, error: 'Invalid 6-digit verification code. Please check and try again.' };
  }

  delete db.pendingOtps[cleanEmail];
  if (db.users[cleanEmail]) {
    db.users[cleanEmail].email_verified = true;
  }
  writeLocalDb(db);

  if (supabase) {
    try {
      await supabase.from('pending_otps').delete().eq('email', cleanEmail);
      await supabase.from('users').update({ email_verified: true }).eq('email', cleanEmail);
    } catch (err) {
      console.warn('Supabase OTP cleanup warning:', err.message);
    }
  }

  const user = await findUserByEmail(cleanEmail);
  return { ok: true, user };
}

function hydrateWorkspaceState(parsed, userEmail, userName) {
  const fresh = createInitialState();
  if (!parsed.discover || !parsed.discover.questionBanks) {
    parsed.discover = fresh.discover;
  }
  if (!parsed.profile.age) parsed.profile.age = fresh.profile.age;
  if (!parsed.opportunities) parsed.opportunities = fresh.opportunities;
  if (!parsed.resume) parsed.resume = fresh.resume;
  if (!parsed.mockInterviews) parsed.mockInterviews = fresh.mockInterviews;
  if (userEmail) parsed.profile.email = userEmail;
  if (userName && (!parsed.profile.name || parsed.profile.name === 'Aarav Sharma')) {
    parsed.profile.name = userName;
  }
  return parsed;
}

export async function loadWorkspace(email, fullName) {
  const cleanEmail = String(email).trim().toLowerCase();
  const supabase = getBackendSupabase();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('student_workspaces')
        .select('state_json')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (!error && data?.state_json) {
        return hydrateWorkspaceState(data.state_json, cleanEmail, fullName);
      }
    } catch (err) {
      console.warn('Supabase workspace load warning:', err.message);
    }
  }

  const db = readLocalDb();
  if (db.workspaces[cleanEmail]) {
    return hydrateWorkspaceState(db.workspaces[cleanEmail], cleanEmail, fullName);
  }

  const fresh = createInitialState();
  fresh.profile.email = cleanEmail;
  if (fullName) fresh.profile.name = fullName;
  await saveWorkspace(cleanEmail, fresh);
  return fresh;
}

export async function saveWorkspace(email, state) {
  const cleanEmail = String(email).trim().toLowerCase();
  state.profile.lastUpdated = new Date().toISOString();
  state.profile.email = cleanEmail;

  const db = readLocalDb();
  db.workspaces[cleanEmail] = state;
  writeLocalDb(db);

  const supabase = getBackendSupabase();
  if (supabase) {
    try {
      await supabase.from('student_workspaces').upsert(
        {
          email: cleanEmail,
          full_name: state.profile.name,
          edu_level: state.discover?.eduLevel || 'btech',
          age: Number(state.profile.age) || 19,
          target_role: state.profile.targetRole,
          state_json: state,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'email' }
      );
    } catch (err) {
      console.warn('Supabase workspace save warning:', err.message);
    }
  }

  return state;
}

export async function recordAssessment(email, payload) {
  const cleanEmail = String(email).trim().toLowerCase();
  const db = readLocalDb();
  db.assessments.unshift({ email: cleanEmail, ...payload, created_at: new Date().toISOString() });
  writeLocalDb(db);

  const supabase = getBackendSupabase();
  if (supabase) {
    try {
      await supabase.from('career_assessments').insert({
        email: cleanEmail,
        edu_level: payload.eduLevel,
        age: Number(payload.age) || 19,
        answers: payload.answers,
        top_recommendation: payload.topRecommendation || null
      });
    } catch (err) {
      console.warn('Supabase assessment insert warning:', err.message);
    }
  }
}

export function isSupabaseConfiguredOnBackend() {
  return Boolean(getBackendSupabase());
}
