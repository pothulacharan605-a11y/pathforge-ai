import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  Loader2,
  X,
  Minimize2
} from 'lucide-react';

const QUICK_PROMPTS = [
  'What should I focus on today?',
  'I have exams soon, reduce my weekly hours',
  'Should I switch my career track?'
];

function renderFormattedText(text) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} className="font-semibold text-white">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={i}>{part}</React.Fragment>
    )
  );
}

function RobotFace({ size = 64, eyeOffset = { x: 0, y: 0 } }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      className="drop-shadow-[0_10px_24px_rgba(99,102,241,0.45)]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="robotBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#4f46e5" />
        </linearGradient>
      </defs>
      {/* Antenna */}
      <line x1="40" y1="8" x2="40" y2="18" stroke="#a5b4fc" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="40" cy="7" r="4.5" fill="#34d399" />

      {/* Ears */}
      <rect x="7" y="34" width="7" height="16" rx="3.5" fill="#818cf8" />
      <rect x="66" y="34" width="7" height="16" rx="3.5" fill="#818cf8" />

      {/* Robot Head */}
      <rect x="13" y="18" width="54" height="48" rx="16" fill="url(#robotBody)" stroke="#c7d2fe" strokeWidth="2" />

      {/* Dark Visor */}
      <rect x="20" y="27" width="40" height="24" rx="9" fill="#0f172a" />

      {/* Left Eye Socket + Cursor-Tracking Pupil */}
      <circle cx="31" cy="39" r="6.5" fill="#1e293b" />
      <circle
        cx={31 + eyeOffset.x}
        cy={39 + eyeOffset.y}
        r="3.8"
        fill="#38bdf8"
        style={{ transition: 'cx 60ms ease-out, cy 60ms ease-out' }}
      />
      <circle
        cx={32.2 + eyeOffset.x}
        cy={37.6 + eyeOffset.y}
        r="1.3"
        fill="#ffffff"
        style={{ transition: 'cx 60ms ease-out, cy 60ms ease-out' }}
      />

      {/* Right Eye Socket + Cursor-Tracking Pupil */}
      <circle cx="49" cy="39" r="6.5" fill="#1e293b" />
      <circle
        cx={49 + eyeOffset.x}
        cy={39 + eyeOffset.y}
        r="3.8"
        fill="#38bdf8"
        style={{ transition: 'cx 60ms ease-out, cy 60ms ease-out' }}
      />
      <circle
        cx={50.2 + eyeOffset.x}
        cy={37.6 + eyeOffset.y}
        r="1.3"
        fill="#ffffff"
        style={{ transition: 'cx 60ms ease-out, cy 60ms ease-out' }}
      />

      {/* Friendly Smile */}
      <path
        d="M 33 56 Q 40 60 47 56"
        fill="none"
        stroke="#c7d2fe"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function FloatingRobotAgent({
  state,
  aiMode,
  busyAction,
  onSendChat,
  onResolveDecision
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const robotRef = useRef(null);
  const endRef = useRef(null);

  const pendingDecisions = state.pendingDecisions.filter((d) => d.status === 'pending');

  // Cursor-tracking eye math
  useEffect(() => {
    const handleMouseMove = (e) => {
      const el = robotRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const maxRadius = 2.6;
      const scale = Math.min(1, dist / 180) * maxRadius;
      setEyeOffset({
        x: (dx / dist) * scale,
        y: (dy / dist) * scale
      });
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, state.agentMessages.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || busyAction) return;
    const text = input.trim();
    setInput('');
    await onSendChat(text);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      {/* Expanded Agent Panel when User Clicks the Robot */}
      {isOpen && (
        <div className="w-[calc(100vw-2.5rem)] sm:w-[400px] h-[520px] max-h-[75vh] rounded-3xl bg-slate-900/95 backdrop-blur-2xl border border-indigo-500/40 shadow-[0_24px_80px_rgba(2,6,23,0.85)] flex flex-col overflow-hidden animate-rise">
          {/* Header with Cursor-Tracking Robot Face */}
          <div className="px-4 py-3 border-b border-slate-800/90 flex items-center justify-between bg-slate-950/60">
            <div className="flex items-center gap-2.5">
              <div ref={robotRef} className="shrink-0">
                <RobotFace size={42} eyeOffset={eyeOffset} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-semibold text-white">PathForge AI Agent</h2>
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    Block 8
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {aiMode === 'gemini' ? 'Gemini AI Connected' : 'PathForge AI Engine'}
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition cursor-pointer"
              title="Minimize Robot Agent"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Decision Gates + Chat Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {pendingDecisions.length > 0 && (
              <div className="space-y-2.5">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Decision Gates ({pendingDecisions.length})
                </span>

                {pendingDecisions.map((dec) => (
                  <div
                    key={dec.id}
                    className="rounded-xl bg-amber-950/25 border border-amber-500/30 p-3 space-y-2"
                  >
                    <h3 className="text-xs font-semibold text-white leading-snug">{dec.title}</h3>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{dec.reason}</p>
                    {dec.impactSummary?.length > 0 && (
                      <ul className="space-y-1 bg-slate-950/50 rounded-lg p-2 border border-slate-800/70">
                        {dec.impactSummary.map((item, idx) => (
                          <li key={idx} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                            <ArrowRight className="w-3 h-3 text-amber-400 shrink-0 mt-0.5" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        onClick={() => onResolveDecision(dec.id, 'approved')}
                        disabled={Boolean(busyAction)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-medium transition cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Approve
                      </button>
                      <button
                        onClick={() => onResolveDecision(dec.id, 'dismissed')}
                        disabled={Boolean(busyAction)}
                        className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-300 text-xs font-medium transition cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Keep Plan
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-3">
              {state.agentMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-xl p-3 text-xs leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-indigo-600/25 border border-indigo-500/30 text-indigo-50 ml-6'
                      : 'bg-slate-800/70 border border-slate-700/60 text-slate-200 mr-2'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      {msg.role === 'user' ? state.profile.name.split(' ')[0] : 'PathForge Robot'}
                    </span>
                    {msg.mode && (
                      <span className="text-[10px] text-slate-500">
                        {msg.mode === 'gemini' ? 'Gemini' : 'PathForge'}
                      </span>
                    )}
                  </div>
                  <p className="whitespace-pre-wrap">{renderFormattedText(msg.content)}</p>
                  {msg.suggestedNextAction && (
                    <div className="mt-2 pt-2 border-t border-slate-700/60 flex items-start gap-1.5 text-[11px] text-indigo-300">
                      <Sparkles className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>
                        <strong>Next move:</strong> {msg.suggestedNextAction}
                      </span>
                    </div>
                  )}
                </div>
              ))}
              {busyAction === 'chat' && (
                <div className="rounded-xl p-3 bg-slate-800/60 border border-slate-700/50 text-xs text-slate-300 flex items-center gap-2 mr-4">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                  Thinking across your study level &amp; roadmap...
                </div>
              )}
              <div ref={endRef} />
            </div>
          </div>

          {/* Quick Prompts & Chat Input */}
          <div className="p-3 border-t border-slate-800/80 space-y-2 bg-slate-950/70">
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  onClick={() => !busyAction && onSendChat(q)}
                  disabled={Boolean(busyAction)}
                  className="text-[10px] px-2 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/70 transition cursor-pointer disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask PathForge Robot..."
                className="flex-1 bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={!input.trim() || Boolean(busyAction)}
                className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition cursor-pointer"
                title="Send"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tiny Animated Floating Robot Launcher Button (Always in Bottom-Right Corner) */}
      <button
        ref={!isOpen ? robotRef : undefined}
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label={isOpen ? 'Close AI Robot Companion' : 'Open AI Robot Companion'}
        className="group relative flex items-center gap-2.5 p-2 rounded-full bg-slate-900/90 hover:bg-slate-800/95 border border-indigo-500/50 shadow-[0_12px_36px_rgba(79,70,229,0.4)] transition transform hover:scale-105 cursor-pointer animate-robot-hover"
      >
        {/* Pulse Ring */}
        <span className="absolute inset-0 rounded-full border border-indigo-400/50 animate-pulse-ring pointer-events-none" />

        {!isOpen ? (
          <>
            <span className="hidden sm:inline-block pl-2 text-xs font-semibold text-indigo-100">
              Ask AI Robot
            </span>
            <RobotFace size={52} eyeOffset={eyeOffset} />
          </>
        ) : (
          <div className="w-11 h-11 rounded-full bg-indigo-600 flex items-center justify-center text-white">
            <X className="w-5 h-5" />
          </div>
        )}

        {pendingDecisions.length > 0 && !isOpen && (
          <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-500 text-slate-950 text-[11px] font-extrabold flex items-center justify-center shadow-md border-2 border-slate-950">
            {pendingDecisions.length}
          </span>
        )}
      </button>
    </div>
  );
}
