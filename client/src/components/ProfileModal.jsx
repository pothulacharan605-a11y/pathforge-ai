import React, { useState } from 'react';
import { X, KeyRound, RotateCcw, Save, Database, CheckCircle2, AlertCircle } from 'lucide-react';
import { api, getSavedGeminiKey, setSavedGeminiKey } from '../api';
import { getSavedSupabaseConfig, setSavedSupabaseConfig } from '../supabaseClient';

export default function ProfileModal({
  profile,
  storageMode,
  onClose,
  onSaveProfile,
  onResetDemo
}) {
  const [form, setForm] = useState({
    name: profile.name,
    year: profile.year,
    major: profile.major,
    targetRole: profile.targetRole,
    weeklyHours: profile.weeklyHours,
    learningStyle: profile.learningStyle,
    constraints: profile.constraints
  });
  const [geminiKey, setGeminiKey] = useState(getSavedGeminiKey());
  const savedSupa = getSavedSupabaseConfig();
  const [supaUrl, setSupaUrl] = useState(savedSupa.url);
  const [supaKey, setSupaKey] = useState(savedSupa.key);
  const [supaTestStatus, setSupaTestStatus] = useState(null);

  const handleTestSupabase = async () => {
    setSavedSupabaseConfig(supaUrl, supaKey);
    setSupaTestStatus({ loading: true });
    try {
      const res = await api.testSupabase();
      setSupaTestStatus(res);
    } catch (err) {
      setSupaTestStatus({ connected: false, reason: err.message });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSavedGeminiKey(geminiKey);
    setSavedSupabaseConfig(supaUrl, supaKey);
    await onSaveProfile(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">Student Profile &amp; AI Settings</h2>
            <p className="text-xs text-slate-400">Compass adapts every block to your current context.</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-300 block mb-1">Student Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                required
              />
            </div>
            <div>
              <label className="text-xs text-slate-300 block mb-1">College Year</label>
              <select
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="1st Year B.Tech">1st Year B.Tech</option>
                <option value="2nd Year B.Tech">2nd Year B.Tech</option>
                <option value="3rd Year B.Tech">3rd Year B.Tech</option>
                <option value="2nd Year B.Sc / BCA">2nd Year B.Sc / BCA</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-300 block mb-1">Degree / Branch</label>
              <input
                type="text"
                value={form.major}
                onChange={(e) => setForm({ ...form, major: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs text-slate-300 block mb-1">Target Role</label>
              <input
                type="text"
                value={form.targetRole}
                onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-slate-300 block mb-1">
              Weekly Hours Available: <strong className="text-indigo-300">{form.weeklyHours} hrs/week</strong>
            </label>
            <input
              type="range"
              min="5"
              max="30"
              value={form.weeklyHours}
              onChange={(e) => setForm({ ...form, weeklyHours: Number(e.target.value) })}
              className="w-full accent-indigo-500"
            />
          </div>

          <div>
            <label className="text-xs text-slate-300 block mb-1">Current Constraints / Semester Context</label>
            <input
              type="text"
              value={form.constraints}
              onChange={(e) => setForm({ ...form, constraints: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 space-y-2">
            <label className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5" />
              Optional Gemini API Key (Live Gemini 2.5 Flash)
            </label>
            <input
              type="password"
              value={geminiKey}
              onChange={(e) => setGeminiKey(e.target.value)}
              placeholder="AIza... (Leave blank to use built-in Smart Demo AI)"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500"
            />
            <p className="text-[11px] text-slate-400">
              Stored locally in your browser and forwarded only to your local PathForge AI Express backend.
            </p>
          </div>

          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5" />
                Supabase Database Sync ({storageMode === 'supabase' ? 'Connected' : 'Local Fallback'})
              </label>
              <button
                type="button"
                onClick={handleTestSupabase}
                className="text-[11px] px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 border border-emerald-500/30 cursor-pointer"
              >
                Test Connection
              </button>
            </div>
            <input
              type="url"
              value={supaUrl}
              onChange={(e) => setSupaUrl(e.target.value)}
              placeholder="https://your-project.supabase.co (or set SUPABASE_URL in server/.env)"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500"
            />
            <input
              type="password"
              value={supaKey}
              onChange={(e) => setSupaKey(e.target.value)}
              placeholder="Supabase Anon / Service Key (run supabase/schema.sql in SQL Editor)"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500"
            />
            {supaTestStatus && !supaTestStatus.loading && (
              <div
                className={`text-[11px] flex items-center gap-1.5 ${
                  supaTestStatus.connected ? 'text-emerald-300' : 'text-amber-300'
                }`}
              >
                {supaTestStatus.connected ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    Connected to Supabase Postgres (`student_workspaces`)!
                  </>
                ) : (
                  <>
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {supaTestStatus.reason || 'Not connected — using local persistence.'}
                  </>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={async () => {
                await onResetDemo();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-rose-950/60 hover:text-rose-200 text-xs text-slate-300 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Profile &amp; Sync
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
