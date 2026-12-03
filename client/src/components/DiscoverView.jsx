import React, { useState } from 'react';
import {
  Compass,
  GraduationCap,
  Loader2,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  CheckCircle2,
  BookOpen
} from 'lucide-react';

const STAGES = [
  {
    id: 'class10',
    stage: 'class10',
    defaultAge: 15,
    label: 'After Class 10',
    subtitle: 'Age 14–16 • Choosing Stream (PCM / PCB / Commerce / Design)'
  },
  {
    id: 'class12',
    stage: 'class12',
    defaultAge: 17,
    label: 'After Intermediate (12th)',
    subtitle: 'Age 16–18 • Choosing Degree, Branch & Entrance Direction'
  },
  {
    id: 'btech',
    stage: 'undergrad',
    defaultAge: 19,
    label: 'B.Tech / Engineering',
    subtitle: 'Age 18–22 • Choosing Specialization, Projects & Internships'
  },
  {
    id: 'other',
    stage: 'undergrad',
    defaultAge: 20,
    label: 'Any Other Degree',
    subtitle: 'Age 18–24 • B.Sc, BCA, BBA, B.Des, Diploma & Custom Paths'
  }
];

export default function DiscoverView({
  state,
  busyAction,
  onRunAssessment,
  onChooseCareer,
  onNavigateTab
}) {
  const discover = state.discover;
  const [eduLevel, setEduLevel] = useState(discover.eduLevel || 'btech');
  const [age, setAge] = useState(discover.age || state.profile.age || 19);
  const [answers, setAnswers] = useState(discover.answers || {});
  const [interestsNote, setInterestsNote] = useState(discover.interestsNote || '');
  const [explorerTab, setExplorerTab] = useState(
    discover.stage === 'class10' ? 'class10' : discover.stage === 'class12' ? 'class12' : 'emerging'
  );

  const selectedStageObj = STAGES.find((s) => s.id === eduLevel) || STAGES[2];
  const activeQuestions =
    discover.questionBanks?.[eduLevel] ||
    discover.questionBanks?.btech ||
    [];

  const handleStageSelect = (card) => {
    setEduLevel(card.id);
    setAge(card.defaultAge);
    setAnswers({});
    setExplorerTab(card.stage === 'undergrad' ? 'emerging' : card.stage);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onRunAssessment({
      stage: selectedStageObj.stage,
      eduLevel,
      age: Number(age) || selectedStageObj.defaultAge,
      answers,
      interestsNote
    });
  };

  const pendingCareerTitles = new Set(
    state.pendingDecisions
      .filter((d) => d.status === 'pending' && d.actionType === 'choose_career')
      .map((d) => d.payload?.careerTitle)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-br from-violet-950/70 via-slate-900 to-slate-900 border border-violet-500/30 p-5 sm:p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-500/20 text-violet-300 border border-violet-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            Block 1 • Discover &amp; Choose Your Career with AI
          </span>
          <span className="text-xs text-slate-400">
            Current Goal: <strong className="text-white">{state.profile.targetRole}</strong>
          </span>
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-white">
          &ldquo;I don&apos;t know what career to choose.&rdquo; — Start here, step by step.
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
          Pick your current stage (Class 10, Intermediate/Class 12, or College), take the 60-second aptitude &amp; interest check, and let Compass recommend best-fit streams, degrees, and emerging careers—then lock one into your Roadmap.
        </p>
      </div>

      {/* Step 1: Student Stage & Age Selector */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <h2 className="text-sm font-semibold text-white flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-indigo-400" />
            Step 1: Where are you in your journey? (Queries adapt to your age &amp; grade)
          </h2>
          <label className="inline-flex items-center gap-2 text-xs text-slate-300">
            <span>Age:</span>
            <input
              type="number"
              min="13"
              max="35"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-16 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
          </label>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {STAGES.map((s) => {
            const active = eduLevel === s.id;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => handleStageSelect(s)}
                className={`text-left rounded-xl p-3.5 border transition cursor-pointer ${
                  active
                    ? 'bg-indigo-600/20 border-indigo-500 text-white'
                    : 'bg-slate-950/50 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="text-sm font-semibold">{s.label}</div>
                <div className="text-[11px] text-slate-400 mt-1">{s.subtitle}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Step 2: AI Interest & Aptitude Assessment */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <Compass className="w-4 h-4 text-violet-400" />
              Step 2: Tailored Queries for {selectedStageObj.label} (Age {age})
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Questions change specifically for your grade and age so Compass matches you accurately.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          {activeQuestions.map((q, idx) => (
            <div key={q.id} className="rounded-xl bg-slate-950/60 border border-slate-800 p-3.5 space-y-2.5">
              <div className="text-xs font-semibold text-slate-100">
                {idx + 1}. {q.question}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {q.options.map((opt) => {
                  const selected = answers[q.id] === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: opt.value }))}
                      className={`text-left px-3 py-2 rounded-lg text-xs border transition cursor-pointer flex items-center gap-2 ${
                        selected
                          ? 'bg-violet-600/25 border-violet-500 text-white font-medium'
                          : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-3.5 h-3.5 shrink-0 ${
                          selected ? 'text-violet-400' : 'text-slate-600'
                        }`}
                      />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Optional: Describe what subjects you enjoy, or what confuses you most
            </label>
            <input
              type="text"
              value={interestsNote}
              onChange={(e) => setInterestsNote(e.target.value)}
              placeholder="e.g., I like math and building apps, unsure between AI engineering, cloud, or UI/UX design..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-[11px] text-slate-400">
            Powered by Compass AI (Live Gemini 2.5 Flash if key set, or Smart Demo AI)
          </span>
          <button
            type="submit"
            disabled={Boolean(busyAction)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 text-white text-xs font-semibold transition cursor-pointer"
          >
            {busyAction === 'assess' ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            Analyze &amp; Recommend My Career Paths
          </button>
        </div>
      </form>

      {/* Step 3: Personalized Career Recommendations */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              Step 3: Your AI-Matched Career &amp; Stream Recommendations
            </h2>
            {discover.lastAssessmentSummary && (
              <p className="text-xs text-slate-300 mt-1">{discover.lastAssessmentSummary}</p>
            )}
          </div>
          <button
            onClick={() => onNavigateTab('roadmap')}
            className="text-xs text-indigo-300 hover:text-indigo-200 underline underline-offset-2 cursor-pointer self-start sm:self-auto"
          >
            View Roadmap (Block 2) →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {discover.recommendations.map((rec, idx) => {
            const isCurrentGoal = state.profile.targetRole.toLowerCase().includes(rec.title.toLowerCase());
            const isQueued = pendingCareerTitles.has(rec.title);
            return (
              <div
                key={rec.id}
                className={`rounded-xl p-4 border flex flex-col justify-between gap-3 ${
                  idx === 0
                    ? 'bg-emerald-950/20 border-emerald-500/40'
                    : 'bg-slate-950/60 border-slate-800'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-emerald-300">
                      {rec.matchScore}% Match
                    </span>
                    {idx === 0 && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                        Top Pick
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-white leading-snug">{rec.title}</h3>
                  <div className="text-[11px] font-medium text-indigo-300">{rec.stagePath}</div>
                  <p className="text-xs text-slate-300 leading-relaxed">{rec.whyFit}</p>
                  <div className="text-[11px] text-amber-300/90 font-medium">{rec.outlook}</div>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {rec.starterSkills.map((sk) => (
                      <span
                        key={sk}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700"
                      >
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={Boolean(busyAction) || isCurrentGoal || isQueued}
                  onClick={() =>
                    onChooseCareer({
                      careerTitle: rec.title,
                      stagePath: rec.stagePath,
                      mappedTrackId: rec.mappedTrackId
                    })
                  }
                  className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    isCurrentGoal
                      ? 'bg-emerald-600/25 text-emerald-300 border border-emerald-500/30 cursor-default'
                      : isQueued
                        ? 'bg-amber-600/20 text-amber-300 border border-amber-500/30 cursor-default'
                        : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isCurrentGoal
                    ? 'Active Career Goal'
                    : isQueued
                      ? 'Pending Approval in Agent →'
                      : 'Choose This Career'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 4: Streams, Degrees & Emerging Careers Explorer */}
      <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              Explore Streams, Degrees &amp; Emerging Careers
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Compare structured pathways after Class 10, after Intermediate (Class 12), and fast-growing 2026–2030 roles.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'class10', label: 'After Class 10' },
              { id: 'class12', label: 'After Class 12' },
              { id: 'emerging', label: 'Emerging Careers' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setExplorerTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  explorerTab === t.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {explorerTab !== 'emerging' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {discover.catalog[explorerTab].map((item) => (
              <div
                key={item.id}
                className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 space-y-2"
              >
                <div className="text-sm font-semibold text-white">{item.name}</div>
                <p className="text-xs text-slate-300">{item.bestFor}</p>
                <div className="text-[11px] text-slate-400">
                  <strong className="text-slate-300">Core Focus:</strong> {item.subjects.join(' • ')}
                </div>
                <div className="text-[11px] text-indigo-300">
                  <strong>Leads To:</strong> {item.nextDegrees.join(' • ')}
                </div>
                <div className="text-[11px] text-emerald-300/90 pt-1 border-t border-slate-800/80">
                  AI-Era Outlook: {item.aiOutlook}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {discover.catalog.emerging.map((em) => (
              <div
                key={em.id}
                className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white flex items-center gap-1.5">
                      <Rocket className="w-3.5 h-3.5 text-violet-400" />
                      {em.name}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 whitespace-nowrap">
                      {em.demand}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{em.summary}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {em.starterSkills.map((s) => (
                      <span
                        key={s}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChooseCareer({
                      careerTitle: em.name,
                      stagePath: `Emerging Track (${em.demand})`,
                      mappedTrackId: em.mappedTrackId
                    })
                  }
                  disabled={Boolean(busyAction)}
                  className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-indigo-600 text-slate-200 hover:text-white text-xs font-medium transition cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Explore &amp; Set as Target Career
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
