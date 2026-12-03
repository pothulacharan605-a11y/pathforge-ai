import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Compass,
  Loader2,
  Sparkles
} from 'lucide-react';
import FacelessStudentAvatar from './FacelessStudentAvatar';

const IDENTITY_CARDS = [
  {
    id: 'class10',
    stage: 'class10',
    defaultAge: 15,
    title: 'Class 10 Student',
    desc: 'Age 14–16 • Deciding stream (PCM / PCB / Commerce / Arts)'
  },
  {
    id: 'class12',
    stage: 'class12',
    defaultAge: 17,
    title: 'Intermediate (11th / 12th)',
    desc: 'Age 16–18 • Choosing degree, branch & entrance direction'
  },
  {
    id: 'btech',
    stage: 'undergrad',
    defaultAge: 19,
    title: 'B.Tech / Engineering',
    desc: 'Age 18–22 • Choosing specialization, projects & internships'
  },
  {
    id: 'other',
    stage: 'undergrad',
    defaultAge: 20,
    title: 'Any Other Degree / Custom',
    desc: 'Age 18–24 • B.Sc, BCA, BBA, B.Des, Diploma — custom track'
  }
];

const FORGING_CAPTIONS = [
  'Reading your age, study stage & query responses...',
  'Connecting your strengths to real-world career tracks...',
  'Building study-accurate Roadmap milestones & skill gaps...',
  'Crafting your starter project & 7-day weekly action plan...'
];

export default function OnboardingExperience({
  state,
  busyAction,
  onCompleteOnboarding,
  onEnterDashboard
}) {
  const [phase, setPhase] = useState('wizard'); // 'wizard' | 'forging' | 'reveal'
  const [eduLevel, setEduLevel] = useState(state.discover.eduLevel || 'btech');
  const [age, setAge] = useState(state.profile.age || 19);
  const [studentName, setStudentName] = useState(state.profile.name || '');
  const [customDegree, setCustomDegree] = useState('');
  const [stepIndex, setStepIndex] = useState(0);
  const [answers, setAnswers] = useState(state.discover.answers || {});
  const [interestsNote, setInterestsNote] = useState('');
  const [revealResult, setRevealResult] = useState(null);
  const [forgingBeat, setForgingBeat] = useState(0);

  const questions =
    state.discover.questionBanks?.[eduLevel] ||
    state.discover.questionBanks?.btech ||
    [];
  const totalWizardSteps = 1 + questions.length + 1;
  const mappedStage = IDENTITY_CARDS.find((c) => c.id === eduLevel)?.stage || 'undergrad';

  useEffect(() => {
    if (phase !== 'forging') return;
    setForgingBeat(0);
    const interval = setInterval(() => {
      setForgingBeat((b) => Math.min(FORGING_CAPTIONS.length - 1, b + 1));
    }, 650);
    return () => clearInterval(interval);
  }, [phase]);

  const handleGeneratePathForMe = async () => {
    setPhase('forging');
    const minDelay = new Promise((resolve) => setTimeout(resolve, 2600));
    const [result] = await Promise.all([
      onCompleteOnboarding({
        eduLevel,
        age: Number(age) || 19,
        stage: mappedStage,
        studentName: studentName.trim() || state.profile.name,
        customDegree: customDegree.trim(),
        answers,
        interestsNote
      }),
      minDelay
    ]);

    if (result) {
      setRevealResult(result);
      setPhase('reveal');
    } else {
      setPhase('wizard');
    }
  };

  if (phase === 'forging') {
    const activeLabel =
      eduLevel === 'class10'
        ? 'Class 10 Stream'
        : eduLevel === 'class12'
          ? 'Intermediate'
          : customDegree.trim() || (eduLevel === 'other' ? 'Custom Degree' : 'B.Tech');

    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 overflow-hidden relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(99,102,241,0.22),transparent_60%)] pointer-events-none" />

        <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-slate-900/85 border border-indigo-500/35 p-6 sm:p-10 text-center space-y-6 shadow-2xl animate-rise">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-300 text-xs font-semibold">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Forging Path for {studentName.trim() || 'You'} ({activeLabel} • Age {age})
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Building Your Personalized Career Path...
          </h2>

          {/* Avatar Making His Path Animation */}
          <div className="relative h-52 w-full rounded-2xl bg-slate-950/90 border border-slate-800 overflow-hidden flex items-center justify-center px-4">
            {/* Glowing SVG Path Being Drawn */}
            <svg viewBox="0 0 560 160" className="w-full h-full">
              <defs>
                <linearGradient id="pathGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="50%" stopColor="#818cf8" />
                  <stop offset="100%" stopColor="#34d399" />
                </linearGradient>
              </defs>

              {/* Background dashed guide */}
              <path
                d="M 55 118 Q 165 40, 280 95 T 505 55"
                fill="none"
                stroke="#1e293b"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray="8 8"
              />

              {/* Animated glowing path */}
              <path
                d="M 55 118 Q 165 40, 280 95 T 505 55"
                fill="none"
                stroke="url(#pathGrad)"
                strokeWidth="6"
                strokeLinecap="round"
                className="animate-draw-path"
              />

              {/* Path Milestone Nodes */}
              <g>
                <circle cx="55" cy="118" r="10" fill="#38bdf8" />
                <text x="55" y="145" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">
                  Study &amp; Age
                </text>

                <circle cx="195" cy="70" r="10" fill="#818cf8" />
                <text x="195" y="145" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">
                  Skill Gaps
                </text>

                <circle cx="350" cy="95" r="10" fill="#a78bfa" />
                <text x="350" y="145" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="600">
                  Starter Build
                </text>

                <circle cx="505" cy="55" r="12" fill="#34d399" />
                <text x="505" y="145" textAnchor="middle" fill="#6ee7b7" fontSize="11" fontWeight="700">
                  Your Career
                </text>
              </g>
            </svg>

            {/* Animated Faceless Avatar Walking & Paving the Path */}
            <div className="absolute top-6 animate-forge-walk pointer-events-none">
              <div className="flex flex-col items-center">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-emerald-500 p-0.5 shadow-lg shadow-indigo-500/40 flex items-center justify-center">
                  <svg viewBox="0 0 60 60" className="w-10 h-10">
                    {/* Tiny Faceless Avatar Head & Jacket */}
                    <path d="M12 56 C12 40, 20 34, 30 34 C40 34, 48 40, 48 56 Z" fill="#0f172a" />
                    <rect x="20" y="10" width="20" height="24" rx="10" fill="#fde6d8" />
                    <path d="M19 18 C19 10, 24 6, 30 6 C36 6, 41 10, 41 18 C38 14, 34 13, 30 13 C26 13, 22 14, 19 18 Z" fill="#1e293b" />
                  </svg>
                </div>
                <span className="mt-1 px-2 py-0.5 rounded-full bg-indigo-600/90 text-[9px] font-bold text-white shadow">
                  Forging...
                </span>
              </div>
            </div>
          </div>

          <p className="text-sm font-medium text-indigo-200 transition-all">
            {FORGING_CAPTIONS[forgingBeat]}
          </p>
        </div>
      </div>
    );
  }

  if (phase === 'reveal' && revealResult) {
    const topMatch = revealResult.recommendations?.[0];
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center animate-rise">
          <div className="lg:col-span-5">
            <FacelessStudentAvatar
              eduLevel={eduLevel}
              age={age}
              studentName={studentName}
              customDegree={customDegree}
              matchedCareer={topMatch?.title}
            />
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-slate-900/90 border border-emerald-500/40 p-6 sm:p-8 space-y-5 shadow-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Your Path Is Forged • {topMatch?.matchScore}% Match
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                {topMatch?.title}
              </h2>
              <p className="text-sm text-indigo-300 font-medium mt-1">{topMatch?.stagePath}</p>
              <p className="text-sm text-slate-300 mt-3 leading-relaxed">{topMatch?.whyFit}</p>
            </div>

            <div className="rounded-2xl bg-slate-950/70 border border-slate-800 p-4 space-y-2">
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Tailored Skills &amp; Roadmap Ready
              </div>
              <div className="flex flex-wrap gap-2">
                {topMatch?.starterSkills?.map((sk) => (
                  <span
                    key={sk}
                    className="px-3 py-1 rounded-lg bg-indigo-500/15 border border-indigo-500/30 text-xs font-medium text-indigo-200"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onEnterDashboard}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-indigo-600 hover:from-emerald-400 hover:to-indigo-500 text-white text-sm font-bold shadow-lg shadow-emerald-500/20 transition cursor-pointer"
              >
                Enter My PathForge Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPhase('wizard')}
                className="px-4 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
              >
                Adjust Answers
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Wizard Phase: Faceless Avatar + Live ID Card + Age/Grade Queries (NO skip option)
  const currentQuestion = stepIndex >= 1 && stepIndex <= questions.length ? questions[stepIndex - 1] : null;
  const progressPct = Math.round(((stepIndex + 1) / totalWizardSteps) * 100);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col">
      <header className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center">
            <Compass className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-sm">PathForge AI • Interactive Career Setup</span>
        </div>
        <span className="text-xs text-slate-400">
          Complete {totalWizardSteps} quick steps to forge your path
        </span>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-center">
            <FacelessStudentAvatar
              eduLevel={eduLevel}
              age={age}
              studentName={studentName}
              customDegree={customDegree}
            />
          </div>

          <div className="lg:col-span-7 rounded-3xl bg-slate-900/90 border border-slate-800 p-5 sm:p-7 flex flex-col justify-between space-y-6">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  Step {stepIndex + 1} of {totalWizardSteps}
                </span>
                <span className="text-indigo-300 font-semibold">{progressPct}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {stepIndex === 0 && (
              <div key="step-id" className="animate-rise space-y-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-400">
                    Customize Your Student ID Card
                  </span>
                  <h2 className="text-xl font-bold text-white mt-1">
                    Who are you right now? Watch your ID &amp; outfit adapt!
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="text-xs text-slate-300 block mb-1">Your Name (printed on ID Card)</label>
                    <input
                      type="text"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="Enter your name..."
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-300 block mb-1">Your Age</label>
                    <input
                      type="number"
                      min="13"
                      max="35"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {IDENTITY_CARDS.map((card) => {
                    const selected = eduLevel === card.id;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => {
                          setEduLevel(card.id);
                          setAge(card.defaultAge);
                          setAnswers({});
                        }}
                        className={`text-left p-3.5 rounded-xl border transition cursor-pointer ${
                          selected
                            ? 'bg-indigo-600/20 border-indigo-500 text-white shadow-md shadow-indigo-500/10'
                            : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold">{card.title}</span>
                          {selected && <CheckCircle2 className="w-4 h-4 text-indigo-400 shrink-0" />}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 leading-snug">{card.desc}</p>
                      </button>
                    );
                  })}
                </div>

                {(eduLevel === 'other' || eduLevel === 'btech') && (
                  <div>
                    <label className="text-xs text-slate-300 block mb-1">
                      {eduLevel === 'other'
                        ? 'Enter your Degree / Stream (e.g., BCA, B.Sc CS, BBA, B.Des)'
                        : 'Optional Branch (e.g., CSE, ECE, AI & ML)'}
                    </label>
                    <input
                      type="text"
                      value={customDegree}
                      onChange={(e) => setCustomDegree(e.target.value)}
                      placeholder={
                        eduLevel === 'other' ? 'e.g., BCA Data Analytics' : 'e.g., B.Tech Computer Science'
                      }
                      className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                )}
              </div>
            )}

            {currentQuestion && (
              <div key={currentQuestion.id} className="animate-rise space-y-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-violet-400">
                    {eduLevel === 'class10'
                      ? 'Class 10 Stream Query'
                      : eduLevel === 'class12'
                        ? 'Intermediate Degree Query'
                        : eduLevel === 'other'
                          ? 'Custom Degree Query'
                          : 'B.Tech Specialization Query'}{' '}
                    {stepIndex} of {questions.length} • Age {age}
                  </span>
                  <h2 className="text-xl font-bold text-white mt-1">
                    {currentQuestion.question}
                  </h2>
                </div>

                <div className="space-y-2.5">
                  {currentQuestion.options.map((opt) => {
                    const selected = answers[currentQuestion.id] === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setAnswers((prev) => ({ ...prev, [currentQuestion.id]: opt.value }));
                        }}
                        className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition cursor-pointer flex items-center gap-3 ${
                          selected
                            ? 'bg-violet-600/25 border-violet-500 text-white font-medium'
                            : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            selected ? 'text-violet-400' : 'text-slate-600'
                          }`}
                        />
                        <span>{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {stepIndex === totalWizardSteps - 1 && (
              <div key="step-note" className="animate-rise space-y-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                    Final Step • Personal Context
                  </span>
                  <h2 className="text-xl font-bold text-white mt-1">
                    What excites or confuses you most about your career right now?
                  </h2>
                </div>
                <textarea
                  rows={4}
                  value={interestsNote}
                  onChange={(e) => setInterestsNote(e.target.value)}
                  placeholder="Share any doubts, favorite subjects, or goals so PathForge can craft your exact path..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
            )}

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              {stepIndex > 0 ? (
                <button
                  type="button"
                  onClick={() => setStepIndex((s) => s - 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
              ) : (
                <span className="text-[11px] text-slate-500">ID Card &amp; Stage Setup</span>
              )}

              {stepIndex < totalWizardSteps - 1 ? (
                <button
                  type="button"
                  onClick={() => setStepIndex((s) => s + 1)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer"
                >
                  Continue
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  onClick={handleGeneratePathForMe}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-emerald-500 hover:from-indigo-400 hover:to-emerald-400 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-emerald-500/20 transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  Generate Path For Me
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
