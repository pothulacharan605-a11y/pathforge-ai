import React from 'react';
import { BadgeCheck, QrCode, Sparkles } from 'lucide-react';

const OUTFIT_THEMES = {
  class10: {
    badge: 'CLASS 10 • STREAM SEEKER',
    cardAccent: 'from-sky-500 to-indigo-600',
    borderAccent: 'border-sky-400/50',
    glow: 'shadow-sky-500/20',
    jacketColor: '#1e3a8a',
    innerShirt: '#f8fafc',
    collarAccent: '#38bdf8',
    lanyardColor: '#0284c7',
    outfitLabel: 'School Blazer & Tie'
  },
  class12: {
    badge: 'INTERMEDIATE (12TH) • DEGREE EXPLORER',
    cardAccent: 'from-violet-500 to-fuchsia-600',
    borderAccent: 'border-violet-400/50',
    glow: 'shadow-violet-500/20',
    jacketColor: '#4c1d95',
    innerShirt: '#e2e8f0',
    collarAccent: '#c084fc',
    lanyardColor: '#9333ea',
    outfitLabel: 'Campus Varsity Jacket'
  },
  btech: {
    badge: 'B.TECH UNDERGRAD • BUILDER',
    cardAccent: 'from-indigo-500 to-emerald-500',
    borderAccent: 'border-emerald-400/50',
    glow: 'shadow-emerald-500/20',
    jacketColor: '#0f172a',
    innerShirt: '#1e293b',
    collarAccent: '#34d399',
    lanyardColor: '#10b981',
    outfitLabel: 'Engineering Tech Hoodie'
  },
  other: {
    badge: 'CUSTOM PATH • CAREER EXPLORER',
    cardAccent: 'from-amber-500 to-rose-500',
    borderAccent: 'border-amber-400/50',
    glow: 'shadow-amber-500/20',
    jacketColor: '#334155',
    innerShirt: '#f1f5f9',
    collarAccent: '#fbbf24',
    lanyardColor: '#f59e0b',
    outfitLabel: 'Smart Studio Jacket'
  }
};

export default function FacelessStudentAvatar({
  eduLevel = 'btech',
  age = 19,
  studentName = 'Student Explorer',
  customDegree = '',
  matchedCareer = ''
}) {
  const theme = OUTFIT_THEMES[eduLevel] || OUTFIT_THEMES.btech;
  const displayName = studentName.trim() || 'Student Explorer';
  const displayTrack =
    eduLevel === 'other'
      ? customDegree.trim() || 'Any Degree / Custom Stream'
      : eduLevel === 'class10'
        ? 'Choosing 11th–12th Stream'
        : eduLevel === 'class12'
          ? 'Choosing College & Degree'
          : customDegree.trim() || 'B.Tech Engineering';

  return (
    <div className="relative flex flex-col items-center justify-center p-4 sm:p-6 rounded-3xl bg-slate-900/75 border border-slate-800/90 backdrop-blur-xl overflow-hidden">
      {/* Ambient background glow */}
      <div
        className={`absolute -top-20 w-72 h-72 rounded-full bg-gradient-to-br ${theme.cardAccent} opacity-15 blur-3xl pointer-events-none transition-all duration-700`}
      />

      {/* Top status pill */}
      <div className="relative z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/80 border border-slate-700/80 text-[11px] font-medium text-slate-300 mb-3">
        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
        <span>Live Identity • {theme.outfitLabel}</span>
      </div>

      {/* Stylized Faceless Character SVG */}
      <div className="relative z-10 animate-float-slow">
        <svg
          viewBox="0 0 260 280"
          className="w-52 h-56 sm:w-60 sm:h-64 drop-shadow-2xl"
          role="img"
          aria-label="Faceless student avatar wearing stage-specific outfit and ID card"
        >
          <defs>
            <linearGradient id="skinGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fde6d8" />
              <stop offset="100%" stopColor="#e8bea8" />
            </linearGradient>
            <linearGradient id="hairGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
          </defs>

          {/* Subtle halo ring behind head */}
          <circle
            cx="130"
            cy="78"
            r="52"
            fill="none"
            stroke={theme.collarAccent}
            strokeOpacity="0.22"
            strokeWidth="2"
            strokeDasharray="6 6"
          />

          {/* Shoulders & Torso Outfit */}
          <path
            d="M42 270 C42 200, 74 166, 130 166 C186 166, 218 200, 218 270 Z"
            fill={theme.jacketColor}
            className="transition-colors duration-500"
          />

          {/* Inner Shirt / Hoodie V-neck */}
          {eduLevel === 'btech' ? (
            <>
              {/* Hoodie hood fold & drawstrings */}
              <path
                d="M90 170 Q130 198 170 170 Q158 156 130 156 Q102 156 90 170 Z"
                fill={theme.innerShirt}
                stroke={theme.collarAccent}
                strokeWidth="2"
              />
              <line x1="115" y1="184" x2="112" y2="218" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
              <line x1="145" y1="184" x2="148" y2="218" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
            </>
          ) : (
            <>
              {/* Blazer / Varsity V-neck shirt */}
              <path d="M104 168 L130 226 L156 168 Z" fill={theme.innerShirt} />
              {/* Tie for Class 10, Varsity stripes for Class 12, Lapels for Other */}
              {eduLevel === 'class10' && (
                <path d="M126 174 L134 174 L136 214 L130 222 L124 214 Z" fill={theme.collarAccent} />
              )}
              {eduLevel === 'class12' && (
                <>
                  <path d="M96 170 L118 216" stroke={theme.collarAccent} strokeWidth="4" strokeLinecap="round" />
                  <path d="M164 170 L142 216" stroke={theme.collarAccent} strokeWidth="4" strokeLinecap="round" />
                </>
              )}
              {eduLevel === 'other' && (
                <>
                  <path d="M100 170 L118 206 L104 214 Z" fill="#475569" />
                  <path d="M160 170 L142 206 L156 214 Z" fill="#475569" />
                </>
              )}
            </>
          )}

          {/* Neck */}
          <rect x="115" y="132" width="30" height="40" rx="14" fill="url(#skinGrad)" />

          {/* Swinging Lanyard & Mini Chest ID Card */}
          <g className="animate-lanyard">
            <path
              d="M112 162 L127 210 L133 210 L148 162"
              fill="none"
              stroke={theme.lanyardColor}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            <rect x="125" y="207" width="10" height="6" rx="2" fill="#cbd5e1" />
            <rect
              x="105"
              y="213"
              width="50"
              height="60"
              rx="6"
              fill="#0f172a"
              stroke={theme.collarAccent}
              strokeWidth="2"
            />
            <rect x="105" y="213" width="50" height="14" rx="5" fill={theme.lanyardColor} />
            <circle cx="130" cy="241" r="8" fill="#334155" />
            <rect x="114" y="254" width="32" height="4" rx="2" fill="#94a3b8" />
            <rect x="118" y="261" width="24" height="3" rx="1.5" fill={theme.collarAccent} />
          </g>

          {/* Faceless Smooth Head (No eyes, nose, or mouth) */}
          <rect x="92" y="42" width="76" height="96" rx="38" fill="url(#skinGrad)" />

          {/* Clean Modern Hair Silhouette */}
          <path
            d="M90 80 C88 46, 108 28, 132 28 C158 28, 174 46, 170 80 C166 60, 152 54, 130 56 C110 58, 96 64, 90 80 Z"
            fill="url(#hairGrad)"
          />
          {/* Subtle ears */}
          <ellipse cx="91" cy="92" rx="5" ry="9" fill="#e8bea8" />
          <ellipse cx="169" cy="92" rx="5" ry="9" fill="#e8bea8" />
        </svg>
      </div>

      {/* Enlarged Crisp Live Student ID Card */}
      <div
        className={`relative z-10 w-full max-w-xs -mt-2 rounded-2xl bg-slate-950/95 border ${theme.borderAccent} shadow-xl ${theme.glow} overflow-hidden transition-all duration-500`}
      >
        <div className={`px-3.5 py-2 bg-gradient-to-r ${theme.cardAccent} flex items-center justify-between`}>
          <span className="text-[10px] font-bold tracking-wider text-white uppercase">
            {theme.badge}
          </span>
          <BadgeCheck className="w-4 h-4 text-white" />
        </div>
        <div className="p-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white truncate">{displayName}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 shrink-0">
                Age {age}
              </span>
            </div>
            <div className="text-[11px] text-indigo-300 font-medium truncate">{displayTrack}</div>
            <div className="text-[10px] text-slate-400 truncate pt-0.5">
              {matchedCareer ? `Target: ${matchedCareer}` : 'Status: Discovering Best Career'}
            </div>
          </div>
          <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
            <QrCode className="w-6 h-6 text-slate-400" />
          </div>
        </div>
      </div>
    </div>
  );
}
