import React, { useState } from 'react';
import {
  Bookmark,
  Briefcase,
  Calendar,
  CheckCircle2,
  MapPin,
  Search,
  Sparkles,
  Trophy
} from 'lucide-react';

const FILTERS = ['All', 'Internship', 'Hackathon', 'Fellowship', 'Scholarship', 'Applied', 'Saved'];
const STATUS_OPTIONS = [
  { value: 'not_applied', label: 'Not Applied' },
  { value: 'applied', label: 'Applied' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'interviewing', label: 'Interviewing' },
  { value: 'offer', label: 'Offer Received' }
];

export default function OpportunitiesView({
  state,
  busyAction,
  onApplyOpportunity,
  onBookmarkOpportunity,
  onUpdateStatus
}) {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');

  const opportunities = state.opportunities || [];
  const filtered = opportunities.filter((opp) => {
    const matchesSearch =
      !query.trim() ||
      opp.title.toLowerCase().includes(query.toLowerCase()) ||
      opp.company.toLowerCase().includes(query.toLowerCase()) ||
      opp.requiredSkills.some((s) => s.toLowerCase().includes(query.toLowerCase()));

    if (!matchesSearch) return false;
    if (filter === 'All') return true;
    if (filter === 'Applied') return opp.applicationStatus !== 'not_applied';
    if (filter === 'Saved') return opp.bookmarked;
    return opp.type === filter;
  });

  const appliedCount = opportunities.filter((o) => o.applicationStatus !== 'not_applied').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-sky-400">
            Blocks 5 &amp; 7 • Internships, Hackathons &amp; Scholarships
          </span>
          <h1 className="text-xl font-bold text-white mt-0.5">
            AI-Matched Opportunities &amp; Application Tracker
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Apply directly, track your shortlist/interview pipeline, and see exact skill eligibility for every listing.
          </p>
        </div>

        <div className="rounded-xl bg-slate-900 border border-slate-800 px-3.5 py-2 text-xs shrink-0">
          <span className="text-slate-400">Active Applications: </span>
          <strong className="text-emerald-400">{appliedCount}</strong>
        </div>
      </div>

      {/* Search + Category Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition cursor-pointer ${
                filter === f
                  ? 'bg-sky-600 text-white'
                  : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search role, company, skill..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>
      </div>

      {/* Listings */}
      <div className="space-y-3.5">
        {filtered.map((opp) => {
          const isApplied = opp.applicationStatus !== 'not_applied';
          return (
            <div
              key={opp.id}
              className={`rounded-2xl border p-5 space-y-3.5 transition ${
                isApplied
                  ? 'bg-slate-900/95 border-emerald-500/35'
                  : 'bg-slate-900/90 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-300 border border-sky-500/30 uppercase">
                      {opp.type === 'Hackathon' ? <Trophy className="w-3 h-3" /> : <Briefcase className="w-3 h-3" />}
                      {opp.type}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> {opp.matchScore}% Skill Match
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-white">{opp.title}</h2>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                    <span className="text-slate-200 font-medium">{opp.company}</span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> {opp.location}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Deadline: {opp.deadline}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => onBookmarkOpportunity(opp.id)}
                    className={`p-2 rounded-xl border transition cursor-pointer ${
                      opp.bookmarked
                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                    title={opp.bookmarked ? 'Saved' : 'Save listing'}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>

                  {!isApplied ? (
                    <button
                      onClick={() => onApplyOpportunity(opp.id)}
                      disabled={Boolean(busyAction)}
                      className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition cursor-pointer"
                    >
                      One-Click Apply
                    </button>
                  ) : (
                    <select
                      value={opp.applicationStatus}
                      onChange={(e) => onUpdateStatus(opp.id, e.target.value)}
                      className="bg-emerald-950/60 border border-emerald-500/40 rounded-xl px-3 py-2 text-xs font-semibold text-emerald-300 focus:outline-none cursor-pointer"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-slate-900 text-white">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
                  <span className="text-slate-400">Stipend / Prize: </span>
                  <strong className="text-white">{opp.compensation}</strong>
                  <div className="text-[11px] text-slate-400 mt-1">Eligibility: {opp.eligibility}</div>
                </div>
                <div className="rounded-xl bg-slate-950/60 border border-slate-800 p-3">
                  <div className="text-[11px] text-slate-400 mb-1">AI Coach Note</div>
                  <div className="text-slate-200">{opp.notes}</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {opp.requiredSkills.map((sk) => (
                    <span
                      key={sk}
                      className="text-[11px] px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700"
                    >
                      {sk}
                    </span>
                  ))}
                </div>
                {isApplied && (
                  <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Tracked in Pipeline
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div className="rounded-2xl bg-slate-900/70 border border-slate-800 p-8 text-center text-xs text-slate-400">
            No opportunities match your filter right now. Try switching back to &ldquo;All&rdquo;.
          </div>
        )}
      </div>
    </div>
  );
}
