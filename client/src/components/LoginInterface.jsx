import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Compass,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X
} from 'lucide-react';
import { getBrowserSupabaseClient, signInWithSupabaseGoogle } from '../supabaseClient';

const PRESET_GOOGLE_ACCOUNTS = [
  {
    name: 'Aarav Sharma',
    email: 'aarav.sharma@gmail.com',
    initials: 'AS',
    color: 'from-indigo-500 to-violet-600'
  },
  {
    name: 'Priya Nair',
    email: 'priya.nair.dev@gmail.com',
    initials: 'PN',
    color: 'from-sky-500 to-emerald-500'
  }
];

function GoogleLogo({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function CloudShape({ className = '', children }) {
  return (
    <div className={`relative select-none ${className}`}>
      <div className="relative px-5 py-3.5 rounded-[36px] bg-white/14 backdrop-blur-xl border border-white/25 shadow-[0_12px_40px_rgba(15,23,42,0.45)] text-white">
        {/* Fluffy top cloud puffs */}
        <span className="absolute -top-3.5 left-5 w-10 h-10 rounded-full bg-white/15 border-t border-white/25 backdrop-blur-md pointer-events-none" />
        <span className="absolute -top-5 left-12 w-14 h-14 rounded-full bg-white/18 border-t border-white/30 backdrop-blur-md pointer-events-none" />
        <span className="absolute -top-3 right-6 w-9 h-9 rounded-full bg-white/14 border-t border-white/20 backdrop-blur-md pointer-events-none" />
        <div className="relative z-10">{children}</div>
      </div>
    </div>
  );
}

export default function LoginInterface({ onLoginSuccess }) {
  const videoRef = useRef(null);
  const [muted, setMuted] = useState(true);
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [customName, setCustomName] = useState('');
  const [customEmail, setCustomEmail] = useState('');
  const [authError, setAuthError] = useState('');

  const handleReplayVideo = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !muted;
      setMuted(!muted);
    }
  };

  const completeGoogleLogin = (name, email) => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();
    if (!cleanName || !cleanEmail.includes('@')) {
      setAuthError('Please enter your name and a valid Gmail / Google email.');
      return;
    }
    const initials = cleanName
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('');
    setShowGoogleModal(false);
    onLoginSuccess({
      name: cleanName,
      email: cleanEmail,
      initials: initials || 'PF',
      provider: 'google'
    });
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 text-white flex flex-col justify-between">
      {/* Fullscreen Background Video */}
      <video
        ref={videoRef}
        src="/intro-login.mp4"
        autoPlay
        loop
        muted={muted}
        playsInline
        className="absolute inset-0 w-full h-full object-cover scale-[1.02] opacity-85"
      />

      {/* Atmospheric Sky + Slate Glass Overlays */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950/75 via-indigo-950/40 to-slate-950/85 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(56,189,248,0.18),transparent_45%),radial-gradient(circle_at_80%_75%,rgba(129,140,248,0.22),transparent_50%)] pointer-events-none" />

      {/* Drifting Soft Clouds (Replacing Bubbles) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Ambient Decorative Clouds */}
        <svg
          viewBox="0 0 220 90"
          className="absolute top-14 left-[4%] w-64 text-white/10 animate-cloud-drift hidden md:block"
          fill="currentColor"
        >
          <path d="M52 78h118a26 26 0 0 0 4-51.7A38 38 0 0 0 100 18a32 32 0 0 0-58 14A24 24 0 0 0 52 78Z" />
        </svg>
        <svg
          viewBox="0 0 220 90"
          className="absolute bottom-20 left-[12%] w-80 text-sky-200/10 animate-cloud-drift-reverse hidden md:block"
          fill="currentColor"
        >
          <path d="M52 78h118a26 26 0 0 0 4-51.7A38 38 0 0 0 100 18a32 32 0 0 0-58 14A24 24 0 0 0 52 78Z" />
        </svg>
        <svg
          viewBox="0 0 220 90"
          className="absolute top-20 right-[8%] w-72 text-indigo-200/10 animate-cloud-drift-reverse hidden lg:block"
          fill="currentColor"
        >
          <path d="M52 78h118a26 26 0 0 0 4-51.7A38 38 0 0 0 100 18a32 32 0 0 0-58 14A24 24 0 0 0 52 78Z" />
        </svg>

        {/* Interactive-Look Thought Clouds on Left Side */}
        <div className="hidden lg:block absolute top-28 left-10 animate-cloud-drift">
          <CloudShape>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Cloud className="w-4 h-4 text-sky-300" />
              <span>After Class 10, which stream?</span>
            </div>
          </CloudShape>
        </div>

        <div className="hidden lg:block absolute top-56 left-28 animate-cloud-drift-reverse">
          <CloudShape>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Cloud className="w-4 h-4 text-indigo-300" />
              <span>After Intermediate, which degree?</span>
            </div>
          </CloudShape>
        </div>

        <div className="hidden lg:block absolute bottom-28 left-14 animate-cloud-drift">
          <CloudShape>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Sparkles className="w-4 h-4 text-emerald-300" />
              <span>Which skills, projects &amp; first job?</span>
            </div>
          </CloudShape>
        </div>
      </div>

      {/* Top Navigation Bar */}
      <header className="relative z-10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Compass className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-bold text-base tracking-tight text-white">PathForge AI</span>
            <span className="hidden sm:inline-block ml-2 text-[11px] px-2 py-0.5 rounded-full bg-white/10 border border-white/15 text-slate-200 backdrop-blur-md">
              Personal Career Companion
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleReplayVideo}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/65 hover:bg-slate-800/80 border border-white/15 text-xs text-slate-200 backdrop-blur-md transition cursor-pointer"
          >
            <Play className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Replay Video</span>
          </button>
          <button
            onClick={toggleMute}
            className="p-2 rounded-xl bg-slate-900/65 hover:bg-slate-800/80 border border-white/15 text-slate-200 backdrop-blur-md transition cursor-pointer"
            title={muted ? 'Unmute video' : 'Mute video'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content: Left Story Prompt + Right Frosted-Glass Google Login Card */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-8 py-6">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Narrative Overlay */}
          <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-xs font-semibold text-sky-200">
              <Cloud className="w-3.5 h-3.5 text-sky-300" />
              Turn Career Confusion Into a Clear Step-by-Step Path
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight text-white drop-shadow-lg">
              From <span className="text-sky-300">Class 10</span> &amp;{' '}
              <span className="text-indigo-300">Intermediate</span> to your{' '}
              <span className="text-emerald-300">Dream Career</span>.
            </h1>

            <p className="text-sm sm:text-base text-slate-200/90 max-w-xl mx-auto lg:mx-0 leading-relaxed">
              Sign in to unlock your interactive Student ID Card, discover best-fit streams &amp; emerging careers with AI, and sync your daily skills, projects, and roadmap.
            </p>

            {/* Mobile/Tablet Cloud Chips */}
            <div className="flex flex-wrap justify-center lg:justify-start gap-2 pt-1 lg:hidden">
              <span className="px-3 py-1.5 rounded-full bg-white/12 border border-white/20 text-xs backdrop-blur-md">
                ☁️ After 10th, which stream?
              </span>
              <span className="px-3 py-1.5 rounded-full bg-white/12 border border-white/20 text-xs backdrop-blur-md">
                ☁️ After 12th, which degree?
              </span>
            </div>
          </div>

          {/* Right Frosted-Glass Login Card */}
          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <div className="w-full max-w-md rounded-3xl bg-slate-900/65 backdrop-blur-2xl border border-white/20 shadow-[0_24px_80px_rgba(2,6,23,0.75)] p-6 sm:p-8 space-y-6">
              {/* Soft cloud glow atop login card */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                    Welcome to PathForge AI
                  </span>
                  <h2 className="text-2xl font-bold text-white mt-0.5">Student Sign In</h2>
                </div>
                <div className="w-11 h-11 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center">
                  <Cloud className="w-6 h-6 text-sky-300" />
                </div>
              </div>

              <div className="space-y-3 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>AI-powered stream, degree &amp; career assessment</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Dynamic Student ID Avatar tailored to your stage</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Connected Roadmap, Skill Gaps, Projects &amp; AI Agent</span>
                </div>
              </div>

              {/* Primary Google Login Button */}
              <div className="space-y-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthError('');
                    setShowGoogleModal(true);
                  }}
                  className="w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-sm shadow-xl shadow-white/10 transition transform hover:-translate-y-0.5 cursor-pointer"
                >
                  <GoogleLogo className="w-5 h-5" />
                  <span>Login with Google</span>
                </button>

                <div className="relative flex items-center py-1">
                  <div className="flex-grow border-t border-white/15" />
                  <span className="shrink mx-3 text-[11px] text-slate-400 uppercase tracking-wider">
                    Quick Access
                  </span>
                  <div className="flex-grow border-t border-white/15" />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onLoginSuccess({
                      name: 'Aarav Sharma',
                      email: 'aarav.sharma@gmail.com',
                      initials: 'AS',
                      provider: 'google'
                    })
                  }
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-medium text-slate-200 transition cursor-pointer"
                >
                  <span>Instant Demo Sign-In as Aarav</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-[11px] text-center text-slate-400">
                Your progress stays synced in your personal PathForge AI workspace.
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="relative z-10 px-6 py-3 text-center text-[11px] text-slate-400/90">
        PathForge AI • Interactive Career Companion • Built with Google Antigravity
      </footer>

      {/* Google Account Chooser Modal */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white text-slate-900 shadow-2xl overflow-hidden animate-rise">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <GoogleLogo className="w-5 h-5" />
                <span className="font-semibold text-sm text-slate-800">Sign in with Google</span>
              </div>
              <button
                onClick={() => setShowGoogleModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Choose a Google Account</h3>
                <p className="text-xs text-slate-500 mt-0.5">to continue to PathForge AI</p>
              </div>

              {getBrowserSupabaseClient() && (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await signInWithSupabaseGoogle();
                    if (!res.ok) setAuthError(res.reason || 'Supabase Google OAuth failed');
                  }}
                  className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition cursor-pointer"
                >
                  <GoogleLogo className="w-4 h-4" />
                  Continue via Live Supabase Google OAuth
                </button>
              )}

              {/* Saved Google Account Choices */}
              <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 overflow-hidden">
                {PRESET_GOOGLE_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => completeGoogleLogin(acc.name, acc.email)}
                    className="w-full flex items-center gap-3 px-4 py-3 hover:bg-slate-50 transition text-left cursor-pointer"
                  >
                    <div
                      className={`w-9 h-9 rounded-full bg-gradient-to-br ${acc.color} text-white text-xs font-bold flex items-center justify-center shrink-0`}
                    >
                      {acc.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-slate-900 truncate">{acc.name}</div>
                      <div className="text-xs text-slate-500 truncate">{acc.email}</div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </button>
                ))}
              </div>

              {/* Use Another Google Account Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  completeGoogleLogin(customName, customEmail);
                }}
                className="space-y-3 pt-2 border-t border-slate-200"
              >
                <div className="text-xs font-semibold text-slate-700">Or sign in with your own Google email</div>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Full Name (e.g., Charan Pothula)"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                />
                <input
                  type="email"
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                  placeholder="your.name@gmail.com"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                />
                {authError && <p className="text-xs text-rose-600">{authError}</p>}
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition cursor-pointer"
                >
                  Continue with Google Account
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
