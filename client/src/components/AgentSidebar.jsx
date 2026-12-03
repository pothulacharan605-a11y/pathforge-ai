import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  Send,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Sparkles,
  ArrowRight,
  Loader2
} from 'lucide-react';

const QUICK_PROMPTS = [
  'What should I focus on today?',
  'I have mid-sems soon, reduce my weekly hours',
  'Should I switch to Backend & Cloud?'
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

export default function AgentSidebar({
  state,
  aiMode,
  busyAction,
  onSendChat,
  onResolveDecision
}) {
  const [input, setInput] = useState('');
  const endRef = useRef(null);

  const pendingDecisions = state.pendingDecisions.filter((d) => d.status === 'pending');

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.agentMessages.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || busyAction) return;
    const text = input.trim();
    setInput('');
    await onSendChat(text);
  };

  return (
    <aside className="flex flex-col h-full bg-slate-900/90 border-l border-slate-800/80 w-full lg:w-[390px] xl:w-[420px] shrink-0">
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white">Compass Agent</h2>
              <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Block 8
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {aiMode === 'gemini' ? 'Live Gemini 2.5 Flash' : 'Smart Demo AI (Add key in Settings)'}
            </p>
          </div>
        </div>

        {pendingDecisions.length > 0 && (
          <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
            <ShieldCheck className="w-3.5 h-3.5" />
            {pendingDecisions.length} Approval{pendingDecisions.length > 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Scrollable Body: Decision Gates + Conversation */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Human-in-the-loop Decision Gates */}
        {pendingDecisions.length > 0 && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                Decision Gates (You Stay in Control)
              </span>
            </div>

            {pendingDecisions.map((dec) => (
              <div
                key={dec.id}
                className="rounded-xl bg-amber-950/25 border border-amber-500/30 p-3.5 space-y-2.5 shadow-sm"
              >
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-amber-300/80 font-medium">
                    {dec.source}
                  </span>
                  <h3 className="text-xs font-semibold text-white mt-0.5 leading-snug">
                    {dec.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{dec.reason}</p>

                {dec.impactSummary?.length > 0 && (
                  <ul className="space-y-1 bg-slate-950/50 rounded-lg p-2.5 border border-slate-800/70">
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
                    Approve Change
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

        {/* Agent Conversation Stream */}
        <div className="space-y-3">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block">
            Companion Thread
          </span>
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
                  {msg.role === 'user' ? state.profile.name.split(' ')[0] : 'Compass'}
                </span>
                {msg.mode && (
                  <span className="text-[10px] text-slate-500">
                    {msg.mode === 'gemini' ? 'Gemini' : 'Demo'}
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
              Analyzing your roadmap, skill gaps & active builds...
            </div>
          )}
          <div ref={endRef} />
        </div>
      </div>

      {/* Quick Prompts & Input */}
      <div className="p-3 border-t border-slate-800/80 space-y-2.5 bg-slate-900/95">
        <div className="flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              onClick={() => !busyAction && onSendChat(q)}
              disabled={Boolean(busyAction)}
              className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700/70 transition cursor-pointer disabled:opacity-50"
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
            placeholder="Ask Compass to adapt your plan, explain gaps..."
            className="flex-1 bg-slate-950 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || Boolean(busyAction)}
            className="p-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition cursor-pointer"
            title="Send to Compass Agent"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </aside>
  );
}
