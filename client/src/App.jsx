import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Compass,
  FileText,
  LayoutDashboard,
  Rocket,
  Settings,
  Target,
  Loader2,
  AlertCircle,
  Sparkles,
  LogOut,
  RefreshCw
} from 'lucide-react';
import { api, getAuthToken, setAuthToken } from './api';
import LoginInterface from './components/LoginInterface';
import OnboardingExperience from './components/OnboardingExperience';
import DiscoverView from './components/DiscoverView';
import OverviewHub from './components/OverviewHub';
import RoadmapView from './components/RoadmapView';
import UpskillView from './components/UpskillView';
import ProjectsView from './components/ProjectsView';
import OpportunitiesView from './components/OpportunitiesView';
import IdentityView from './components/IdentityView';
import FloatingRobotAgent from './components/FloatingRobotAgent';
import ProfileModal from './components/ProfileModal';

const ONBOARDED_KEY = 'pathforge_onboarded';

const TABS = [
  { id: 'discover', label: 'Choose Career', badge: 'Block 1', icon: Sparkles },
  { id: 'overview', label: 'Command Center', badge: 'Block 8', icon: LayoutDashboard },
  { id: 'roadmap', label: 'Career Roadmap', badge: 'Block 2', icon: Compass },
  { id: 'upskill', label: 'Courses & Skills', badge: 'Block 3', icon: Target },
  { id: 'projects', label: 'Build & GitHub', badge: 'Block 4', icon: Rocket },
  { id: 'opportunities', label: 'Internships & Events', badge: 'Blocks 5/7', icon: Briefcase },
  { id: 'identity', label: 'Resume & Interviews', badge: 'Block 6', icon: FileText }
];

export default function App() {
  const [state, setState] = useState(null);
  const [authUser, setAuthUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showOnboarding, setShowOnboarding] = useState(
    () => localStorage.getItem(ONBOARDED_KEY) !== '1'
  );
  const [aiMode, setAiMode] = useState('engine');
  const [loginError, setLoginError] = useState('');
  const [busyAction, setBusyAction] = useState(null);
  const [error, setError] = useState(null);
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        // Capture auth_token returned from Google OAuth 2.0 callback
        const params = new URLSearchParams(window.location.search);
        const oauthToken = params.get('auth_token');
        const authErr = params.get('auth_error');
        if (oauthToken) {
          setAuthToken(oauthToken);
          window.history.replaceState({}, '', window.location.pathname);
        } else if (authErr) {
          setLoginError(
            authErr === 'google_not_configured'
              ? 'Google Sign-In needs GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET set in backend environment variables (server/.env or Vercel).'
              : 'Google Sign-In did not complete. Please try again.'
          );
          window.history.replaceState({}, '', window.location.pathname);
        }

        const health = await api.getHealth();
        setAiMode(health.aiConfigured ? 'gemini' : 'engine');

        const token = getAuthToken();
        if (token) {
          try {
            const session = await api.me();
            setAuthUser(session.user);
            setState(session.state);
          } catch {
            setAuthToken('');
            setAuthUser(null);
          }
        }
      } catch (err) {
        setError(err.message || 'Failed to connect to PathForge AI server');
      } finally {
        setBooting(false);
      }
    }
    init();
  }, []);

  const persistState = async (updater) => {
    const next = typeof updater === 'function' ? updater(state) : updater;
    setState(next);
    try {
      const saved = await api.saveState(next);
      setState(saved);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAuthComplete = ({ token, user, state: initialState }) => {
    setAuthToken(token);
    setAuthUser(user);
    setState(initialState);
    setError(null);
  };

  const handleSignOut = () => {
    setAuthToken('');
    setAuthUser(null);
    setState(null);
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

  const handleEnrollCourse = async (id) => {
    setBusyAction('course');
    try {
      const res = await api.enrollCourse(id);
      setState(res.state);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleAdvanceCourse = async (id) => {
    setBusyAction('course');
    try {
      const res = await api.advanceCourse(id);
      setState(res.state);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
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

  const handleApplyOpportunity = async (id) => {
    setBusyAction('opportunity');
    try {
      const res = await api.applyOpportunity(id);
      setState(res.state);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleBookmarkOpportunity = async (id) => {
    setBusyAction('opportunity');
    try {
      const res = await api.bookmarkOpportunity(id);
      setState(res.state);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleUpdateOpportunityStatus = async (id, status) => {
    setBusyAction('opportunity');
    try {
      const res = await api.updateOpportunityStatus(id, status);
      setState(res.state);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleOptimizeResume = async (targetRoleTitle) => {
    setBusyAction('resume');
    try {
      const res = await api.optimizeResume(targetRoleTitle);
      setState(res.state);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleEvaluateInterview = async (payload) => {
    setBusyAction('interview');
    try {
      const res = await api.evaluateInterview(payload);
      setState(res.state);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(null);
    }
  };

  const handleSendChat = async (message) => {
    setBusyAction('chat');
    setError(null);
    try {
      const res = await api.sendAgentChat(message);
      setState(res.state);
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
  };

  const handleResetWorkspace = async () => {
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
      const res = await api.generatePath({
        stage,
        eduLevel,
        age,
        studentName,
        customDegree,
        answers,
        interestsNote
      });
      setState(res.state);
      return {
        summary: res.summary,
        recommendations: res.recommendations || res.state?.discover?.recommendations
      };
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

  if (booting) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300 gap-2.5">
        <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
        <span className="text-sm">Loading PathForge AI...</span>
      </div>
    );
  }

  if (error && !authUser && !state) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6">
        <div className="max-w-md rounded-2xl bg-slate-900 border border-rose-500/40 p-5 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-rose-400 mx-auto" />
          <h1 className="text-base font-semibold text-white">Server Connection Error</h1>
          <p className="text-xs text-slate-400">{error}</p>
        </div>
      </div>
    );
  }

  if (!authUser || !state) {
    return (
      <LoginInterface
        initialError={loginError}
        onAuthComplete={handleAuthComplete}
      />
    );
  }

  if (showOnboarding) {
    return (
      <OnboardingExperience
        state={state}
        busyAction={busyAction}
        onCompleteOnboarding={handleCompleteOnboarding}
        onEnterDashboard={handleEnterDashboard}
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
          <div className="flex items-center gap-2">
            <span className="font-bold text-sm tracking-tight text-white">PathForge AI</span>
            <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
              Personal Career Companion
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {error && (
            <span className="text-xs text-rose-300 bg-rose-950/50 border border-rose-500/30 px-2.5 py-1 rounded-lg">
              {error}
            </span>
          )}

          <button
            onClick={() => setShowOnboarding(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/35 border border-indigo-500/40 text-xs text-indigo-200 transition cursor-pointer"
            title="Update Student ID & Regenerate Study Path"
          >
            <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Update ID &amp; Path</span>
          </button>

          <button
            onClick={() => setShowProfileModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700/80 text-xs text-slate-200 transition cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">{state.profile.name.split(' ')[0]} • Profile</span>
          </button>

          <button
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-950/60 border border-slate-700/80 hover:border-rose-500/40 text-xs text-slate-300 hover:text-rose-200 transition cursor-pointer"
            title={`Signed in as ${authUser.email} — Sign Out`}
          >
            <span className="w-5 h-5 rounded-full bg-indigo-600 text-[10px] font-bold text-white flex items-center justify-center">
              {authUser.initials || 'PF'}
            </span>
            <span className="hidden sm:inline">Sign Out</span>
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Navigation */}
        <nav className="w-16 sm:w-64 border-r border-slate-800/80 bg-slate-950/80 p-2 sm:p-3 flex flex-col justify-between shrink-0">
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

        {/* Center Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 pb-24">
          <div className="max-w-5xl mx-auto">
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
                onEnrollCourse={handleEnrollCourse}
                onAdvanceCourse={handleAdvanceCourse}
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
            {activeTab === 'opportunities' && (
              <OpportunitiesView
                state={state}
                busyAction={busyAction}
                onApplyOpportunity={handleApplyOpportunity}
                onBookmarkOpportunity={handleBookmarkOpportunity}
                onUpdateStatus={handleUpdateOpportunityStatus}
              />
            )}
            {activeTab === 'identity' && (
              <IdentityView
                state={state}
                busyAction={busyAction}
                onOptimizeResume={handleOptimizeResume}
                onEvaluateInterview={handleEvaluateInterview}
              />
            )}
          </div>
        </main>
      </div>

      {/* Tiny Animated Floating Robot Agent (Bottom-Right Corner with Cursor-Tracking Eyes) */}
      <FloatingRobotAgent
        state={state}
        aiMode={aiMode}
        busyAction={busyAction}
        onSendChat={handleSendChat}
        onResolveDecision={handleResolveDecision}
      />

      {showProfileModal && (
        <ProfileModal
          profile={state.profile}
          onClose={() => setShowProfileModal(false)}
          onSaveProfile={handleSaveProfile}
          onResetWorkspace={handleResetWorkspace}
        />
      )}
    </div>
  );
}
