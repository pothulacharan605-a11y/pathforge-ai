import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Code2,
  ExternalLink,
  Lightbulb,
  Loader2,
  Plus,
  Sparkles,
  Target,
  Award,
  PlayCircle
} from 'lucide-react';

export default function UpskillView({
  state,
  busyAction,
  onUpdateSkillLevel,
  onToggleResource,
  onEnrollCourse,
  onAdvanceCourse,
  onToggleChallenge,
  onGenerateChallenge
}) {
  const [selectedSkill, setSelectedSkill] = useState(state.skills[2]?.name || state.skills[0]?.name || '');
  const [openHints, setOpenHints] = useState({});

  const sortedSkills = [...state.skills].sort(
    (a, b) => (b.target - b.current) - (a.target - a.current)
  );

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
          Block 3 • Learn &amp; Upskill
        </span>
        <h1 className="text-xl font-bold text-white mt-0.5">
          Skill-Gap Diagnostic, Curated Resources &amp; Practical Challenges
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Adjust your current proficiency as you learn—Compass automatically prioritizes the highest-impact gaps and matches coding drills.
        </p>
      </div>

      {/* Skill-Gap Tracker */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Target className="w-4 h-4 text-emerald-400" />
            Live Skill-Gap Diagnostic
          </h2>
          <span className="text-[11px] text-slate-400">Sorted by largest gap to target role</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {sortedSkills.map((sk) => {
            const gap = Math.max(0, sk.target - sk.current);
            return (
              <div
                key={sk.id}
                className="rounded-xl bg-slate-950/50 border border-slate-800 p-3.5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-white">{sk.name}</div>
                    <div className="text-[11px] text-slate-400">{sk.category}</div>
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase whitespace-nowrap shrink-0 ${
                      gap >= 30
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : gap >= 15
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    {gap === 0 ? 'Target Met' : `Gap: ${gap} pts`}
                  </span>
                </div>

                {/* Progress Bar with target marker */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-400">
                    <span>Current: <strong className="text-slate-200">{sk.current}%</strong></span>
                    <span>Target: <strong className="text-emerald-300">{sk.target}%</strong></span>
                  </div>
                  <div className="relative h-2 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all"
                      style={{ width: `${sk.current}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-white/80"
                      style={{ left: `${sk.target}%` }}
                      title={`Target ${sk.target}%`}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={sk.current}
                    onChange={(e) => onUpdateSkillLevel(sk.id, Number(e.target.value))}
                    className="w-36 accent-emerald-500 cursor-pointer"
                  />
                  <button
                    onClick={() => onGenerateChallenge(sk.name)}
                    disabled={Boolean(busyAction)}
                    className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-emerald-600 text-slate-200 hover:text-white transition cursor-pointer disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3 h-3" />
                    Practice Drill
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Enrolled Courses & High-Signal Tracks */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            Courses, Labs &amp; Verified Certificates
          </h2>
          <span className="text-[11px] text-slate-400">
            {state.resources.filter((r) => r.enrolled).length} Enrolled • {state.resources.filter((r) => r.certificateId).length} Certificates Earned
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {state.resources.map((res) => {
            const pct = res.progressPct ?? (res.completed ? 100 : 0);
            const totalLessons = res.lessonsTotal || 5;
            const doneLessons = res.lessonsCompleted ?? (res.completed ? totalLessons : 0);
            return (
              <div
                key={res.id}
                className={`rounded-xl p-4 border transition flex flex-col justify-between gap-3 ${
                  res.completed
                    ? 'bg-emerald-950/20 border-emerald-500/35'
                    : 'bg-slate-950/50 border-slate-800'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5">
                      <button
                        onClick={() => onToggleResource(res.id)}
                        className="mt-0.5 shrink-0 cursor-pointer"
                      >
                        {res.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-500 hover:text-emerald-400" />
                        )}
                      </button>
                      <div>
                        <div className="text-sm font-semibold text-white">{res.title}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {res.provider} • {res.format} • {res.duration}
                        </div>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed pl-7">{res.reason}</p>

                  {res.enrolled && (
                    <div className="pl-7 space-y-1">
                      <div className="flex justify-between text-[11px] text-slate-400">
                        <span>Lessons: {doneLessons}/{totalLessons}</span>
                        <span className="text-indigo-300 font-semibold">{pct}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {res.certificateId && (
                    <div className="ml-7 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-[11px] font-semibold text-amber-300">
                      <Award className="w-3.5 h-3.5" />
                      Certificate: {res.certificateId}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/80 pl-7">
                  <div className="flex items-center gap-2">
                    {!res.enrolled ? (
                      <button
                        type="button"
                        onClick={() => onEnrollCourse(res.id)}
                        disabled={Boolean(busyAction)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer"
                      >
                        <PlayCircle className="w-3.5 h-3.5" />
                        Enroll Free
                      </button>
                    ) : !res.completed ? (
                      <button
                        type="button"
                        onClick={() => onAdvanceCourse(res.id)}
                        disabled={Boolean(busyAction)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition cursor-pointer"
                      >
                        + Complete Lesson
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-emerald-400">Completed</span>
                    )}
                  </div>
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-300 hover:text-indigo-200"
                  >
                    Open <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Practical Assignments & Coding Challenges */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <Code2 className="w-4 h-4 text-violet-400" />
            Practical Assignments &amp; Coding Challenges
          </h2>

          <div className="flex items-center gap-2">
            <select
              value={selectedSkill}
              onChange={(e) => setSelectedSkill(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              {state.skills.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
            <button
              onClick={() => onGenerateChallenge(selectedSkill)}
              disabled={Boolean(busyAction)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white text-xs font-medium transition cursor-pointer"
            >
              {busyAction === 'challenge' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              Generate Challenge
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {state.challenges.map((ch) => {
            const showHint = Boolean(openHints[ch.id]);
            return (
              <div
                key={ch.id}
                className={`rounded-xl p-4 border space-y-3 ${
                  ch.completed
                    ? 'bg-emerald-950/20 border-emerald-500/30'
                    : 'bg-slate-950/50 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => onToggleChallenge(ch.id)}
                      className="mt-0.5 shrink-0 cursor-pointer"
                    >
                      {ch.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-500 hover:text-emerald-400" />
                      )}
                    </button>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-white">{ch.title}</h3>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30">
                          {ch.skillName}
                        </span>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {ch.difficulty} • ~{ch.estimatedMins}m
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 mt-2 leading-relaxed">{ch.prompt}</p>
                    </div>
                  </div>
                </div>

                {ch.acceptanceCriteria?.length > 0 && (
                  <div className="pl-8 space-y-1">
                    <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                      Acceptance Criteria
                    </div>
                    <ul className="list-disc list-inside text-xs text-slate-300 space-y-0.5">
                      {ch.acceptanceCriteria.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {ch.hints?.length > 0 && (
                  <div className="pl-8">
                    <button
                      onClick={() => setOpenHints((p) => ({ ...p, [ch.id]: !p[ch.id] }))}
                      className="inline-flex items-center gap-1.5 text-xs text-amber-300 hover:text-amber-200 cursor-pointer"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      {showHint ? 'Hide Hints' : 'Show Hints'}
                    </button>
                    {showHint && (
                      <ul className="mt-2 space-y-1 bg-amber-950/20 border border-amber-500/20 rounded-lg p-2.5 text-xs text-amber-100">
                        {ch.hints.map((h, i) => (
                          <li key={i}>• {h}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
