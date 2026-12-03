import React, { useState } from 'react';
import { X, RotateCcw, Save } from 'lucide-react';

export default function ProfileModal({
  profile,
  onClose,
  onSaveProfile,
  onResetWorkspace
}) {
  const [form, setForm] = useState({
    name: profile.name || '',
    year: profile.year || '',
    major: profile.major || '',
    targetRole: profile.targetRole || '',
    weeklyHours: profile.weeklyHours || 12,
    learningStyle: profile.learningStyle || '',
    constraints: profile.constraints || ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onSaveProfile(form);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">Student Profile &amp; Preferences</h2>
            <p className="text-xs text-slate-400">
              Account: {profile.email || 'Signed in'} • Synced automatically with backend database
            </p>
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
              <label className="text-xs text-slate-300 block mb-1">Study Stage / Year</label>
              <input
                type="text"
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-300 block mb-1">Stream / Degree / Major</label>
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

          <div className="flex items-center justify-between pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={async () => {
                await onResetWorkspace();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-rose-950/60 hover:text-rose-200 text-xs text-slate-300 transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Career Plan
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
