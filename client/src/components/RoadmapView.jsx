import React from 'react';
import {
  Award,
  CheckCircle2,
  Circle,
  Compass,
  GitBranch,
  Clock,
  ShieldAlert
} from 'lucide-react';

const HORIZONS = [
  { key: 'short', label: 'Short-Term • Weeks 1–6', badge: 'Foundation' },
  { key: 'mid', label: 'Mid-Term • Months 2–4', badge: 'Applied Depth' },
  { key: 'long', label: 'Long-Term • Months 5–9', badge: 'Internship Ready' }
];

export default function RoadmapView({
  state,
  busyAction,
  onToggleMilestone,
  onProposeTrackSwitch
}) {
  const activeTrack =
    state.roadmap.tracks.find((t) => t.id === state.roadmap.activeTrackId) ||
    state.roadmap.tracks[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
            Block 2 • Build Your Career Roadmap
          </span>
          <h1 className="text-xl font-bold text-white mt-0.5">
            Step-by-Step Milestones &amp; Alternative Pathways
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Track short-term to long-term milestones, or compare alternative tracks. Switching tracks creates a Decision Gate so you stay in control.
          </p>
        </div>
      </div>

      {/* Alternative Pathways Switcher */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-indigo-400" />
            Compare Career Pathways
          </h2>
          <span className="text-[11px] text-slate-400">Ranked by fit with your skills &amp; interests</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {state.roadmap.tracks.map((track) => {
            const isActive = track.id === activeTrack.id;
            return (
              <div
                key={track.id}
                className={`rounded-xl p-3.5 border transition flex flex-col justify-between gap-3 ${
                  isActive
                    ? 'bg-indigo-950/40 border-indigo-500/60'
                    : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-indigo-300">
                      {track.fitScore}% Fit
                    </span>
                    {isActive && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        Active Track
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-white mt-1.5">{track.title}</h3>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{track.summary}</p>
                </div>

                {!isActive && (
                  <button
                    onClick={() => onProposeTrackSwitch(track.id)}
                    disabled={Boolean(busyAction)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white text-xs font-medium transition cursor-pointer"
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    Propose Switch to Agent
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Milestones by Horizon */}
      <div className="space-y-4">
        {HORIZONS.map((h) => {
          const items = activeTrack.milestones.filter((m) => m.horizon === h.key);
          if (items.length === 0) return null;

          return (
            <div key={h.key} className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Compass className="w-4 h-4 text-indigo-400" />
                  {h.label}
                </h3>
                <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  {h.badge}
                </span>
              </div>

              <div className="space-y-2.5">
                {items.map((m) => (
                  <div
                    key={m.id}
                    onClick={() => onToggleMilestone(activeTrack.id, m.id)}
                    className={`rounded-xl p-3.5 border transition cursor-pointer flex items-start gap-3 ${
                      m.completed
                        ? 'bg-emerald-950/20 border-emerald-500/30'
                        : 'bg-slate-950/50 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <button type="button" className="mt-0.5 shrink-0">
                      {m.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-500" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4
                          className={`text-sm font-semibold ${
                            m.completed ? 'line-through text-slate-400' : 'text-white'
                          }`}
                        >
                          {m.title}
                        </h4>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                          <Clock className="w-3.5 h-3.5" /> ~{m.estimatedHours} hrs
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{m.description}</p>
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {m.skills.map((sk) => (
                          <span
                            key={sk}
                            className="text-[11px] px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 border border-slate-700/70"
                          >
                            {sk}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Recommended Qualifications & Certifications */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
        <h3 className="text-sm font-semibold text-white flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" />
          Recommended Qualifications &amp; Certifications ({activeTrack.title})
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {activeTrack.certifications.map((c) => (
            <div
              key={c.id}
              className="rounded-xl bg-slate-950/50 border border-slate-800 p-3 flex flex-col justify-between gap-2"
            >
              <div>
                <div className="text-xs font-semibold text-white">{c.name}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{c.provider}</div>
              </div>
              <span
                className={`self-start text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase ${
                  c.status === 'in_progress'
                    ? 'bg-indigo-500/20 text-indigo-300'
                    : c.status === 'recommended'
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-slate-800 text-slate-400'
                }`}
              >
                {c.status.replace('_', ' ')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
