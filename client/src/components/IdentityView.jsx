import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  FileText,
  Loader2,
  Mic,
  Printer,
  Send,
  Sparkles,
  Award
} from 'lucide-react';

export default function IdentityView({
  state,
  busyAction,
  onOptimizeResume,
  onEvaluateInterview
}) {
  const resume = state.resume || {};
  const [targetRoleTitle, setTargetRoleTitle] = useState(state.profile.targetRole || '');
  const [question, setQuestion] = useState(
    state.mockInterviews?.[0]?.question ||
      'Walk me through a project where you connected a frontend, database, and AI model—what broke and how did you handle reliability?'
  );
  const [answer, setAnswer] = useState('');
  const [copied, setCopied] = useState(false);

  const earnedCertificates = (state.resources || []).filter((r) => r.certificateId);

  const handleCopyMarkdown = () => {
    const md = [
      `# ${state.profile.name}`,
      `**${resume.headline || state.profile.targetRole}**`,
      `${state.profile.email || ''} • ${state.profile.year} (${state.profile.major})`,
      '',
      '## Summary',
      resume.summary || '',
      '',
      '## Skills',
      state.skills.map((s) => `- ${s.name} (${s.current}%)`).join('\n'),
      '',
      '## Projects',
      state.projects.slice(0, 2).map((p) => `- **${p.title}**: ${p.resumeBullet}`).join('\n'),
      '',
      '## Certifications',
      earnedCertificates.map((c) => `- ${c.title} (${c.certificateId})`).join('\n')
    ].join('\n');

    navigator.clipboard?.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleInterviewSubmit = async (e) => {
    e.preventDefault();
    if (!answer.trim() || busyAction) return;
    await onEvaluateInterview({
      role: state.profile.targetRole,
      question,
      answer
    });
    setAnswer('');
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-fuchsia-400">
          Block 6 • Build Your Professional Identity
        </span>
        <h1 className="text-xl font-bold text-white mt-0.5">
          AI Resume &amp; CV Builder + Mock Interview Simulator
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Auto-synced with your PathForge skills, completed courses, and project bullets—tailor for any role and practice interviews live.
        </p>
      </div>

      {/* Resume Builder + Optimizer */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-fuchsia-500/20 border border-fuchsia-500/30 flex items-center justify-center">
              <FileText className="w-5 h-5 text-fuchsia-300" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white">Live Student Resume &amp; ATS Score</h2>
              <p className="text-xs text-slate-400">
                Last tailored for: <strong className="text-slate-200">{resume.lastTailoredFor || state.profile.targetRole}</strong>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs font-bold text-emerald-300">
              ATS Score: {resume.atsScore || 78}/100
            </span>
            <button
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              {copied ? 'Copied!' : 'Copy MD'}
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print PDF
            </button>
          </div>
        </div>

        {/* Tailor Bar */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={targetRoleTitle}
            onChange={(e) => setTargetRoleTitle(e.target.value)}
            placeholder="Target role (e.g., Backend Engineer Intern, AI Product Intern)"
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white"
          />
          <button
            onClick={() => onOptimizeResume(targetRoleTitle)}
            disabled={Boolean(busyAction)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-fuchsia-600 hover:bg-fuchsia-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer shrink-0"
          >
            {busyAction === 'resume' ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5" />
            )}
            Tailor Resume with AI
          </button>
        </div>

        {/* Resume Preview Sheet */}
        <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5 space-y-4">
          <div className="border-b border-slate-800 pb-3">
            <div className="text-lg font-bold text-white">{state.profile.name}</div>
            <div className="text-xs font-medium text-indigo-300 mt-0.5">{resume.headline}</div>
            <div className="text-[11px] text-slate-400 mt-1">
              {state.profile.email || 'student@pathforge.app'} • {state.profile.year} • {state.profile.major}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Professional Summary
            </div>
            <p className="text-xs text-slate-200 leading-relaxed">{resume.summary}</p>
          </div>

          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Verified Skills
            </div>
            <div className="flex flex-wrap gap-1.5">
              {state.skills.map((s) => (
                <span
                  key={s.id}
                  className="text-[11px] px-2.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-200"
                >
                  {s.name} ({s.current}%)
                </span>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Featured Projects
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {state.projects.slice(0, 2).map((p) => (
                <li key={p.id}>
                  <strong className="text-white">{p.title}:</strong> {p.resumeBullet}
                </li>
              ))}
            </ul>
          </div>

          {earnedCertificates.length > 0 && (
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                PathForge Certificates
              </div>
              <div className="flex flex-wrap gap-2">
                {earnedCertificates.map((c) => (
                  <span
                    key={c.id}
                    className="inline-flex items-center gap-1 text-[11px] px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-200"
                  >
                    <Award className="w-3.5 h-3.5" />
                    {c.title} ({c.certificateId})
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {resume.tailoredSuggestions?.length > 0 && (
          <div className="rounded-xl bg-indigo-950/25 border border-indigo-500/30 p-3.5 space-y-1.5">
            <div className="text-xs font-semibold text-indigo-300">AI Resume Improvement Tips</div>
            <ul className="space-y-1 text-xs text-slate-300">
              {resume.tailoredSuggestions.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Mock Interview Simulator */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-5 space-y-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
            <Mic className="w-4 h-4 text-indigo-300" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white">AI Mock Interview Practice</h2>
            <p className="text-xs text-slate-400">
              Role: <strong className="text-slate-200">{state.profile.targetRole}</strong>
            </p>
          </div>
        </div>

        <form onSubmit={handleInterviewSubmit} className="space-y-3">
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-3.5">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-indigo-400 mb-1">
              Interviewer Question
            </div>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="w-full bg-transparent text-sm font-medium text-white focus:outline-none"
            />
          </div>

          <textarea
            rows={4}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Write your STAR-format response (Situation, Task, Action, Metrics/Result)..."
            className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!answer.trim() || Boolean(busyAction)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
            >
              {busyAction === 'interview' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              Evaluate My Answer
            </button>
          </div>
        </form>

        {/* Feedback History */}
        <div className="space-y-3">
          {(state.mockInterviews || [])
            .filter((m) => m.feedback)
            .map((m) => (
              <div
                key={m.id}
                className="rounded-xl bg-slate-950/70 border border-slate-800 p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{m.question}</span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold shrink-0">
                    Score: {m.score}/100
                  </span>
                </div>
                <p className="text-xs text-slate-400 italic">&ldquo;{m.userAnswer}&rdquo;</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs pt-1">
                  <div className="space-y-1">
                    <div className="font-semibold text-emerald-300">Strengths</div>
                    {m.feedback.strengths.map((s, i) => (
                      <div key={i} className="text-slate-300">• {s}</div>
                    ))}
                  </div>
                  <div className="space-y-1">
                    <div className="font-semibold text-amber-300">How to Level Up</div>
                    {m.feedback.improvements.map((imp, i) => (
                      <div key={i} className="text-slate-300">• {imp}</div>
                    ))}
                  </div>
                </div>
                {m.feedback.followUpQuestion && (
                  <button
                    type="button"
                    onClick={() => setQuestion(m.feedback.followUpQuestion)}
                    className="text-[11px] text-indigo-300 hover:text-indigo-200 underline cursor-pointer"
                  >
                    Practice Follow-Up: &ldquo;{m.feedback.followUpQuestion}&rdquo;
                  </button>
                )}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
