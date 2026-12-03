import React from 'react';
import {
  CheckCircle2,
  Circle,
  Compass,
  Flame,
  Layers,
  RefreshCw,
  Rocket,
  Sparkles,
  Target,
  TrendingUp,
  Clock,
  Loader2,
  ArrowUpRight
} from 'lucide-react';

export default function OverviewHub({
  state,
  busyAction,
  onToggleWeeklyDay,
  onRegenerateWeeklyPlan,
  onNavigateTab
}) {
  const activeTrack =
    state.roadmap.tracks.find((t) => t.id === state.roadmap.activeTrackId) ||
    state.roadmap.tracks[0];

  const completedMilestones = activeTrack.milestones.filter((m) => m.completed).length;
  const totalMilestones = activeTrack.milestones.length;
  const roadmapPct = totalMilestones ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  const avgSkillCurrent = Math.round(
    state.skills.reduce((acc, s) => acc + s.current, 0) / Math.max(1, state.skills.length)
  );
  const avgSkillTarget = Math.round(
    state.skills.reduce((acc, s) => acc + s.target, 0) / Math.max(1, state.skills.length)
  );
  const skillReadinessPct = Math.min(100, Math.round((avgSkillCurrent / Math.max(1, avgSkillTarget)) * 100));

  const activeProject = state.projects.find((p) => p.status === 'active') || state.projects[0];
  const projDone = activeProject ? activeProject.tasks.filter((t) => t.done).length : 0;
  const projTotal = activeProject ? activeProject.tasks.length : 0;
  const projPct = projTotal ? Math.round((projDone / projTotal) * 100) : 0;

  const overallReadiness = Math.round(roadmapPct * 0.35 + skillReadinessPct * 0.35 + projPct * 0.3);

  const weeklyDone = state.weeklyPlan.days.filter((d) => d.done).length;
  const weeklyTotal = state.weeklyPlan.days.length;
  const totalWeeklyMins = state.weeklyPlan.days.reduce((acc, d) => acc + d.minutes, 0);

  const topGaps = [...state.skills]
    .map((s) => ({ ...s, gap: s.target - s.current }))
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Hero Companion Summary */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-950/70 via-slate-900 to-slate-900 border border-indigo-500/25 p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                <Sparkles className="w-3.5 h-3.5" />
                PathForge Command Center
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-500/15 text-orange-300 border border-orange-500/30">
                <Flame className="w-3.5 h-3.5" />
                {state.profile.streakDays}-day momentum
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              {state.profile.name}&apos;s Path to {state.profile.targetRole}
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl">
              {state.profile.year} • {state.profile.major} • Budget:{' '}
              <span className="text-white font-medium">{state.profile.weeklyHours} hrs/week</span>.{' '}
              Compass keeps your Roadmap (Block 2), Upskilling (Block 3), and Portfolio Builds (Block 4) synchronized.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-slate-950/70 border border-slate-800 rounded-2xl px-4 py-3 shrink-0">
            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">
                Internship Readiness
              </div>
              <div className="text-2xl font-bold text-white">{overallReadiness}%</div>
              <div className="text-[11px] text-emerald-400">Across 3 active blocks</div>
            </div>
            <div className="w-12 h-12 rounded-full border-4 border-indigo-500/30 flex items-center justify-center relative">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Connected 3-Block Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          onClick={() => onNavigateTab('roadmap')}
          className="text-left rounded-2xl bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/40 p-4 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
              <Compass className="w-4 h-4" /> Block 2: Roadmap
            </span>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition" />
          </div>
          <div className="text-sm font-semibold text-white truncate">{activeTrack.title}</div>
          <div className="text-xs text-slate-400 mt-1">
            {completedMilestones} of {totalMilestones} milestones completed
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${roadmapPct}%` }} />
          </div>
        </button>

        <button
          onClick={() => onNavigateTab('upskill')}
          className="text-left rounded-2xl bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-emerald-500/40 p-4 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-emerald-300 flex items-center gap-1.5">
              <Target className="w-4 h-4" /> Block 3: Top Skill Gap
            </span>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition" />
          </div>
          <div className="text-sm font-semibold text-white truncate">
            {topGaps[0]?.name} ({topGaps[0]?.current}/{topGaps[0]?.target})
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {state.challenges.filter((c) => !c.completed).length} practical challenges ready
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${skillReadinessPct}%` }} />
          </div>
        </button>

        <button
          onClick={() => onNavigateTab('projects')}
          className="text-left rounded-2xl bg-slate-900/90 hover:bg-slate-900 border border-slate-800 hover:border-violet-500/40 p-4 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-violet-300 flex items-center gap-1.5">
              <Rocket className="w-4 h-4" /> Block 4: Active Build
            </span>
            <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-violet-400 transition" />
          </div>
          <div className="text-sm font-semibold text-white truncate">
            {activeProject?.title || 'No active project'}
          </div>
          <div className="text-xs text-slate-400 mt-1">
            {projDone} of {projTotal} sprint tasks shipped
          </div>
          <div className="mt-3 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
            <div className="h-full bg-violet-500 rounded-full transition-all" style={{ width: `${projPct}%` }} />
          </div>
        </button>
      </div>

      {/* Block 8 Weekly Action Plan */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-400" />
              <h2 className="text-base font-semibold text-white">
                Weekly Career Action Plan
              </h2>
              <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                {state.weeklyPlan.weekLabel}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Theme: <span className="text-slate-200 font-medium">{state.weeklyPlan.focusTheme}</span> •{' '}
              {weeklyDone}/{weeklyTotal} completed ({Math.round((totalWeeklyMins / 60) * 10) / 10} hrs scheduled)
            </p>
          </div>

          <button
            onClick={onRegenerateWeeklyPlan}
            disabled={Boolean(busyAction)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-medium transition cursor-pointer shrink-0"
          >
            {busyAction === 'weekly-plan' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            Re-plan Week with AI
          </button>
        </div>

        <div className="divide-y divide-slate-800/80 rounded-xl border border-slate-800/90 bg-slate-950/40 overflow-hidden">
          {state.weeklyPlan.days.map((item) => (
            <div
              key={item.id}
              onClick={() => onToggleWeeklyDay(item.id)}
              className="flex items-start sm:items-center justify-between gap-3 px-4 py-3 hover:bg-slate-800/35 transition cursor-pointer"
            >
              <div className="flex items-start sm:items-center gap-3">
                <button
                  type="button"
                  className="mt-0.5 sm:mt-0 text-slate-400 hover:text-emerald-400 transition shrink-0"
                >
                  {item.done ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-indigo-300 w-8">{item.day}</span>
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700/80">
                      {item.block}
                    </span>
                    <span className="text-[11px] text-slate-400">{item.skill}</span>
                  </div>
                  <p className={`text-sm mt-1 ${item.done ? 'line-through text-slate-500' : 'text-slate-100'}`}>
                    {item.task}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 text-xs text-slate-400 shrink-0">
                <Clock className="w-3.5 h-3.5" />
                {item.minutes}m
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
