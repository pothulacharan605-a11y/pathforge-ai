import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Cloud,
  Compass,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  RefreshCw,
  Sparkles,
  User,
  X
} from 'lucide-react';
import { api } from '../api';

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
      <div className="relative px-5 py-3.5 rounded-[36px] bg-white/16 backdrop-blur-xl border border-white/30 shadow-[0_12px_40px_rgba(15,23,42,0.45)] text-white">
        <span className="absolute -top-3.5 left-5 w-10 h-10 rounded-full bg-white/16 border-t border-white/25 backdrop-blur-md pointer-events-none" />
        <span className="absolute -top-5 left-12 w-14 h-14 rounded-full bg-white/20 border-t border-white/30 backdrop-blur-md pointer-events-none" />
        <span className="absolute -top-3 right-6 w-9 h-9 rounded-full bg-white/15 border-t border-white/25 backdrop-blur-md pointer-events-none" />
        <div className="relative z-10">{children}</div>
      </div>
    </div>
  );
}

export default function LoginInterface({ googleOAuthEnabled = false, onAuthComplete }) {
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // One-Time Email / Gmail Verification OTP State
  const [otpPending, setOtpPending] = useState(null); // { email, deliveryProvider, otpPreview? }
  const [otpCode, setOtpCode] = useState('');
  const [otpMessage, setOtpMessage] = useState('');

  // Gmail Account Connect Modal
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [googleName, setGoogleName] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');
  const [googleError, setGoogleError] = useState('');

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res =
        mode === 'register'
          ? await api.register({ name, email, password })
          : await api.login({ email, password });

      if (res.requiresVerification) {
        setOtpPending({
          email: res.email,
          deliveryProvider: res.deliveryProvider,
          otpPreview: res.otpPreview || ''
        });
        setOtpCode('');
        setOtpMessage(
          res.deliveryProvider && res.deliveryProvider !== 'none'
            ? `A 6-digit verification code was sent to ${res.email}. Check your Gmail inbox.`
            : `Enter your one-time 6-digit verification code for ${res.email}.`
        );
      } else {
        onAuthComplete(res);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otpPending?.email || !otpCode.trim()) return;
    setError('');
    setLoading(true);
    try {
      const res = await api.verifyOtp({ email: otpPending.email, code: otpCode.trim() });
      setOtpPending(null);
      onAuthComplete(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!otpPending?.email) return;
    setError('');
    setLoading(true);
    try {
      const res = await api.resendOtp({ email: otpPending.email });
      setOtpPending({
        email: res.email,
        deliveryProvider: res.deliveryProvider,
        otpPreview: res.otpPreview || ''
      });
      setOtpMessage(
        res.deliveryProvider && res.deliveryProvider !== 'none'
          ? `New verification code sent to ${res.email}.`
          : `Fresh 6-digit verification code generated for ${res.email}.`
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleButtonClick = () => {
    if (googleOAuthEnabled) {
      window.location.href = '/api/auth/google/start';
      return;
    }
    setGoogleError('');
    setShowGoogleModal(true);
  };

  const handleGoogleConnectSubmit = async (e) => {
    e.preventDefault();
    const cleanEmail = String(googleEmail || '').trim().toLowerCase();
    const cleanName = String(googleName || '').trim();
    if (!cleanName || !cleanEmail.includes('@')) {
      setGoogleError('Please enter your full name and Gmail address.');
      return;
    }
    setGoogleError('');
    setLoading(true);
    try {
      const res = await api.googleAuth({ name: cleanName, email: cleanEmail });
      setShowGoogleModal(false);
      if (res.requiresVerification) {
        setOtpPending({
          email: res.email,
          deliveryProvider: res.deliveryProvider,
          otpPreview: res.otpPreview || ''
        });
        setOtpCode('');
        setOtpMessage(
          res.deliveryProvider && res.deliveryProvider !== 'none'
            ? `One-time verification code sent to your Gmail (${res.email}).`
            : `Verify your Gmail (${res.email}) with this one-time 6-digit code.`
        );
      } else {
        onAuthComplete(res);
      }
    } catch (err) {
      setGoogleError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 text-white flex flex-col justify-between">
      {/* Fullscreen Background Video */}
      <video
        src="/intro-login.mp4"
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover opacity-90"
      />

      {/* Atmospheric Sky + Slate Overlays */}
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/55 via-slate-950/35 to-slate-950/88 pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_25%_25%,rgba(56,189,248,0.16),transparent_45%),radial-gradient(circle_at_80%_70%,rgba(99,102,241,0.22),transparent_50%)] pointer-events-none" />

      {/* Drifting Soft Clouds */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <svg
          viewBox="0 0 220 90"
          className="absolute top-14 left-[4%] w-64 text-white/15 animate-cloud-drift hidden md:block"
          fill="currentColor"
        >
          <path d="M52 78h118a26 26 0 0 0 4-51.7A38 38 0 0 0 100 18a32 32 0 0 0-58 14A24 24 0 0 0 52 78Z" />
        </svg>
        <svg
          viewBox="0 0 220 90"
          className="absolute bottom-16 left-[10%] w-80 text-sky-100/15 animate-cloud-drift-reverse hidden md:block"
          fill="currentColor"
        >
          <path d="M52 78h118a26 26 0 0 0 4-51.7A38 38 0 0 0 100 18a32 32 0 0 0-58 14A24 24 0 0 0 52 78Z" />
        </svg>

        <div className="hidden lg:block absolute top-28 left-12 animate-cloud-drift">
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

        <div className="hidden lg:block absolute bottom-24 left-16 animate-cloud-drift">
          <CloudShape>
            <div className="flex items-center gap-2 text-xs font-semibold">
              <Sparkles className="w-4 h-4 text-emerald-300" />
              <span>Courses, Internships &amp; Career Path</span>
            </div>
          </CloudShape>
        </div>
      </div>

      {/* Top Bar */}
      <header className="relative z-10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Compass className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-base tracking-tight text-white">PathForge AI</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setOtpPending(null);
              setMode('login');
              setError('');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              mode === 'login' && !otpPending
                ? 'bg-white text-slate-900 shadow'
                : 'bg-slate-900/65 hover:bg-slate-800/80 border border-white/15 text-slate-200'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setOtpPending(null);
              setMode('register');
              setError('');
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition cursor-pointer ${
              mode === 'register' || otpPending
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-400/40 text-indigo-100'
            }`}
          >
            Sign Up
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center lg:justify-end px-4 sm:px-10 lg:px-16 py-6">
        <div className="w-full max-w-md rounded-3xl bg-slate-900/78 backdrop-blur-2xl border border-white/20 shadow-[0_24px_80px_rgba(2,6,23,0.85)] p-6 sm:p-8 space-y-5">
          {otpPending ? (
            /* One-Time Verification Screen */
            <form onSubmit={handleVerifyOtp} className="space-y-4 animate-rise">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                  <KeyRound className="w-5 h-5 text-emerald-300" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">One-Time Verification</h2>
                  <p className="text-xs text-slate-300">{otpPending.email}</p>
                </div>
              </div>

              <p className="text-xs text-slate-200 leading-relaxed">{otpMessage}</p>

              {otpPending.otpPreview && (
                <div className="rounded-xl bg-indigo-950/60 border border-indigo-400/35 px-3.5 py-2.5 text-xs text-indigo-200 flex items-center justify-between">
                  <span>One-Time Verification Code:</span>
                  <strong className="text-base tracking-widest text-white font-mono">
                    {otpPending.otpPreview}
                  </strong>
                </div>
              )}

              <div>
                <label className="text-xs text-slate-300 block mb-1">Enter 6-Digit Verification Code</label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="000000"
                  className="w-full bg-slate-950/90 border border-slate-700 rounded-xl px-4 py-3 text-center text-lg font-mono tracking-[0.4em] text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {error && (
                <div className="rounded-xl bg-rose-950/70 border border-rose-500/40 px-3 py-2 text-xs text-rose-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || otpCode.length < 6}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-indigo-600 hover:from-emerald-400 hover:to-indigo-500 disabled:opacity-50 text-white font-semibold text-sm shadow-lg transition cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify &amp; Activate Account</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setOtpPending(null);
                    setError('');
                  }}
                  className="hover:text-white cursor-pointer"
                >
                  ← Change Email
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleResendOtp}
                  className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  Resend OTP
                </button>
              </div>
            </form>
          ) : (
            /* Sign In / Sign Up Card */
            <>
              <div className="flex p-1 rounded-2xl bg-slate-950/70 border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    mode === 'login'
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    mode === 'register'
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleButtonClick}
                className="w-full flex items-center justify-center gap-3 px-5 py-3 rounded-2xl bg-white hover:bg-slate-100 disabled:opacity-60 text-slate-900 font-semibold text-sm shadow-lg transition cursor-pointer"
              >
                <GoogleLogo className="w-5 h-5" />
                <span>Sign in with Gmail / Google</span>
              </button>

              <div className="relative flex items-center">
                <div className="flex-grow border-t border-white/15" />
                <span className="shrink mx-3 text-[11px] text-slate-400 uppercase tracking-wider">
                  OR {mode === 'login' ? 'Sign In' : 'Sign Up'} with Email
                </span>
                <div className="flex-grow border-t border-white/15" />
              </div>

              <form onSubmit={handleEmailAuth} className="space-y-3.5">
                {mode === 'register' && (
                  <div>
                    <label className="text-xs text-slate-300 block mb-1">Full Name</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g., Charan Pothula"
                        className="w-full bg-slate-950/80 border border-slate-700 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="text-xs text-slate-300 block mb-1">Gmail / Email ID</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="yourname@gmail.com"
                      className="w-full bg-slate-950/80 border border-slate-700 rounded-xl pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-300 block mb-1">Password</label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full bg-slate-950/80 border border-slate-700 rounded-xl pl-10 pr-10 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-white cursor-pointer"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="rounded-xl bg-rose-950/70 border border-rose-500/40 px-3 py-2 text-xs text-rose-200">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 disabled:opacity-50 text-white font-semibold text-sm shadow-lg shadow-indigo-500/25 transition cursor-pointer"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <span>{mode === 'login' ? 'Sign In' : 'Sign Up & Verify Email'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <p className="text-[11px] text-center text-slate-400">
                {mode === 'login' ? 'New to PathForge AI? ' : 'Already have an account? '}
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'login' ? 'register' : 'login');
                    setError('');
                  }}
                  className="text-sky-300 hover:underline font-medium cursor-pointer"
                >
                  {mode === 'login' ? 'Sign Up' : 'Sign In'}
                </button>
              </p>
            </>
          )}
        </div>
      </main>

      <footer className="relative z-10 px-6 py-3 text-center text-[11px] text-slate-400/90">
        PathForge AI • Courses, Roadmaps, Internships &amp; Personal Career Agent
      </footer>

      {/* Gmail Account Connect Modal */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white text-slate-900 shadow-2xl overflow-hidden animate-rise">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <GoogleLogo className="w-5 h-5" />
                <span className="font-semibold text-sm text-slate-800">Connect your Gmail Account</span>
              </div>
              <button
                onClick={() => setShowGoogleModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGoogleConnectSubmit} className="p-6 space-y-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Sign in with Gmail</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  First-time sign-ins verify your Gmail with a one-time 6-digit code.
                </p>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={googleName}
                  onChange={(e) => setGoogleName(e.target.value)}
                  placeholder="e.g., Charan Pothula"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="text-xs font-medium text-slate-700 block mb-1">Gmail Address</label>
                <input
                  type="email"
                  required
                  value={googleEmail}
                  onChange={(e) => setGoogleEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {googleError && <p className="text-xs text-rose-600">{googleError}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-semibold transition cursor-pointer"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Continue with Gmail'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
