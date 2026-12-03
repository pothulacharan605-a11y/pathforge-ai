import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Compass,
  Loader2,
  Play,
  SkipForward,
  Sparkles,
  UserCheck
} from 'lucide-react';
import FacelessStudentAvatar from './FacelessStudentAvatar';

const INTRO_BEATS = [
  {
    tag: 'The Crossroads',
    question: 'After Class 10… what should I do?',
    sub: 'Science, Commerce, Arts, or Design? One choice feels like it decides everything.'
  },
  {
    tag: 'The College Maze',
    question: 'In Intermediate or B.Tech… what should I actually build & learn?',
    sub: 'Courses, hackathons, skills, and internships are scattered across 20+ websites.'
  },
  {
    tag: 'Your Personal AI Career Companion',
    question: 'What if one companion understood you—and guided every step?',
    sub: 'Pick your student ID card, answer 5 quick queries, and unlock your live PathForge AI workspace.'
  }
];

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

export default function OnboardingExperience({
  state,
  busyAction,
  initialPhase = 'wizard',
  onCompleteOnboarding,
  onSkipToDashboard
}) {
  const [phase, setPhase] = useState(initialPhase); // 'intro' | 'wizard' | 'reveal'
  const [beatIndex, setBeatIndex] = useState(0);
  const [eduLevel, setEduLevel] = useState(state.discover.eduLevel || 'btech');
  const [age, setAge] = useState(state.profile.age || 19);
  const [studentName, setStudentName] = useState(state.profile.name || '');
  const [customDegree, setCustomDegree] = useState('');
  const [stepIndex, setStepIndex] = useState(0); // 0 = ID selector, 1..N = questions, N+1 = note
  const [answers, setAnswers] = useState(state.discover.answers || {});
  const [interestsNote, setInterestsNote] = useState('');
  const [revealResult, setRevealResult] = useState(null);

  const canvasRef = useRef(null);
  const questions =
    state.discover.questionBanks?.[eduLevel] ||
    state.discover.questionBanks?.btech ||
    [];
  const totalWizardSteps = 1 + questions.length + 1; // ID card + 5 grade-specific questions + curiosity note

  // Animated particle constellation canvas for the intro video
  useEffect(() => {
    if (phase !== 'intro') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const nodes = Array.from({ length: 54 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.65,
      vy: (Math.random() - 0.5) * 0.65,
      r: Math.random() * 2.2 + 1.2
    }));

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;

        ctx.beginPath();
        ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(129, 140, 248, 0.55)';
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(99, 102, 241, ${(1 - dist / 135) * 0.22})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', handleResize);
    };
  }, [phase]);

  // Auto-advance intro story beats like an intro video
  useEffect(() => {
    if (phase !== 'intro') return;
    if (beatIndex >= INTRO_BEATS.length - 1) return;
    const timer = setTimeout(() => {
      setBeatIndex((b) => Math.min(INTRO_BEATS.length - 1, b + 1));
    }, 3400);
    return () => clearTimeout(timer);
  }, [phase, beatIndex]);

  const mappedStage = IDENTITY_CARDS.find((c) => c.id === eduLevel)?.stage || 'undergrad';

  const handleFinishQueries = async () => {
    const result = await onCompleteOnboarding({
      eduLevel,
      age: Number(age) || 19,
      stage: mappedStage,
      studentName: studentName.trim() || state.profile.name,
      customDegree: customDegree.trim(),
      answers,
      interestsNote
    });
    if (result) {
      setRevealResult(result);
      setPhase('reveal');
    }
  };

  if (phase === 'intro') {
    const beat = INTRO_BEATS[beatIndex];
    return (
      <div className="relative min-h-screen bg-slate-950 text-white flex flex-col justify-between overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/35 via-slate-950/60 to-slate-950 pointer-events-none" />

        {/* Top bar */}
        <header className="relative z-10 px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-base tracking-tight">PathForge AI</span>
          </div>
          <button
            onClick={onSkipToDashboard}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-xs text-slate-300 transition cursor-pointer"
          >
            <SkipForward className="w-3.5 h-3.5" />
            Skip to Dashboard
          </button>
        </header>

        {/* Rising Animated Story Beat */}
        <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 text-center max-w-3xl mx-auto">
          <div key={beatIndex} className="animate-rise space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 text-xs font-semibold uppercase tracking-wider">
              <Play className="w-3 h-3 fill-current" />
              {beat.tag}
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight bg-gradient-to-r from-white via-indigo-100 to-violet-200 bg-clip-text text-transparent">
              {beat.question}
            </h1>
            <p className="text-sm sm:text-lg text-slate-300 max-w-xl mx-auto leading-relaxed">
              {beat.sub}
            </p>
          </div>

          {/* Beat progress pills */}
          <div className="flex items-center gap-2 mt-10">
            {INTRO_BEATS.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setBeatIndex(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === beatIndex ? 'w-10 bg-indigo-400' : 'w-2.5 bg-slate-700 hover:bg-slate-600'
                }`}
                aria-label={`Intro slide ${idx + 1}`}
              />
            ))}
          </div>

          {/* Action CTA */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {beatIndex < INTRO_BEATS.length - 1 ? (
              <button
                onClick={() => setBeatIndex((b) => b + 1)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition cursor-pointer"
              >
                Next Question
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : null}
            <button
              onClick={() => setPhase('wizard')}
              className={`inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-semibold transition cursor-pointer ${
                beatIndex === INTRO_BEATS.length - 1
                  ? 'bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-400 hover:to-violet-500 text-white shadow-xl shadow-indigo-500/30'
                  : 'bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-200'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              Build My Student ID &amp; Find My Career
            </button>
          </div>
        </main>

        <footer className="relative z-10 px-6 py-4 text-center text-[11px] text-slate-500">
          PathForge AI • Personalized for Class 10, Intermediate, B.Tech &amp; Any Degree
        </footer>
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
              AI Career Blueprint Ready • {topMatch?.matchScore}% Match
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
                Your Starting Skill Stack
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
                onClick={onSkipToDashboard}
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

  // Phase 2: Faceless Avatar + Live ID Card + Stepped Interactive Queries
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
        <button
          onClick={onSkipToDashboard}
          className="text-xs text-slate-400 hover:text-white transition cursor-pointer"
        >
          Skip to Dashboard →
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Faceless Character + Live Morphing ID Card */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <FacelessStudentAvatar
              eduLevel={eduLevel}
              age={age}
              studentName={studentName}
              customDegree={customDegree}
            />
          </div>

          {/* Right: Stepped Interactive Query Panel */}
          <div className="lg:col-span-7 rounded-3xl bg-slate-900/90 border border-slate-800 p-5 sm:p-7 flex flex-col justify-between space-y-6">
            {/* Progress Header */}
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

            {/* Step Content */}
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
                    Final Check • Personal Context
                  </span>
                  <h2 className="text-xl font-bold text-white mt-1">
                    What excites or confuses you most about your career right now?
                  </h2>
                </div>
                <textarea
                  rows={4}
                  value={interestsNote}
                  onChange={(e) => setInterestsNote(e.target.value)}
                  placeholder="e.g., After 10th/12th I am confused between AI engineering, design, or analytics, and want a clear step-by-step path..."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
            )}

            {/* Navigation Footer */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <button
                type="button"
                onClick={() => (stepIndex === 0 ? setPhase('intro') : setStepIndex((s) => s - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-medium text-slate-200 transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                {stepIndex === 0 ? 'Replay Intro' : 'Back'}
              </button>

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
                  onClick={handleFinishQueries}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-emerald-500 hover:from-indigo-400 hover:to-emerald-400 disabled:opacity-50 text-white text-xs font-bold shadow-lg shadow-emerald-500/20 transition cursor-pointer"
                >
                  {busyAction === 'onboarding' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  Reveal My AI Career Match
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
