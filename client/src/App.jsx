import React, { useEffect, useState } from 'react';
import {
  Compass,
  LayoutDashboard,
  Rocket,
  Settings,
  Target,
  Bot,
  Loader2,
  AlertCircle,
  Sparkles,
  Play,
  LogOut,
  Database
} from 'lucide-react';
import { api, getSavedGeminiKey } from './api';
import { getBrowserSupabaseClient } from './supabaseClient';
import LoginInterface from './components/LoginInterface';
import OnboardingExperience from './components/OnboardingExperience';
import DiscoverView from './components/DiscoverView';
import OverviewHub from './components/OverviewHub';
import RoadmapView from './components/RoadmapView';
import UpskillView from './components/UpskillView';
import ProjectsView from './components/ProjectsView';
import AgentSidebar from './components/AgentSidebar';
import ProfileModal from './components/ProfileModal';

const ONBOARDED_KEY = 'pathforge_onboarded';
const AUTH_KEY = 'pathforge_google_user';

const TABS = [
  { id: 'discover', label: 'Choose Career', badge: 'Block 1', icon: Sparkles },
  { id: 'overview', label: 'Command Center', badge: 'Block 8', icon: LayoutDashboard },
  { id: 'roadmap', label: 'Career Roadmap', badge: 'Block 2', icon: Compass },
  { id: 'upskill', label: 'Learn & Upskill', badge: 'Block 3', icon: Target },
  { id: 'projects', label: 'Build & Showcase', badge: 'Block 4', icon: Rocket }
];

export default function App() {
  const [state, setState] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [authUser, setAuthUser] = useState(() => {
    try {
      const saved = localStorage.getItem(AUTH_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [showOnboarding, setShowOnboarding] = useState(
    () => localStorage.getItem(ONBOARDED_KEY) !== '1'
  );
  const [onboardingPhase, setOnboardingPhase] = useState('wizard');
  const [aiMode, setAiMode] = useState('demo');
  const [storageMode, setStorageMode] = useState('local');
  const [busyAction, setBusyAction] = useState(null);
  const [error, setError] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [mobileAgentOpen, setMobileAgentOpen] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        // Hydrate Google OAuth session from Supabase if user returned from OAuth redirect
        const supa = getBrowserSupabaseClient();
        if (supa) {
          const { data } = await supa.auth.getSession();
          const supaUser = data?.session?.user;
          if (supaUser?.email) {
            const name = supaUser.user_metadata?.full_name || supaUser.email.split('@')[0];
            const initials = name
              .split(/\s+/)
              .slice(0, 2)
              .map((p) => p[0]?.toUpperCase() || '')
              .join('');
            const googleUser = { name, email: supaUser.email, initials: initials || 'G', provider: 'supabase_google' };
            localStorage.setItem(AUTH_KEY, JSON.stringify(googleUser));
            setAuthUser(googleUser);
          }
        }

        const [health, initialState] = await Promise.all([api.getHealth(), api.getState()]);
        setAiMode(health.hasRequestGeminiKey || health.hasEnvGeminiKey ? 'gemini' : 'demo');
        setStorageMode(initialState?._storageMode || health.storageMode || 'local');
        setState(initialState);
      } catch (err) {
        setError(err.message || 'Failed to connect to PathForge AI backend');
      }
    }
    init();
  }, []);

  const persistState = async (updater) => {
    const next = typeof updater === 'function' ? updater(state) : updater;
    setState(next);
    try {
      await api.saveState(next);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleWeeklyDay = (dayId) => {
    persistState((prev) => ({
      ...prev,
      weeklyPlan: {
        ...prev.weeklyPlan,
        days: prev.weeklyPlan.days.map((d) => (d.id === dayId ? { ...d, done: !d.done } : d))
      }
    }));
  };

  const handleToggleMilestone = (trackId, milestoneId) => {
    persistState((prev) => ({
      ...prev,
      roadmap: {
        ...prev.roadmap,
        tracks: prev.roadmap.tracks.map((t) =>
          t.id === trackId
            ? {
                ...t,
                milestones: t.milestones.map((m) =>
                  m.id === milestoneId ? { ...m, completed: !m.completed } : m
                )
              }
            : t
        )
      }
    }));
  };

  const handleUpdateSkillLevel = (skillId, nextVal) => {
    persistState((prev) => ({
      ...prev,
      skills: prev.skills.map((s) => (s.id === skillId ? { ...s, current: nextVal } : s))
    }));
  };

  const handleToggleResource = (resId) => {
    persistState((prev) => ({
      ...prev,
      resources: prev.resources.map((r) => (r.id === resId ? { ...r, completed: !r.completed } : r))
    }));
  };

  const handleToggleChallenge = (chId) => {
    persistState((prev) => ({
      ...prev,
      challenges: prev.challenges.map((c) => (c.id === chId ? { ...c, completed: !c.completed } : c))
    }));
  };

  const handleToggleProjectTask = (projId, taskId) => {
    persistState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.id === projId
          ? {
              ...p,
              tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t))
            }
          : p
      )
    }));
  };

  const handleSetProjectActive = (projId) => {
    persistState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => ({
        ...p,
        status: p.id === projId ? 'active' : p.status === 'active' ? 'idea' : p.status
      }))
    }));
  };

  const handleToggleGithubItem = (id) => {
    persistState((prev) => ({
      ...prev,
      githubChecklist: prev.githubChecklist.map((g) => (g.id === id ? { ...g, done: !g.done } : g))
    }));
  };

  const handleToggleOpenSourceBookmark = (id) => {
    persistState((prev) => ({
      ...prev,
      openSource: prev.openSource.map((o) => (o.id === id ? { ...o, bookmarked: !o.bookmarked } : o))
    }));
  };

  const handleSendChat = async (message) => {
    setBusyAction('chat');
    setError(null);
    try {
      const res = await api.sendAgentChat(message);
      setState(res.state);
      if (res.mode) setAiMode(res.mode);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleResolveDecision = async (id, decision) => {
    setBusyAction('decision');
    setError(null);
    try {
      const res = await api.resolveDecision(id, decision);
      setState(res.state);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleProposeTrackSwitch = async (trackId) => {
    setBusyAction('track-switch');
    try {
      const res = await api.proposeTrackSwitch(trackId);
      setState(res.state);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleRunAssessment = async (payload) => {
    setBusyAction('assess');
    setError(null);
    try {
      const res = await api.assessCareerDiscovery(payload);
      setState(res.state);
      if (res.mode) setAiMode(res.mode);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleChooseCareer = async (payload) => {
    setBusyAction('choose-career');
    setError(null);
    try {
      const res = await api.chooseCareerPath(payload);
      setState(res.state);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleRegenerateWeeklyPlan = async () => {
    setBusyAction('weekly-plan');
    try {
      const res = await api.regenerateWeeklyPlan();
      setState(res.state);
      if (res.mode) setAiMode(res.mode);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleGenerateChallenge = async (skillName) => {
    setBusyAction('challenge');
    try {
      const res = await api.generateChallenge(skillName);
      setState(res.state);
      if (res.mode) setAiMode(res.mode);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleGenerateProjectPlan = async (ideaPrompt) => {
    setBusyAction('project-plan');
    try {
      const res = await api.generateProjectPlan(ideaPrompt);
      setState(res.state);
      if (res.mode) setAiMode(res.mode);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleSaveProfile = async (form) => {
    await persistState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...form }
    }));
    const health = await api.getHealth();
    setAiMode(getSavedGeminiKey() || health.hasEnvGeminiKey ? 'gemini' : 'demo');
    setStorageMode(health.storageMode || 'local');
  };

  const handleResetDemo = async () => {
    const fresh = await api.resetState();
    setState(fresh);
  };

  const handleCompleteOnboarding = async ({
    eduLevel,
    age,
    stage,
    studentName,
    customDegree,
    answers,
    interestsNote
  }) => {
    setBusyAction('onboarding');
    setError(null);
    try {
      const res = await api.assessCareerDiscovery({
        stage,
        eduLevel,
        age,
        customDegree,
        answers,
        interestsNote
      });
      const topMatch = res.state.discover?.recommendations?.[0];
      const yearLabel =
        eduLevel === 'class10'
          ? 'Class 10 Student'
          : eduLevel === 'class12'
            ? 'Intermediate (12th)'
            : eduLevel === 'btech'
              ? 'B.Tech Undergrad'
              : customDegree || 'Custom Degree Student';

      const updated = {
        ...res.state,
        profile: {
          ...res.state.profile,
          name: studentName || res.state.profile.name,
          age: Number(age) || res.state.profile.age || 19,
          year: yearLabel,
          major: customDegree || res.state.profile.major,
          targetRole: topMatch?.title || res.state.profile.targetRole
        },
        roadmap: {
          ...res.state.roadmap,
          activeTrackId: topMatch?.mappedTrackId || res.state.roadmap.activeTrackId
        }
      };

      await api.saveState(updated);
      setState(updated);
      if (res.mode) setAiMode(res.mode);
      return { summary: res.summary, recommendations: updated.discover.recommendations };
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setBusyAction(null);
    }
  };

  const handleEnterDashboard = () => {
    localStorage.setItem(ONBOARDED_KEY, '1');
    setShowOnboarding(false);
    setActiveTab('overview');
  };

  const handleGoogleLoginSuccess = async (user) => {
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    setAuthUser(user);
    setOnboardingPhase('wizard');
    try {
      const fresh = await api.getState();
      setStorageMode(fresh?._storageMode || 'local');
      const merged = {
        ...fresh,
        profile: {
          ...fresh.profile,
          name: user.name || fresh.profile.name,
          email: user.email || fresh.profile.email
        }
      };
      const saved = await api.saveState(merged);
      setState(saved);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSignOut = async () => {
    const supa = getBrowserSupabaseClient();
    if (supa) {
      await supa.auth.signOut().catch(() => {});
    }
    localStorage.removeItem(AUTH_KEY);
    setAuthUser(null);
  };

  if (!state && !error) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300 gap-2.5">
        <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
        <span className="text-sm">Booting PathForge AI Career Companion...</span>
      </div>
    );
  }

  if (error && !state) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md rounded-2xl bg-slate-900 border border-rose-500/40 p-5 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
          <h1 className="text-base font-semibold text-white">Backend Connection Error</h1>
          <p className="text-xs text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  const pendingCount = state.pendingDecisions.filter((d) => d.status === 'pending').length;

  if (!authUser) {
    return <LoginInterface onLoginSuccess={handleGoogleLoginSuccess} />;
  }

  if (showOnboarding) {
    return (
      <OnboardingExperience
        state={state}
        busyAction={busyAction}
        initialPhase={onboardingPhase}
        onCompleteOnboarding={handleCompleteOnboarding}
        onSkipToDashboard={handleEnterDashboard}
      />
    );
  }

  return (
    <div className="h-screen flex flex-col bg-slate-950 text-slate-100 overflow-hidden">
      {/* Top Bar */}
      <header className="h-14 border-b border-slate-800/90 bg-slate-950/95 px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/20">
            <Compass className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm tracking-tight text-white">PathForge AI</span>
              <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                Personal Career Companion
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {error && (
            <span className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/30 px-2.5 py-1 rounded-lg">
              {error}
            </span>
          )}

          <button
            onClick={() => setMobileAgentOpen((v) => !v)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-xs font-medium cursor-pointer"
          >
            <Bot className="w-4 h-4" />
            Agent {pendingCount > 0 ? `(${pendingCount})` : ''}
          </button>

          <button
            onClick={() => {
              setOnboardingPhase('intro');
              setShowOnboarding(true);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/35 border border-indigo-500/40 text-xs text-indigo-200 transition cursor-pointer"
            title="Replay Intro Animation & Faceless Student ID Card"
          >
            <Play className="w-3.5 h-3.5 fill-current text-indigo-400" />
            <span className="hidden sm:inline">Replay Intro &amp; ID</span>
          </button>

          <button
            onClick={() => setShowProfileModal(true)}
            className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-medium transition cursor-pointer ${
              storageMode === 'supabase'
                ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                : 'bg-slate-900 border-slate-700/80 text-slate-400 hover:text-slate-200'
            }`}
            title="Configure Supabase Cloud Sync"
          >
            <Database className="w-3.5 h-3.5" />
            <span>{storageMode === 'supabase' ? 'Supabase Cloud' : 'Local Sync'}</span>
          </button>

          <button
            onClick={() => setShowProfileModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs text-slate-200 transition cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">{state.profile.name.split(' ')[0]} • Settings</span>
          </button>

          <button
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-950/60 border border-slate-700/80 hover:border-rose-500/40 text-xs text-slate-300 hover:text-rose-200 transition cursor-pointer"
            title={`Signed in as ${authUser.email} — Sign Out`}
          >
            <span className="w-5 h-5 rounded-full bg-indigo-600 text-[10px] font-bold text-white flex items-center justify-center">
              {authUser.initials || 'G'}
            </span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main 3-Pane PathForge Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Navigation */}
        <nav className="w-16 sm:w-60 border-r border-slate-800/80 bg-slate-950/80 p-2 sm:p-3 flex flex-col justify-between shrink-0">
          <div className="space-y-1.5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition cursor-pointer ${
                    active
                      ? 'bg-indigo-600/20 text-white border border-indigo-500/40'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900 border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-indigo-400' : ''}`} />
                    <span className="hidden sm:inline text-xs font-medium whitespace-nowrap">{tab.label}</span>
                  </div>
                  <span className="hidden md:inline text-[10px] px-1.5 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800 whitespace-nowrap shrink-0">
                    {tab.badge}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="hidden sm:block rounded-xl bg-slate-900/70 border border-slate-800 p-3 space-y-1">
            <div className="text-[11px] font-semibold text-slate-300">{state.profile.year}</div>
            <div className="text-[11px] text-slate-400 truncate">{state.profile.targetRole}</div>
            <div className="text-[10px] text-indigo-300 pt-1">
              {state.profile.weeklyHours} hrs/week budget
            </div>
          </div>
        </nav>

        {/* Center Workspace */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-4xl mx-auto">
            {activeTab === 'discover' && (
              <DiscoverView
                state={state}
                busyAction={busyAction}
                onRunAssessment={handleRunAssessment}
                onChooseCareer={handleChooseCareer}
                onNavigateTab={setActiveTab}
              />
            )}
            {activeTab === 'overview' && (
              <OverviewHub
                state={state}
                busyAction={busyAction}
                onToggleWeeklyDay={handleToggleWeeklyDay}
                onRegenerateWeeklyPlan={handleRegenerateWeeklyPlan}
                onNavigateTab={setActiveTab}
              />
            )}
            {activeTab === 'roadmap' && (
              <RoadmapView
                state={state}
                busyAction={busyAction}
                onToggleMilestone={handleToggleMilestone}
                onProposeTrackSwitch={handleProposeTrackSwitch}
              />
            )}
            {activeTab === 'upskill' && (
              <UpskillView
                state={state}
                busyAction={busyAction}
                onUpdateSkillLevel={handleUpdateSkillLevel}
                onToggleResource={handleToggleResource}
                onToggleChallenge={handleToggleChallenge}
                onGenerateChallenge={handleGenerateChallenge}
              />
            )}
            {activeTab === 'projects' && (
              <ProjectsView
                state={state}
                busyAction={busyAction}
                onToggleProjectTask={handleToggleProjectTask}
                onSetProjectActive={handleSetProjectActive}
                onGenerateProjectPlan={handleGenerateProjectPlan}
                onToggleGithubItem={handleToggleGithubItem}
                onToggleOpenSourceBookmark={handleToggleOpenSourceBookmark}
              />
            )}
          </div>
        </main>

        {/* Right Block 8 AI Career Agent Rail (Desktop always visible, Mobile overlay) */}
        <div
          className={`${
            mobileAgentOpen ? 'fixed inset-0 top-14 z-40 flex' : 'hidden lg:flex'
          }`}
        >
          <AgentSidebar
            state={state}
            aiMode={aiMode}
            busyAction={busyAction}
            onSendChat={handleSendChat}
            onResolveDecision={handleResolveDecision}
          />
        </div>
      </div>

      {showProfileModal && (
        <ProfileModal
          profile={state.profile}
          storageMode={storageMode}
          onClose={() => setShowProfileModal(false)}
          onSaveProfile={handleSaveProfile}
          onResetDemo={handleResetDemo}
        />
      )}
    </div>
  );
}
