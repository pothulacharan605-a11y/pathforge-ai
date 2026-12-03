import { createClient } from '@supabase/supabase-js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInitialState } from './seedData.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');

export function resolveSupabaseConfig(req) {
  const headerUrl = req?.headers?.['x-supabase-url'];
  const headerKey = req?.headers?.['x-supabase-key'];

  const url =
    (typeof headerUrl === 'string' && headerUrl.trim().startsWith('http') ? headerUrl.trim() : null) ||
    (process.env.SUPABASE_URL?.trim().startsWith('http') ? process.env.SUPABASE_URL.trim() : null);

  const key =
    (typeof headerKey === 'string' && headerKey.trim().length > 20 ? headerKey.trim() : null) ||
    (process.env.SUPABASE_SERVICE_ROLE_KEY?.trim().length > 20 ? process.env.SUPABASE_SERVICE_ROLE_KEY.trim() : null) ||
    (process.env.SUPABASE_ANON_KEY?.trim().length > 20 ? process.env.SUPABASE_ANON_KEY.trim() : null);

  if (!url || !key) return null;
  return { url, key, source: headerUrl ? 'header' : 'env' };
}

export function getStudentEmail(req) {
  const raw = req?.headers?.['x-student-email'];
  if (typeof raw === 'string' && raw.includes('@')) {
    return raw.trim().toLowerCase();
  }
  return 'default@pathforge.local';
}

function getLocalStateFile(email) {
  const safe = email.replace(/[^a-z0-9._-]/gi, '_');
  return path.join(DATA_DIR, `student-state-${safe}.json`);
}

function hydrateState(parsed) {
  const fresh = createInitialState();
  if (!parsed.discover || !parsed.discover.questionBanks) {
    parsed.discover = fresh.discover;
  }
  if (!parsed.profile.age) {
    parsed.profile.age = fresh.profile.age;
  }
  return parsed;
}

function loadLocalState(email) {
  const file = getLocalStateFile(email);
  try {
    if (fs.existsSync(file)) {
      const raw = fs.readFileSync(file, 'utf8');
      return hydrateState(JSON.parse(raw));
    }
  } catch (err) {
    console.warn('Local state read error, seeding fresh:', err.message);
  }
  const initial = createInitialState();
  if (email !== 'default@pathforge.local') {
    initial.profile.email = email;
  }
  saveLocalState(email, initial);
  return initial;
}

function saveLocalState(email, state) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  state.profile.lastUpdated = new Date().toISOString();
  fs.writeFileSync(getLocalStateFile(email), JSON.stringify(state, null, 2), 'utf8');
  return state;
}

export async function loadStudentState(req) {
  const email = getStudentEmail(req);
  const cfg = resolveSupabaseConfig(req);

  if (cfg) {
    try {
      const supabase = createClient(cfg.url, cfg.key);
      const { data, error } = await supabase
        .from('student_workspaces')
        .select('state_json')
        .eq('email', email)
        .maybeSingle();

      if (!error) {
        if (data?.state_json) {
          return { state: hydrateState(data.state_json), storageMode: 'supabase' };
        }
        // First time this user connects -> seed Supabase from local or fresh state
        const seeded = loadLocalState(email);
        seeded.profile.email = email;
        await saveStudentState(req, seeded);
        return { state: seeded, storageMode: 'supabase' };
      }
      console.warn('Supabase load fallback to local:', error.message);
    } catch (err) {
      console.warn('Supabase load error, using local fallback:', err.message);
    }
  }

  return { state: loadLocalState(email), storageMode: 'local' };
}

export async function saveStudentState(req, state) {
  const email = getStudentEmail(req);
  state.profile.lastUpdated = new Date().toISOString();
  saveLocalState(email, state);

  const cfg = resolveSupabaseConfig(req);
  if (cfg) {
    try {
      const supabase = createClient(cfg.url, cfg.key);
      const { error } = await supabase.from('student_workspaces').upsert(
        {
          email,
          full_name: state.profile.name,
          edu_level: state.discover?.eduLevel || 'btech',
          age: Number(state.profile.age) || 19,
          target_role: state.profile.targetRole,
          state_json: state,
          updated_at: new Date().toISOString()
        },
        { onConflict: 'email' }
      );
      if (!error) {
        return { state, storageMode: 'supabase' };
      }
      console.warn('Supabase save fallback to local:', error.message);
    } catch (err) {
      console.warn('Supabase save error, kept local:', err.message);
    }
  }

  return { state, storageMode: 'local' };
}

export async function resetStudentState(req) {
  const email = getStudentEmail(req);
  const fresh = createInitialState();
  if (email !== 'default@pathforge.local') {
    fresh.profile.email = email;
  }
  return saveStudentState(req, fresh);
}

export async function logCareerAssessment(req, { eduLevel, age, answers, topRecommendation }) {
  const email = getStudentEmail(req);
  const cfg = resolveSupabaseConfig(req);
  if (!cfg) return false;

  try {
    const supabase = createClient(cfg.url, cfg.key);
    const { error } = await supabase.from('career_assessments').insert({
      email,
      edu_level: eduLevel,
      age: Number(age) || 19,
      answers,
      top_recommendation: topRecommendation || null
    });
    if (error) {
      console.warn('Supabase assessment log warning:', error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn('Supabase assessment log error:', err.message);
    return false;
  }
}

export async function testSupabaseConnection(req) {
  const cfg = resolveSupabaseConfig(req);
  if (!cfg) {
    return { connected: false, reason: 'Missing SUPABASE_URL or key' };
  }
  try {
    const supabase = createClient(cfg.url, cfg.key);
    const { error } = await supabase
      .from('student_workspaces')
      .select('email', { count: 'exact', head: true });
    if (error) {
      return { connected: false, reason: error.message };
    }
    return { connected: true, source: cfg.source };
  } catch (err) {
    return { connected: false, reason: err.message };
  }
}
