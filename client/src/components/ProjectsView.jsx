import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Circle,
  Copy,
  FolderGit2,
  GitPullRequest,
  Loader2,
  Rocket,
  Sparkles
} from 'lucide-react';

export default function ProjectsView({
  state,
  busyAction,
  onToggleProjectTask,
  onSetProjectActive,
  onGenerateProjectPlan,
  onToggleGithubItem,
  onToggleOpenSourceBookmark
}) {
  const [ideaPrompt, setIdeaPrompt] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!ideaPrompt.trim() || busyAction) return;
    const text = ideaPrompt.trim();
    setIdeaPrompt('');
    await onGenerateProjectPlan(text);
  };

  const handleCopy = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-violet-400">
          Block 4 • Build &amp; Showcase
        </span>
        <h1 className="text-xl font-bold text-white mt-0.5">
          AI-Assisted Project Planner, GitHub Portfolio &amp; Open Source
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Build projects tailored to your exact skill gaps instead of generic clones—complete with sprint tasks, architecture notes, and resume bullets.
        </p>
      </div>

      {/* Generate Custom Project Plan */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl bg-gradient-to-r from-violet-950/50 via-slate-900 to-slate-900 border border-violet-500/30 p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
      >
        <div className="flex-1">
          <label className="text-xs font-semibold text-violet-300 block mb-1">
            AI Project Architect — Turn an interest or problem into a sprint-ready portfolio build
          </label>
          <input
            type="text"
            value={ideaPrompt}
            onChange={(e) => setIdeaPrompt(e.target.value)}
            placeholder="e.g., Hostel mess nutrition tracker, Placement OA peer leaderboard, Local PDF flashcard engine..."
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
          />
        </div>
        <button
          type="submit"
          disabled={!ideaPrompt.trim() || Boolean(busyAction)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-semibold transition cursor-pointer shrink-0 sm:mt-5"
        >
          {busyAction === 'project-plan' ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          Generate Build Plan
        </button>
      </form>

      {/* Project Cards */}
      <div className="space-y-4">
        {state.projects.map((proj) => {
          const doneCount = proj.tasks.filter((t) => t.done).length;
          const totalCount = proj.tasks.length;
          const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

          return (
            <div
              key={proj.id}
              className={`rounded-2xl border p-5 space-y-4 ${
                proj.status === 'active'
                  ? 'bg-slate-900/95 border-violet-500/50'
                  : 'bg-slate-900/80 border-slate-800'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase ${
                        proj.status === 'active'
                          ? 'bg-violet-500/20 text-violet-300 border border-violet-500/40'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {proj.status === 'active' ? 'Active Build' : 'Recommended Idea'}
                    </span>
                    <span className="text-[11px] text-emerald-300 font-medium">
                      {proj.difficulty}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    <Rocket className="w-4 h-4 text-violet-400 shrink-0" />
                    {proj.title}
                  </h2>
                  <p className="text-xs text-slate-300">{proj.tagline}</p>
                </div>

                {proj.status !== 'active' && (
                  <button
                    onClick={() => onSetProjectActive(proj.id)}
                    className="px-3 py-1.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium transition cursor-pointer shrink-0"
                  >
                    Set as Active Build
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
                  <div className="font-semibold text-slate-300 mb-1">Why This Project Matters</div>
                  <p className="text-slate-400 leading-relaxed">{proj.whyThisProject}</p>
                </div>
                <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
                  <div className="font-semibold text-slate-300 mb-1">Architecture Blueprint</div>
                  <p className="text-slate-400 leading-relaxed">{proj.architectureSummary}</p>
                </div>
              </div>

              {/* Skills Gained */}
              <div className="flex flex-wrap gap-1.5">
                {proj.skillsGained.map((s) => (
                  <span
                    key={s}
                    className="text-[11px] px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-200 border border-slate-700"
                  >
                    + {s}
                  </span>
                ))}
              </div>

              {/* Build Sprints */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-300">
                    Sprint Checklist ({doneCount}/{totalCount})
                  </span>
                  <span className="text-violet-300 font-medium">{pct}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-violet-500 rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="space-y-1.5 pt-1">
                  {proj.tasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => onToggleProjectTask(proj.id, task.id)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-slate-950/50 hover:bg-slate-800/40 border border-slate-800/80 cursor-pointer transition"
                    >
                      {task.done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                      <span className={`text-xs ${task.done ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                        {task.title}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Resume Bullet Preview */}
              {proj.resumeBullet && (
                <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      Portfolio / Resume Impact Bullet
                    </div>
                    <p className="text-xs text-slate-200 mt-1 italic">&ldquo;{proj.resumeBullet}&rdquo;</p>
                  </div>
                  <button
                    onClick={() => handleCopy(proj.id, proj.resumeBullet)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] text-slate-200 cursor-pointer shrink-0"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedId === proj.id ? 'Copied' : 'Copy'}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* GitHub Profile Readiness & Open Source Finder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <FolderGit2 className="w-4 h-4 text-emerald-400" />
            GitHub Portfolio Checklist
          </h2>
          <div className="space-y-2">
            {state.githubChecklist.map((item) => (
              <div
                key={item.id}
                onClick={() => onToggleGithubItem(item.id)}
                className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-950/50 hover:bg-slate-800/40 border border-slate-800 cursor-pointer transition"
              >
                {item.done ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                )}
                <span className={`text-xs leading-relaxed ${item.done ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <GitPullRequest className="w-4 h-4 text-indigo-400" />
            Matched Open-Source Repositories
          </h2>
          <div className="space-y-2.5">
            {state.openSource.map((os) => (
              <div
                key={os.id}
                className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-indigo-300">{os.repo}</span>
                  <button
                    onClick={() => onToggleOpenSourceBookmark(os.id)}
                    className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded cursor-pointer ${
                      os.bookmarked
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                        : 'bg-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Bookmark className="w-3 h-3" />
                    {os.bookmarked ? 'Saved' : 'Save'}
                  </button>
                </div>
                <div className="text-[11px] text-slate-400">{os.stack}</div>
                <p className="text-xs text-slate-300">{os.whyGoodForYou}</p>
                <div className="text-[11px] text-emerald-300">First step: {os.suggestedAction}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
