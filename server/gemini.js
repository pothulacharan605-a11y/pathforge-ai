const GEMINI_MODEL = 'gemini-2.5-flash';

export function resolveApiKey() {
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10) {
    return process.env.GEMINI_API_KEY.trim();
  }
  return null;
}

async function callGemini({ apiKey, systemInstruction, prompt, jsonMode = false }) {
  if (!apiKey) return null;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const body = {
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.5,
      ...(jsonMode ? { responseMimeType: 'application/json' } : {})
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Gemini API error (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Empty response from Gemini API');

  if (jsonMode) {
    const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
    return JSON.parse(cleaned);
  }
  return text;
}

function summarizeStudentContext(state) {
  const activeTrack = state.roadmap.tracks.find((t) => t.id === state.roadmap.activeTrackId) || state.roadmap.tracks[0];
  const topGaps = [...state.skills]
    .map((s) => ({ name: s.name, gap: s.target - s.current, current: s.current, target: s.target, priority: s.priority }))
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 4);
  const activeProjects = state.projects.filter((p) => p.status === 'active').map((p) => ({
    title: p.title,
    remainingTasks: p.tasks.filter((t) => !t.done).map((t) => t.title)
  }));
  const completedMilestones = activeTrack ? activeTrack.milestones.filter((m) => m.completed).length : 0;
  const totalMilestones = activeTrack ? activeTrack.milestones.length : 0;
  const topOpportunities = (state.opportunities || []).slice(0, 3).map((o) => ({
    title: o.title,
    type: o.type,
    company: o.company,
    matchScore: o.matchScore,
    deadline: o.deadline,
    status: o.applicationStatus
  }));
  const enrolledCourses = (state.resources || []).filter((r) => r.enrolled).map((r) => ({
    title: r.title,
    progressPct: r.progressPct || 0
  }));

  return {
    profile: state.profile,
    eduLevel: state.discover?.eduLevel || 'btech',
    topRecommendation: state.discover?.recommendations?.[0] || null,
    activeTrack: activeTrack ? { id: activeTrack.id, title: activeTrack.title, completedMilestones, totalMilestones, nextMilestone: activeTrack.milestones.find((m) => !m.completed)?.title } : null,
    topGaps,
    activeProjects,
    enrolledCourses,
    topOpportunities,
    resumeAtsScore: state.resume?.atsScore || null,
    weeklyDone: state.weeklyPlan.days.filter((d) => d.done).length,
    weeklyTotal: state.weeklyPlan.days.length,
    nextWeeklyTask: state.weeklyPlan.days.find((d) => !d.done) || null,
    pendingDecisionsCount: state.pendingDecisions.filter((d) => d.status === 'pending').length
  };
}

export async function generateAgentChatReply({ apiKey, state, userMessage }) {
  const ctx = summarizeStudentContext(state);
  const recentHistory = (state.agentMessages || [])
    .slice(-6)
    .map((m) => `${m.role === 'user' ? 'Student' : 'PathForge AI'}: ${m.content}`)
    .join('\n');

  const systemInstruction = `You are PathForge AI, an expert personal AI career companion guiding students across Class 10, Intermediate (12th), B.Tech, and other college degrees.
Answer EVERY question the student asks directly, accurately, and thoroughly using their live Career OS context (stage, age, target role, roadmap milestones, skill gaps, courses, projects, internships/hackathons, resume, and weekly plan) plus real-world career & educational knowledge.
Always respond in JSON matching this exact schema:
{
  "reply": "Direct, clear, accurate answer specifically addressing the student's question (up to 180 words). Use bullet points or bold key terms when helpful.",
  "suggestedNextAction": "One crisp concrete action they can take next inside PathForge AI (max 22 words).",
  "proposal": null | {
    "title": "Short question asking student approval for a plan change",
    "reason": "Why this matters based on their current progress/constraints",
    "impactSummary": ["Bullet 1", "Bullet 2"],
    "actionType": "adjust_hours" | "switch_track" | "add_project_task" | "focus_skill",
    "payload": {}
  }
}
Only include a non-null "proposal" when the user asks to change career track, adjust weekly hours, or shift major priorities—so the student stays in control before changes take effect.`;

  const prompt = `Student live state:
${JSON.stringify(ctx, null, 2)}

Recent conversation:
${recentHistory}

Student's question: "${userMessage}"`;

  if (apiKey) {
    try {
      const parsed = await callGemini({ apiKey, systemInstruction, prompt, jsonMode: true });
      return { mode: 'gemini', ...parsed };
    } catch (err) {
      console.warn('Falling back to structured career engine for chat:', err.message);
    }
  }

  // Comprehensive topic-aware career intelligence engine
  const lower = userMessage.toLowerCase();
  const topGap = ctx.topGaps[0]?.name || 'Core Foundations';
  const secondGap = ctx.topGaps[1]?.name || 'Applied Problem Solving';
  const activeProj = ctx.activeProjects[0]?.title || 'your active project';
  const nextProjTask = ctx.activeProjects[0]?.remainingTasks?.[0] || 'build the next core feature';
  const topOpp = ctx.topOpportunities[0];
  const stage = ctx.eduLevel;

  // 1. Workload / exam buffer proposal
  if (lower.includes('hour') || lower.includes('exam') || lower.includes('busy') || lower.includes('burnout') || lower.includes('less time')) {
    const newHours = Math.max(5, Math.min(20, (state.profile.weeklyHours || 12) - 4));
    return {
      mode: 'engine',
      reply: `Protecting your exam grades comes first. I can adjust your weekly plan from **${state.profile.weeklyHours} hrs** to **${newHours} hrs/week**, keeping focus strictly on **${topGap}** and one small task inside **${activeProj}**. Approve the Decision Gate below if you want me to apply this schedule change.`,
      suggestedNextAction: `Approve the ${newHours} hrs/week schedule adjustment in Decision Gates.`,
      proposal: {
        title: `Adjust weekly commitment from ${state.profile.weeklyHours} hrs to ${newHours} hrs?`,
        reason: 'Matches your exam/schedule constraints while keeping your weekly streak alive.',
        impactSummary: [
          `Sets weekly study & build budget to ${newHours} hrs`,
          `Keeps ${topGap} as your single priority skill`,
          'Lightens weekend build blocks during exams'
        ],
        actionType: 'adjust_hours',
        payload: { weeklyHours: newHours }
      }
    };
  }

  // 2. Track switch proposal
  if ((lower.includes('switch') || lower.includes('pivot') || lower.includes('change track')) && (lower.includes('backend') || lower.includes('cloud') || lower.includes('ml') || lower.includes('data') || lower.includes('track'))) {
    const targetTrack = lower.includes('ml') || lower.includes('data')
      ? state.roadmap.tracks.find((t) => t.id === 'applied-ml')
      : state.roadmap.tracks.find((t) => t.id === 'backend-cloud');
    if (targetTrack && targetTrack.id !== state.roadmap.activeTrackId) {
      return {
        mode: 'engine',
        reply: `Switching toward **${targetTrack.title}** (${targetTrack.fitScore}% fit) is a smooth transition—your existing fundamentals carry over. I've created a **Decision Gate** so you can inspect the impact before updating your active roadmap.`,
        suggestedNextAction: `Review and approve switching to "${targetTrack.title}".`,
        proposal: {
          title: `Switch active career roadmap to "${targetTrack.title}"?`,
          reason: `Tailored to your request to pivot toward ${targetTrack.title}.`,
          impactSummary: [
            `Updates active roadmap to ${targetTrack.title}`,
            'Re-aligns short, mid, and long-term milestones',
            `Updates target role to ${targetTrack.title} Intern`
          ],
          actionType: 'switch_track',
          payload: { trackId: targetTrack.id }
        }
      };
    }
  }

  // 3. Class 10 / After 10th Stream Questions
  if (lower.includes('10th') || lower.includes('class 10') || lower.includes('stream') || lower.includes('pcm') || lower.includes('pcb') || lower.includes('commerce') || lower.includes('arts')) {
    return {
      mode: 'engine',
      reply: `After **Class 10**, pick your stream based on the doors you want open in Class 12:\n• **Science (PCM + CS)**: Best for Software, AI/ML, Engineering, Data Science & Quant roles.\n• **Science (PCB + Biotech/Math)**: Best for Medicine, Biotech & Computational Healthcare.\n• **Commerce + Applied Math**: Opens FinTech, Economics, CA/CFA & Business Analytics.\n• **Arts / Humanities + Design**: Great for UI/UX Design, Psychology, Law & Tech Policy.\nWith your target (**${state.profile.targetRole}**), keeping **Mathematics** unlocked is the highest-leverage move.`,
      suggestedNextAction: 'Open Block 1 (Choose Career) -> After Class 10 explorer to compare subjects.'
    };
  }

  // 4. Intermediate / 12th / Degree Selection Questions
  if (lower.includes('12th') || lower.includes('intermediate') || lower.includes('mpc') || lower.includes('bipc') || lower.includes('degree') || lower.includes('btech') || lower.includes('bca') || lower.includes('bsc') || lower.includes('bdes') || lower.includes('bba')) {
    return {
      mode: 'engine',
      reply: `Choosing a **college degree** depends on how you prefer to build:\n• **B.Tech / B.E. (CSE, AI & ML, IT)**: Highest internship volume if paired with real GitHub projects.\n• **B.S. / B.Sc / BCA**: Strong path into AI/Data/Software when backed by **${topGap}** and deployed builds.\n• **B.Des / BBA Analytics**: Ideal for Product Design (UX) or FinTech/Product Analyst careers.\nRemember: recruiters hire for **skills + deployed proof**, not just degree titles.`,
      suggestedNextAction: `Check Block 2 (Career Roadmap) for your ${state.profile.year} milestones.`
    };
  }

  // 5. Internships, Hackathons, Scholarships & Getting Selected
  if (lower.includes('intern') || lower.includes('hackathon') || lower.includes('job') || lower.includes('apply') || lower.includes('scholarship') || lower.includes('fellowship') || lower.includes('placement') || lower.includes('selected')) {
    return {
      mode: 'engine',
      reply: `To get shortlisted for **${state.profile.targetRole}** opportunities, focus on 3 signals: (1) closing **${topGap}** (${ctx.topGaps[0]?.current || 40}% -> ${ctx.topGaps[0]?.target || 80}%), (2) shipping **${activeProj}** with a live link, and (3) applying early before deadlines. Right now your top matched listing is **${topOpp?.title || 'Full-Stack & AI Intern'}** at **${topOpp?.company || 'Kinetix Labs'}** (${topOpp?.matchScore || 88}% skill match, deadline ${topOpp?.deadline || 'upcoming'}).`,
      suggestedNextAction: 'Open Internships & Events (Blocks 5/7) and click One-Click Apply on your top match.'
    };
  }

  // 6. Resume, ATS & Interview Preparation
  if (lower.includes('resume') || lower.includes('cv') || lower.includes('ats') || lower.includes('interview') || lower.includes('mock') || lower.includes('portfolio') || lower.includes('github') || lower.includes('open source')) {
    return {
      mode: 'engine',
      reply: `Your current Resume ATS Readiness is **${ctx.resumeAtsScore || 78}/100**. To push past 88+: (1) put **${activeProj}** at the top with a quantified impact bullet, (2) list verified skills (**${ctx.topGaps.map((g) => g.name).slice(0, 3).join(', ')}**), and (3) practice STAR-method answers explaining trade-offs and edge cases in your architecture.`,
      suggestedNextAction: 'Open Resume & Interviews (Block 6) to tailor your CV and test a Mock Interview answer.'
    };
  }

  // 7. Learning, Courses, Skills, Coding & Projects
  if (lower.includes('learn') || lower.includes('course') || lower.includes('skill') || lower.includes('project') || lower.includes('build') || lower.includes('code') || lower.includes('dsa') || lower.includes('sql') || lower.includes('python') || lower.includes('react') || lower.includes('ai')) {
    return {
      mode: 'engine',
      reply: `For your **${state.profile.year}** goal (**${state.profile.targetRole}**), prioritize closing **${topGap}** and **${secondGap}** first rather than starting random new tutorials. Pair one course lesson or practical coding challenge with the next sprint task inside **${activeProj}**: *"${nextProjTask}"*.`,
      suggestedNextAction: `Go to Courses & Skills (Block 3) or Build & GitHub (Block 4) to check off "${nextProjTask}".`
    };
  }

  // 8. Default / Today / Roadmap / General Question
  return {
    mode: 'engine',
    reply: `For **${state.profile.name}** (**${state.profile.year}**, targeting **${state.profile.targetRole}**): you've completed **${ctx.weeklyDone}/${ctx.weeklyTotal}** weekly blocks and **${ctx.activeTrack?.completedMilestones || 0}/${ctx.activeTrack?.totalMilestones || 0}** roadmap milestones. Your highest-impact move right now is **${ctx.nextWeeklyTask?.task || nextProjTask}** to close your **${topGap}** gap.`,
    suggestedNextAction: `Start today's focus: "${ctx.nextWeeklyTask?.task || nextProjTask}".`,
    proposal: null
  };
}

export async function generateWeeklyPlan({ apiKey, state }) {
  const ctx = summarizeStudentContext(state);
  const systemInstruction = `You are Compass, a personal AI career agent creating a realistic 7-day career action plan for a college undergrad.
Return strict JSON:
{
  "weekLabel": "string",
  "focusTheme": "string",
  "days": [
    { "day": "Mon", "block": "Learn (Block 3)" | "Build (Block 4)" | "Roadmap (Block 2)" | "Agent Review (Block 8)", "task": "concrete specific task", "skill": "skill name", "minutes": number }
  ]
}
Make sure the total minutes across the 7 days stays within +/- 10% of (${state.profile.weeklyHours} * 60) minutes, and references the student's top skill gaps and active project.`;

  const prompt = `Student context: ${JSON.stringify(ctx)}`;

  if (apiKey) {
    try {
      const plan = await callGemini({ apiKey, systemInstruction, prompt, jsonMode: true });
      if (Array.isArray(plan?.days) && plan.days.length >= 5) {
        return {
          mode: 'gemini',
          plan: {
            weekLabel: plan.weekLabel || `Next 7 Days (${state.profile.weeklyHours} hrs budget)`,
            focusTheme: plan.focusTheme || `Close ${ctx.topGaps[0]?.name || 'Core'} Gap & Advance Active Build`,
            days: plan.days.map((d, idx) => ({
              id: `d-gen-${Date.now()}-${idx}`,
              day: d.day,
              block: d.block,
              task: d.task,
              skill: d.skill,
              minutes: Number(d.minutes) || 60,
              done: false
            }))
          }
        };
      }
    } catch (err) {
      console.warn('Falling back to Demo AI for weekly plan:', err.message);
    }
  }

  const totalMins = (state.profile.weeklyHours || 12) * 60;
  const perDay = Math.round(totalMins / 7);
  const g1 = ctx.topGaps[0]?.name || 'PostgreSQL & SQL';
  const g2 = ctx.topGaps[1]?.name || 'RAG & Vector Search';
  const projName = ctx.activeProjects[0]?.title || 'Flagship Portfolio Project';
  const nextTask = ctx.activeProjects[0]?.remainingTasks?.[0] || 'Implement core feature & write tests';

  return {
    mode: 'demo',
    plan: {
      weekLabel: `Adaptive Week (${state.profile.weeklyHours} hrs budget)`,
      focusTheme: `Close ${g1} Gap + Ship "${nextTask}"`,
      days: [
        { id: `d-${Date.now()}-1`, day: 'Mon', block: 'Learn (Block 3)', task: `Focused practice on ${g1} fundamentals & edge cases`, skill: g1, minutes: perDay, done: false },
        { id: `d-${Date.now()}-2`, day: 'Tue', block: 'Build (Block 4)', task: `${projName}: ${nextTask}`, skill: g2, minutes: Math.round(perDay * 1.15), done: false },
        { id: `d-${Date.now()}-3`, day: 'Wed', block: 'Learn (Block 3)', task: `Complete 1 practical coding challenge for ${g1}`, skill: g1, minutes: perDay, done: false },
        { id: `d-${Date.now()}-4`, day: 'Thu', block: 'Build (Block 4)', task: `Add clean error handling, tests & API docs to ${projName}`, skill: 'Node.js & REST APIs', minutes: Math.round(perDay * 1.1), done: false },
        { id: `d-${Date.now()}-5`, day: 'Fri', block: 'Roadmap (Block 2)', task: `Advance active ${ctx.activeTrack?.title || 'Roadmap'} milestone + take notes`, skill: g2, minutes: Math.round(perDay * 0.9), done: false },
        { id: `d-${Date.now()}-6`, day: 'Sat', block: 'Build (Block 4)', task: 'Triage 1 open-source good-first-issue & update GitHub README', skill: 'Git, Testing & Open Source', minutes: Math.round(perDay * 1.1), done: false },
        { id: `d-${Date.now()}-7`, day: 'Sun', block: 'Agent Review (Block 8)', task: 'Review streak, check off finished skills & re-balance next week', skill: 'Career Reflection', minutes: Math.max(30, Math.round(perDay * 0.75)), done: false }
      ]
    }
  };
}

export async function generateSkillChallenge({ apiKey, state, skillName }) {
  const systemInstruction = `You are Compass, generating a practical, industry-relevant coding assignment for a 2nd/3rd year undergrad targeting ${state.profile.targetRole}.
Return strict JSON:
{
  "title": "Concise challenge title",
  "skillName": "${skillName}",
  "difficulty": "Foundational" | "Intermediate" | "Stretch",
  "estimatedMins": 45,
  "prompt": "Clear 2-3 sentence problem statement with concrete inputs/outputs.",
  "hints": ["Hint 1", "Hint 2"],
  "acceptanceCriteria": ["Criterion 1", "Criterion 2", "Criterion 3"]
}`;

  const prompt = `Student target role: ${state.profile.targetRole}. Skill to practice: ${skillName}. Learning style: ${state.profile.learningStyle}.`;

  if (apiKey) {
    try {
      const ch = await callGemini({ apiKey, systemInstruction, prompt, jsonMode: true });
      return {
        mode: 'gemini',
        challenge: { id: `ch-${Date.now()}`, ...ch, completed: false }
      };
    } catch (err) {
      console.warn('Falling back to Demo AI for challenge:', err.message);
    }
  }

  return {
    mode: 'demo',
    challenge: {
      id: `ch-${Date.now()}`,
      title: `Production Mini-Lab: ${skillName} Reliability Check`,
      skillName,
      difficulty: 'Intermediate',
      estimatedMins: 40,
      prompt: `Build a small, testable module using ${skillName} tailored to ${state.profile.targetRole}. Include input validation, a realistic failure-case test, and a 5-line README note explaining your design trade-off.`,
      hints: [
        `Start with the smallest working happy-path before handling edge cases.`,
        `Write 2 assertions covering invalid input and empty state.`
      ],
      acceptanceCriteria: [
        'Clean modular function/endpoint with clear types or validation',
        'Handles at least 2 realistic error/edge cases gracefully',
        'Includes reproducible run command or unit test'
      ],
      completed: false
    }
  };
}

export async function generateProjectBlueprint({ apiKey, state, ideaPrompt }) {
  const systemInstruction = `You are Compass, an AI project mentor helping an undergrad build a standout portfolio project (Block 4) that closes their skill gaps.
Return strict JSON:
{
  "title": "Catchy, concrete project name + short subtitle",
  "tagline": "1-sentence pitch",
  "difficulty": "Goldilocks Match" | "Stretch Build",
  "skillsGained": ["Skill 1", "Skill 2", "Skill 3"],
  "whyThisProject": "Why recruiters & engineering managers care about this vs tutorial clones",
  "architectureSummary": "Frontend -> Backend -> Data/AI flow",
  "resumeBullet": "Quantifiable resume bullet template",
  "tasks": [
    { "title": "Sprint 1 task..." },
    { "title": "Sprint 2 task..." },
    { "title": "Sprint 3 task..." },
    { "title": "Sprint 4 task..." }
  ]
}`;

  const prompt = `Student profile: ${JSON.stringify(summarizeStudentContext(state))}
Project direction or interest: "${ideaPrompt || 'A practical campus or developer productivity tool'}"`;

  if (apiKey) {
    try {
      const proj = await callGemini({ apiKey, systemInstruction, prompt, jsonMode: true });
      return {
        mode: 'gemini',
        project: {
          id: `proj-${Date.now()}`,
          status: 'idea',
          ...proj,
          tasks: (proj.tasks || []).map((t, i) => ({
            id: `pt-${Date.now()}-${i}`,
            title: t.title || String(t),
            done: false
          }))
        }
      };
    } catch (err) {
      console.warn('Falling back to Demo AI for project blueprint:', err.message);
    }
  }

  const topic = ideaPrompt?.trim() || 'Smart Lab & Hackathon Team Matcher';
  return {
    mode: 'demo',
    project: {
      id: `proj-${Date.now()}`,
      title: `${topic} — AI-Powered MVP`,
      tagline: `A focused, deployed tool built around "${topic}" designed to showcase real backend + AI engineering.`,
      difficulty: 'Goldilocks Match (90% Fit)',
      status: 'idea',
      skillsGained: ['TypeScript & React', 'PostgreSQL & SQL', 'Gemini API & Structured Prompting'],
      whyThisProject: 'Solves an authentic student workflow with real persistence, validation, and deployed observability—far stronger than a static UI clone.',
      architectureSummary: 'React + Tailwind UI -> Express REST API with schema validation -> PostgreSQL storage + Gemini structured recommendation engine.',
      resumeBullet: `Designed and deployed "${topic}", an end-to-end web platform combining PostgreSQL persistence and structured Gemini AI workflows to automate student matching and progress tracking.`,
      tasks: [
        { id: `pt-${Date.now()}-1`, title: 'Define core data model & PostgreSQL tables with seed fixtures', done: false },
        { id: `pt-${Date.now()}-2`, title: 'Build validated Express endpoints + unit tests for core workflow', done: false },
        { id: `pt-${Date.now()}-3`, title: 'Wire Gemini structured JSON recommendation endpoint with fallback', done: false },
        { id: `pt-${Date.now()}-4`, title: 'Ship responsive React UI, architecture README & live deployment', done: false }
      ]
    }
  };
}

export async function generateCareerDiscovery({
  apiKey,
  stage,
  eduLevel = 'btech',
  age = 19,
  customDegree = '',
  answers,
  interestsNote
}) {
  const stageLabel =
    eduLevel === 'class10' || stage === 'class10'
      ? `Class 10 Student (Age ${age}, Choosing 11th–12th Stream & Foundation)`
      : eduLevel === 'class12' || stage === 'class12'
        ? `Intermediate / Class 12 Student (Age ${age}, Choosing College Degree & Branch)`
        : eduLevel === 'other'
          ? `College / Custom Track Student (${customDegree || 'Non-B.Tech Degree'}, Age ${age})`
          : `B.Tech Engineering Student (${customDegree || 'Undergrad'}, Age ${age})`;

  const systemInstruction = `You are Compass, an expert Indian & global AI career counselor helping a student choose their career path.
Student stage & age: ${stageLabel}.
Available internal roadmap track IDs you can map each recommendation to: "ai-fullstack", "backend-cloud", "applied-ml".
Return strict JSON:
{
  "summary": "2-sentence encouraging personalized synthesis tailored specifically to their age (${age}), grade, and assessment choices.",
  "recommendations": [
    {
      "id": "rec-1",
      "title": "Specific Career / Stream Path Title",
      "matchScore": 94,
      "stagePath": "Exact recommended stream after Class 10, degree after 12th, or college specialization",
      "whyFit": "Concrete 1-2 sentence explanation tied to their age, grade & answers",
      "starterSkills": ["Skill 1", "Skill 2", "Skill 3"],
      "outlook": "Short 2026-2030 career demand note",
      "mappedTrackId": "ai-fullstack" | "backend-cloud" | "applied-ml"
    }
  ]
}
Provide exactly 3 ranked recommendations sorted by matchScore descending.`;

  const prompt = `Student profile: ${stageLabel}
Assessment answers: ${JSON.stringify(answers)}
Student curiosity/confusion note: "${interestsNote || 'Not specified'}"`;

  if (apiKey) {
    try {
      const parsed = await callGemini({ apiKey, systemInstruction, prompt, jsonMode: true });
      if (Array.isArray(parsed?.recommendations) && parsed.recommendations.length > 0) {
        return {
          mode: 'gemini',
          summary: parsed.summary,
          recommendations: parsed.recommendations.map((r, i) => ({
            id: r.id || `rec-${Date.now()}-${i}`,
            title: r.title,
            matchScore: Number(r.matchScore) || 88 - i * 5,
            stagePath: r.stagePath,
            whyFit: r.whyFit,
            starterSkills: Array.isArray(r.starterSkills) ? r.starterSkills : [],
            outlook: r.outlook || 'Strong Growth (2026–2030)',
            mappedTrackId: ['ai-fullstack', 'backend-cloud', 'applied-ml'].includes(r.mappedTrackId)
              ? r.mappedTrackId
              : 'ai-fullstack'
          }))
        };
      }
    } catch (err) {
      console.warn('Falling back to Demo AI for career discovery:', err.message);
    }
  }

  // Context-aware deterministic recommendation engine matching age & grade-specific answers
  const answerBlob = `${Object.values(answers || {}).join(' ')} ${interestsNote || ''} ${customDegree || ''}`.toLowerCase();

  const stageMap = {
    class10: {
      ai: 'Choose Science (PCM + Computer Science) -> Target B.Tech CSE / AI & DS',
      backend: 'Choose Science (PCM + CS) -> Target B.Tech CSE / Cloud & Systems',
      ml: 'Choose Science (PCM or PCB + Math) -> Target BS/B.Tech Data Science or Bio-AI',
      design: 'Choose Arts/Science + Design Portfolio -> Target B.Des Interaction/UX',
      fintech: 'Choose Commerce + Applied Math -> Target BBA FinTech / Economics & Analytics'
    },
    class12: {
      ai: 'B.Tech CSE / AI & ML (or B.Sc CS + strong AI project portfolio)',
      backend: 'B.Tech CSE / ECE / IT with Cloud & Distributed Systems electives',
      ml: 'B.S. / Integrated M.Sc in Data Science, Math & Computing (or Computational Bio)',
      design: 'B.Des in Product/UX Design + Frontend Prototyping minors',
      fintech: 'BBA Analytics / FinTech or B.Tech + Financial Engineering minor'
    },
    undergrad: {
      ai: 'Focus Semesters on TypeScript/React, PostgreSQL, and Gemini RAG Systems',
      backend: 'Focus on Node.js/Go APIs, PostgreSQL Indexing, Docker & Cloud Reliability',
      ml: 'Focus on Python, FastAPI, SQL, Applied ML Modeling & Evaluation Pipelines',
      design: 'Focus on React, Tailwind, Figma Prototyping & Human-AI Interaction UX',
      fintech: 'Focus on SQL, Python Analytics, Financial APIs & Product Metrics'
    }
  };

  const paths = stageMap[stage] || stageMap.undergrad;
  const recs = [];

  if (
    answerBlob.includes('bio') ||
    answerBlob.includes('bipc') ||
    answerBlob.includes('data') ||
    answerBlob.includes('ml') ||
    answerBlob.includes('research') ||
    answerBlob.includes('analytics')
  ) {
    const isBio = answerBlob.includes('bio') || answerBlob.includes('bipc');
    recs.push({
      id: 'rec-ml',
      title: isBio ? 'Computational Biology & Health AI Analyst' : 'Applied ML & Data Engineer',
      matchScore: 95,
      stagePath: paths.ml,
      whyFit: `Tailored for age ${age} (${eduLevel.toUpperCase()}): matches your analytical/data signals and preference for deep problem-solving.`,
      starterSkills: isBio
        ? ['Python & Pandas', 'Biostatistics & SQL', 'FastAPI & Health ML']
        : ['Python & FastAPI', 'PostgreSQL & SQL', 'Model Evaluation & RAG'],
      outlook: 'High Growth in AI Labs, Healthcare & FinTech',
      mappedTrackId: 'applied-ml'
    });
  }

  if (
    answerBlob.includes('design') ||
    answerBlob.includes('ux') ||
    answerBlob.includes('figma') ||
    answerBlob.includes('arts') ||
    answerBlob.includes('media') ||
    answerBlob.includes('bdes')
  ) {
    recs.push({
      id: 'rec-ux',
      title: 'AI Product & Design Engineer',
      matchScore: 93,
      stagePath: paths.design,
      whyFit: `Designed for your creative & human-centered preferences at age ${age}, blending visual prototyping with modern AI interfaces.`,
      starterSkills: ['Figma & UX Flows', 'React & Tailwind', 'Streaming AI Interfaces'],
      outlook: 'Surging Demand at Product Startups',
      mappedTrackId: 'ai-fullstack'
    });
  }

  if (
    answerBlob.includes('commerce') ||
    answerBlob.includes('fintech') ||
    answerBlob.includes('bba') ||
    answerBlob.includes('mec') ||
    answerBlob.includes('money') ||
    answerBlob.includes('strategy')
  ) {
    recs.push({
      id: 'rec-ft',
      title: 'Product Analytics & FinTech Technologist',
      matchScore: 92,
      stagePath: paths.fintech,
      whyFit: `Ideal bridge for age ${age} connecting business/finance curiosity with SQL, analytics, and AI product strategy.`,
      starterSkills: ['SQL & Data Modeling', 'Python / BI Dashboards', 'Product Metrics'],
      outlook: 'Strong Demand in FinTech & SaaS Product Teams',
      mappedTrackId: 'applied-ml'
    });
  }

  if (
    answerBlob.includes('cloud') ||
    answerBlob.includes('backend') ||
    answerBlob.includes('devops') ||
    answerBlob.includes('security') ||
    answerBlob.includes('sql_backend')
  ) {
    recs.push({
      id: 'rec-cloud',
      title: 'Backend, Cloud & Distributed Systems Engineer',
      matchScore: 92,
      stagePath: paths.backend,
      whyFit: `Fits your system-architecture focus at age ${age}, prioritizing reliable APIs, databases, and cloud infrastructure.`,
      starterSkills: ['Node.js & REST APIs', 'PostgreSQL & Indexing', 'Docker & Cloud'],
      outlook: 'Consistent High Demand Across SaaS & Enterprise',
      mappedTrackId: 'backend-cloud'
    });
  }

  const defaults = [
    {
      id: 'rec-aifs',
      title: 'AI Systems & Full-Stack Engineer',
      matchScore: 94,
      stagePath: paths.ai,
      whyFit: `Great fit for your ${stageLabel} stage—combines fast hands-on building with full-stack and Generative AI engineering.`,
      starterSkills: ['TypeScript & React', 'PostgreSQL & SQL', 'Gemini API & RAG'],
      outlook: 'Top Growth Career (2026–2030)',
      mappedTrackId: 'ai-fullstack'
    },
    {
      id: 'rec-be',
      title: 'Backend & Distributed Cloud Architect',
      matchScore: 86,
      stagePath: paths.backend,
      whyFit: 'Strong option if you enjoy system reliability, APIs, databases, and scalable engineering.',
      starterSkills: ['Node.js / Express', 'PostgreSQL & Redis', 'Docker & Cloud'],
      outlook: 'High Stability & Strong Internship Conversion',
      mappedTrackId: 'backend-cloud'
    },
    {
      id: 'rec-ml-def',
      title: 'Applied ML & Data Engineer',
      matchScore: 82,
      stagePath: paths.ml,
      whyFit: 'Ideal if you want deeper quantitative modeling, data pipelines, and AI evaluation skills.',
      starterSkills: ['Python & FastAPI', 'SQL & Analytics', 'RAG & Model Evaluation'],
      outlook: 'Strong Demand in AI & Analytics Teams',
      mappedTrackId: 'applied-ml'
    }
  ];

  for (const d of defaults) {
    if (recs.length >= 3) break;
    if (!recs.some((r) => r.title === d.title)) recs.push(d);
  }

  return {
    mode: 'demo',
    summary: `For **${stageLabel}**, your strongest career match is **${recs[0].title}** (${recs[0].matchScore}% match). Lock one in below to sync your Roadmap and Weekly Action Plan.`,
    recommendations: recs.slice(0, 3)
  };
}

export async function generateTailoredCareerOS({
  apiKey,
  state,
  stage,
  eduLevel = 'btech',
  age = 19,
  customDegree = '',
  answers = {},
  interestsNote = ''
}) {
  const discovery = await generateCareerDiscovery({
    apiKey,
    stage,
    eduLevel,
    age,
    customDegree,
    answers,
    interestsNote
  });

  const topMatch = discovery.recommendations[0] || {
    title: 'AI Systems & Full-Stack Engineer',
    stagePath: 'Structured Technical Track',
    starterSkills: ['Python / TypeScript', 'SQL & Data Modeling', 'AI Workflows'],
    mappedTrackId: 'ai-fullstack'
  };

  const studyContext =
    eduLevel === 'class10'
      ? `Class 10 Student (Age ${age}) — ${topMatch.stagePath}`
      : eduLevel === 'class12'
        ? `Intermediate / Class 12 Student (Age ${age}) — ${topMatch.stagePath}`
        : eduLevel === 'other'
          ? `${customDegree || 'Custom Degree'} Student (Age ${age}) — ${topMatch.stagePath}`
          : `B.Tech Engineering Student (${customDegree || 'Undergrad'}, Age ${age}) — ${topMatch.stagePath}`;

  if (apiKey) {
    try {
      const systemInstruction = `You are PathForge AI, designing a complete, study-level-accurate learning & career path for a student.
Student profile: ${studyContext}.
Target Career: ${topMatch.title}.
Query answers: ${JSON.stringify(answers)}.
Note: "${interestsNote}".
Make sure EVERY milestone, skill, project, and weekly task is 100% realistic for their age (${age}) and study level (${eduLevel})—e.g. a Class 10 student gets Class 11-12 stream & beginner mini-projects, NOT senior distributed systems; a B.Tech student gets internship-ready builds & DSA.
Return strict JSON:
{
  "trackTitle": "string",
  "trackSummary": "string",
  "milestones": [
    { "horizon": "short" | "mid" | "long", "horizonLabel": "string", "title": "string", "description": "string", "skills": ["string"], "estimatedHours": number }
  ],
  "skills": [
    { "name": "string", "category": "string", "current": number, "target": number, "priority": "critical" | "high" | "medium" }
  ],
  "project": {
    "title": "string",
    "tagline": "string",
    "whyThisProject": "string",
    "architectureSummary": "string",
    "resumeBullet": "string",
    "skillsGained": ["string"],
    "tasks": [{ "title": "string" }]
  },
  "weeklyPlan": {
    "weekLabel": "string",
    "focusTheme": "string",
    "days": [{ "day": "Mon" | "Tue" | "Wed" | "Thu" | "Fri" | "Sat" | "Sun", "block": "Learn (Block 3)" | "Build (Block 4)" | "Roadmap (Block 2)" | "Agent Review (Block 8)", "task": "string", "skill": "string", "minutes": number }]
  }
}`;

      const gen = await callGemini({
        apiKey,
        systemInstruction,
        prompt: `Forge complete study-tailored Career OS data for ${studyContext}.`,
        jsonMode: true
      });

      if (Array.isArray(gen?.milestones) && gen.milestones.length >= 3 && Array.isArray(gen?.skills)) {
        const customTrackId = `custom-${eduLevel}`;
        const customTrack = {
          id: customTrackId,
          title: gen.trackTitle || topMatch.title,
          fitScore: topMatch.matchScore || 94,
          summary: gen.trackSummary || topMatch.whyFit,
          certifications: [
            { id: `cert-g1-${Date.now()}`, name: `${topMatch.title} Foundation Track`, provider: 'Curated PathForge Track', status: 'in_progress' }
          ],
          milestones: gen.milestones.map((m, idx) => ({
            id: `m-gen-${Date.now()}-${idx}`,
            horizon: ['short', 'mid', 'long'].includes(m.horizon) ? m.horizon : idx === 0 ? 'short' : idx === 1 ? 'mid' : 'long',
            horizonLabel: m.horizonLabel || (m.horizon === 'short' ? 'Short-Term' : m.horizon === 'mid' ? 'Mid-Term' : 'Long-Term'),
            title: m.title,
            description: m.description,
            skills: Array.isArray(m.skills) ? m.skills : topMatch.starterSkills,
            estimatedHours: Number(m.estimatedHours) || 16,
            completed: false
          }))
        };

        const mappedSkills = gen.skills.map((s, idx) => ({
          id: `sk-gen-${idx}`,
          name: s.name,
          category: s.category || 'Core',
          current: Math.max(10, Math.min(80, Number(s.current) || 35)),
          target: Math.max(70, Math.min(95, Number(s.target) || 85)),
          priority: ['critical', 'high', 'medium'].includes(s.priority) ? s.priority : 'high',
          status: 'gap'
        }));

        const mappedProject = {
          id: `proj-gen-${Date.now()}`,
          title: gen.project?.title || `${topMatch.title} Starter Build`,
          tagline: gen.project?.tagline || `A hands-on build matched to ${studyContext}.`,
          difficulty: 'Tailored Match (95% Fit)',
          status: 'active',
          skillsGained: gen.project?.skillsGained || topMatch.starterSkills,
          whyThisProject: gen.project?.whyThisProject || 'Directly aligned with your current study stage and career goals.',
          architectureSummary: gen.project?.architectureSummary || 'Clean modular build focused on core problem-solving.',
          resumeBullet: gen.project?.resumeBullet || `Built ${gen.project?.title || topMatch.title} aligned with ${studyContext}.`,
          tasks: (gen.project?.tasks || []).map((t, i) => ({
            id: `pt-gen-${Date.now()}-${i}`,
            title: t.title || String(t),
            done: false
          }))
        };

        const mappedWeekly = {
          weekLabel: gen.weeklyPlan?.weekLabel || `Week 1 • ${eduLevel.toUpperCase()} Pace`,
          focusTheme: gen.weeklyPlan?.focusTheme || `Start ${topMatch.title} Foundations`,
          days: (gen.weeklyPlan?.days || []).map((d, i) => ({
            id: `d-gen-${Date.now()}-${i}`,
            day: d.day,
            block: d.block,
            task: d.task,
            skill: d.skill,
            minutes: Number(d.minutes) || 45,
            done: false
          }))
        };

        return {
          mode: 'gemini',
          discovery,
          customTrack,
          skills: mappedSkills,
          project: mappedProject,
          weeklyPlan: mappedWeekly
        };
      }
    } catch (err) {
      console.warn('Falling back to deterministic study-tailored path:', err.message);
    }
  }

  // Deterministic, rich, study-stage-accurate path generation
  const starterSkills = topMatch.starterSkills?.length ? topMatch.starterSkills : ['Problem Solving', 'SQL & Data', 'Applied AI'];
  const s1 = starterSkills[0] || 'Core Foundations';
  const s2 = starterSkills[1] || 'Applied Logic';
  const s3 = starterSkills[2] || 'Portfolio Building';

  let milestones = [];
  let skills = [];
  let project = null;
  let weeklyPlan = null;

  if (eduLevel === 'class10') {
    milestones = [
      {
        id: `m-c10-1-${Date.now()}`,
        horizon: 'short',
        horizonLabel: 'Short-Term (Next 6 Weeks • Class 10)',
        title: `Lock In ${topMatch.stagePath.split('->')[0].trim()} & Build Daily Study Rhythm`,
        description: `Balance Class 10 board prep while exploring ${s1} for 45 mins/day so you enter Class 11 confident.`,
        skills: [s1, 'Board Exam Mastery'],
        estimatedHours: 18,
        completed: false
      },
      {
        id: `m-c10-2-${Date.now()}`,
        horizon: 'mid',
        horizonLabel: 'Mid-Term (Class 11 Foundation)',
        title: `Complete Hands-On Starter Lab in ${s2}`,
        description: `Move beyond school textbooks by building 1 small interactive project in ${s2} tied to ${topMatch.title}.`,
        skills: [s1, s2],
        estimatedHours: 24,
        completed: false
      },
      {
        id: `m-c10-3-${Date.now()}`,
        horizon: 'long',
        horizonLabel: 'Long-Term (Class 12 & Entrance Readiness)',
        title: `Build Portfolio & Entrance Strategy for ${topMatch.title}`,
        description: `Prepare targeted entrance milestones and showcase 2 beginner builds before college admissions.`,
        skills: [s3, 'Competitive Readiness'],
        estimatedHours: 36,
        completed: false
      }
    ];
    skills = [
      { id: 'sk-c10-1', name: s1, category: 'Foundation', current: 35, target: 80, priority: 'critical', status: 'gap' },
      { id: 'sk-c10-2', name: s2, category: 'Exploration', current: 25, target: 75, priority: 'high', status: 'gap' },
      { id: 'sk-c10-3', name: s3, category: 'Portfolio', current: 20, target: 70, priority: 'high', status: 'gap' },
      { id: 'sk-c10-4', name: 'Logical & Quantitative Thinking', category: 'School Core', current: 60, target: 85, priority: 'medium', status: 'growing' }
    ];
    project = {
      id: `proj-c10-${Date.now()}`,
      title: `My First ${topMatch.title.split(' ')[0]} Explorer Mini-Project`,
      tagline: `A beginner-friendly Class 10 showcase combining ${s1} and real curiosity.`,
      difficulty: 'Class 10 Starter Match',
      status: 'active',
      skillsGained: [s1, s2],
      whyThisProject: `Proves early initiative at age ${age} without overloading your Class 10 board schedule.`,
      architectureSummary: `Simple interactive notebook / web prototype using ${s1} -> clean README explaining what you learned.`,
      resumeBullet: `Built an early-stage ${topMatch.title} exploration prototype using ${s1} while completing Class 10.`,
      tasks: [
        { id: `pt-1-${Date.now()}`, title: `Learn the core basics of ${s1} (3 short sessions)`, done: false },
        { id: `pt-2-${Date.now()}`, title: `Sketch your mini-project idea on paper & pick 1 small goal`, done: false },
        { id: `pt-3-${Date.now()}`, title: `Build working v1 and share with a teacher or friend for feedback`, done: false }
      ]
    };
    weeklyPlan = {
      weekLabel: `Class 10 Explorer Week (6 hrs budget)`,
      focusTheme: `Explore ${s1} Safely Alongside School Boards`,
      days: [
        { id: `d-1-${Date.now()}`, day: 'Mon', block: 'Learn (Block 3)', task: `30-min intro lesson on ${s1}`, skill: s1, minutes: 35, done: false },
        { id: `d-2-${Date.now()}`, day: 'Tue', block: 'Roadmap (Block 2)', task: `Compare Class 11 subject combinations for ${topMatch.title}`, skill: 'Stream Planning', minutes: 30, done: false },
        { id: `d-3-${Date.now()}`, day: 'Wed', block: 'Learn (Block 3)', task: `Practice 3 beginner exercises in ${s1}`, skill: s1, minutes: 45, done: false },
        { id: `d-4-${Date.now()}`, day: 'Thu', block: 'Build (Block 4)', task: `Sketch & start your ${topMatch.title.split(' ')[0]} Explorer mini-project`, skill: s2, minutes: 50, done: false },
        { id: `d-5-${Date.now()}`, day: 'Fri', block: 'Learn (Block 3)', task: `Watch 1 career day-in-the-life & take notes`, skill: s3, minutes: 30, done: false },
        { id: `d-6-${Date.now()}`, day: 'Sat', block: 'Build (Block 4)', task: `Finish step 1 of your starter build & test it`, skill: s1, minutes: 90, done: false },
        { id: `d-7-${Date.now()}`, day: 'Sun', block: 'Agent Review (Block 8)', task: `Check in with PathForge Robot on your weekly comfort`, skill: 'Career Reflection', minutes: 30, done: false }
      ]
    };
  } else if (eduLevel === 'class12') {
    milestones = [
      {
        id: `m-c12-1-${Date.now()}`,
        horizon: 'short',
        horizonLabel: 'Short-Term (Intermediate • Weeks 1–6)',
        title: `Target Degree Shortlist & ${s1} Jumpstart`,
        description: `Finalize top degree options (${topMatch.stagePath}) while completing foundational drills in ${s1}.`,
        skills: [s1, 'Degree Selection'],
        estimatedHours: 20,
        completed: false
      },
      {
        id: `m-c12-2-${Date.now()}`,
        horizon: 'mid',
        horizonLabel: 'Mid-Term (Pre-College Bridge)',
        title: `Ship Your First Deployed ${s2} Project Before Semester 1`,
        description: `Enter college ahead of 90% of freshmen with a working project using ${s1} & ${s2}.`,
        skills: [s1, s2],
        estimatedHours: 28,
        completed: false
      },
      {
        id: `m-c12-3-${Date.now()}`,
        horizon: 'long',
        horizonLabel: 'Long-Term (College Year 1–2)',
        title: `First Hackathon & Early Internship Readiness in ${topMatch.title}`,
        description: `Join technical clubs, ship 2 team projects, and build your GitHub profile.`,
        skills: [s3, 'Hackathons'],
        estimatedHours: 34,
        completed: false
      }
    ];
    skills = [
      { id: 'sk-c12-1', name: s1, category: 'Degree Bridge', current: 38, target: 82, priority: 'critical', status: 'gap' },
      { id: 'sk-c12-2', name: s2, category: 'Core Stack', current: 28, target: 78, priority: 'high', status: 'gap' },
      { id: 'sk-c12-3', name: s3, category: 'Applied', current: 22, target: 75, priority: 'high', status: 'gap' },
      { id: 'sk-c12-4', name: 'Problem Solving & Aptitude', category: 'Entrance Core', current: 58, target: 85, priority: 'medium', status: 'growing' }
    ];
    project = {
      id: `proj-c12-${Date.now()}`,
      title: `College-Ready ${topMatch.title} Starter App`,
      tagline: `A clean pre-college build proving ${s1} and ${s2} before Year 1 begins.`,
      difficulty: 'Intermediate Bridge Match',
      status: 'active',
      skillsGained: [s1, s2, s3],
      whyThisProject: `Gives you a huge head start entering ${topMatch.stagePath}.`,
      architectureSummary: `Clean core workflow built with ${s1} + ${s2}, hosted online with a clear demo README.`,
      resumeBullet: `Engineered a pre-college ${topMatch.title} prototype leveraging ${s1} and ${s2}.`,
      tasks: [
        { id: `pt-1-${Date.now()}`, title: `Set up GitHub account & complete ${s1} crash lab`, done: false },
        { id: `pt-2-${Date.now()}`, title: `Build core feature connecting ${s1} with ${s2}`, done: false },
        { id: `pt-3-${Date.now()}`, title: `Deploy live & document learnings for college applications`, done: false }
      ]
    };
    weeklyPlan = {
      weekLabel: `Intermediate Bridge Week (9 hrs budget)`,
      focusTheme: `Degree Clarity + First ${s1} Build`,
      days: [
        { id: `d-1-${Date.now()}`, day: 'Mon', block: 'Roadmap (Block 2)', task: `Shortlist 5 colleges offering ${topMatch.stagePath}`, skill: 'College Selection', minutes: 60, done: false },
        { id: `d-2-${Date.now()}`, day: 'Tue', block: 'Learn (Block 3)', task: `Hands-on lab in ${s1}`, skill: s1, minutes: 75, done: false },
        { id: `d-3-${Date.now()}`, day: 'Wed', block: 'Learn (Block 3)', task: `Core drills in ${s2}`, skill: s2, minutes: 75, done: false },
        { id: `d-4-${Date.now()}`, day: 'Thu', block: 'Build (Block 4)', task: `Build core logic for your College-Ready Starter App`, skill: s1, minutes: 90, done: false },
        { id: `d-5-${Date.now()}`, day: 'Fri', block: 'Learn (Block 3)', task: `Entrance / aptitude practice set`, skill: 'Aptitude', minutes: 60, done: false },
        { id: `d-6-${Date.now()}`, day: 'Sat', block: 'Build (Block 4)', task: `Polish GitHub README & test project edge cases`, skill: s3, minutes: 120, done: false },
        { id: `d-7-${Date.now()}`, day: 'Sun', block: 'Agent Review (Block 8)', task: `Weekly retro with PathForge Robot`, skill: 'Career Reflection', minutes: 45, done: false }
      ]
    };
  } else {
    // B.Tech or Custom Degree (e.g. BCA / B.Sc / BBA / B.Des)
    const degreeLabel = customDegree?.trim() || (eduLevel === 'other' ? 'Your Degree' : 'B.Tech');
    milestones = [
      {
        id: `m-ug-1-${Date.now()}`,
        horizon: 'short',
        horizonLabel: 'Short-Term (Weeks 1–6)',
        title: `Close Core Skill Gaps in ${s1} & ${s2}`,
        description: `Build real fluency in ${s1} and ${s2} tailored for ${degreeLabel} students targeting ${topMatch.title}.`,
        skills: [s1, s2],
        estimatedHours: 22,
        completed: false
      },
      {
        id: `m-ug-2-${Date.now()}`,
        horizon: 'mid',
        horizonLabel: 'Mid-Term (Months 2–4)',
        title: `Ship Flagship Deployed ${topMatch.title} Project`,
        description: `Build an end-to-end portfolio project solving a real problem with ${s1}, ${s2}, and ${s3}.`,
        skills: [s2, s3],
        estimatedHours: 32,
        completed: false
      },
      {
        id: `m-ug-3-${Date.now()}`,
        horizon: 'long',
        horizonLabel: 'Long-Term (Months 5–9)',
        title: `Open-Source PRs, Mock Interviews & Internship Applications`,
        description: `Land 2+ open-source PRs or case studies and convert ${topMatch.title} interviews.`,
        skills: ['Git & Open Source', 'Interview Readiness'],
        estimatedHours: 30,
        completed: false
      }
    ];
    skills = [
      { id: 'sk-ug-1', name: s1, category: 'Core Stack', current: 48, target: 85, priority: 'critical', status: 'gap' },
      { id: 'sk-ug-2', name: s2, category: 'Data & Logic', current: 36, target: 82, priority: 'critical', status: 'gap' },
      { id: 'sk-ug-3', name: s3, category: 'Specialization', current: 28, target: 80, priority: 'high', status: 'gap' },
      { id: 'sk-ug-4', name: 'DSA / Case Problem Solving', category: 'Assessment', current: 50, target: 80, priority: 'high', status: 'growing' },
      { id: 'sk-ug-5', name: 'Git, Testing & Portfolio Proof', category: 'Engineering', current: 55, target: 82, priority: 'medium', status: 'growing' }
    ];
    project = {
      id: `proj-ug-${Date.now()}`,
      title: `PulseForge — ${topMatch.title} Capstone Build`,
      tagline: `A production-style build for ${degreeLabel} uniting ${s1}, ${s2}, and ${s3}.`,
      difficulty: 'Goldilocks Match (94% Fit)',
      status: 'active',
      skillsGained: [s1, s2, s3],
      whyThisProject: `Tailored directly to your query answers and ${degreeLabel} background—proves real execution over tutorial clones.`,
      architectureSummary: `Frontend / Client UI -> Validated API & Persistence (${s2}) -> Intelligent ${s3} workflow.`,
      resumeBullet: `Built PulseForge, an end-to-end ${topMatch.title} platform combining ${s1}, ${s2}, and ${s3} with automated validation and live deployment.`,
      tasks: [
        { id: `pt-1-${Date.now()}`, title: `Design data schema & core ${s2} layer`, done: false },
        { id: `pt-2-${Date.now()}`, title: `Implement ${s1} + ${s3} core engine with edge-case tests`, done: false },
        { id: `pt-3-${Date.now()}`, title: `Build clean interactive UI & write architecture README`, done: false },
        { id: `pt-4-${Date.now()}`, title: `Deploy live demo & record 30s walkthrough`, done: false }
      ]
    };
    weeklyPlan = {
      weekLabel: `Personalized ${degreeLabel} Week (12 hrs budget)`,
      focusTheme: `Close ${s2} Gap + Ship PulseForge Core`,
      days: [
        { id: `d-1-${Date.now()}`, day: 'Mon', block: 'Learn (Block 3)', task: `Focused drills on ${s2} & core patterns`, skill: s2, minutes: 90, done: false },
        { id: `d-2-${Date.now()}`, day: 'Tue', block: 'Build (Block 4)', task: `PulseForge: Design data schema & core ${s2} layer`, skill: s2, minutes: 120, done: false },
        { id: `d-3-${Date.now()}`, day: 'Wed', block: 'Learn (Block 3)', task: `Solve 1 practical challenge in ${s1} + 2 problem-solving drills`, skill: s1, minutes: 90, done: false },
        { id: `d-4-${Date.now()}`, day: 'Thu', block: 'Build (Block 4)', task: `Implement ${s3} workflow in PulseForge`, skill: s3, minutes: 120, done: false },
        { id: `d-5-${Date.now()}`, day: 'Fri', block: 'Roadmap (Block 2)', task: `Review milestone 1 progress & update study notes`, skill: s1, minutes: 75, done: false },
        { id: `d-6-${Date.now()}`, day: 'Sat', block: 'Build (Block 4)', task: `Explore 1 open-source repo or polish GitHub portfolio`, skill: 'Git, Testing & Portfolio Proof', minutes: 120, done: false },
        { id: `d-7-${Date.now()}`, day: 'Sun', block: 'Agent Review (Block 8)', task: `Weekly retro with PathForge Robot & adjust next week`, skill: 'Career Reflection', minutes: 45, done: false }
      ]
    };
  }

  const customTrack = {
    id: `custom-${eduLevel}`,
    title: `${topMatch.title} (${eduLevel === 'class10' ? 'Class 10 Path' : eduLevel === 'class12' ? 'Intermediate Path' : customDegree || 'Tailored Track'})`,
    fitScore: topMatch.matchScore || 94,
    summary: topMatch.whyFit,
    certifications: [
      { id: `cert-t1-${Date.now()}`, name: `${s1} & ${s2} Verified Track`, provider: 'PathForge Curated', status: 'in_progress' },
      { id: `cert-t2-${Date.now()}`, name: `${topMatch.title} Capstone Credential`, provider: 'Portfolio Proof', status: 'recommended' }
    ],
    milestones
  };

  return {
    mode: discovery.mode,
    discovery,
    customTrack,
    skills,
    project,
    weeklyPlan
  };
}

export async function evaluateMockInterviewAnswer({ apiKey, state, role, question, answer }) {
  const systemInstruction = `You are a senior engineering interviewer giving constructive, actionable feedback on a student's interview answer.
Target Role: ${role}.
Return strict JSON:
{
  "score": number (0 to 100),
  "strengths": ["string", "string"],
  "improvements": ["string", "string"],
  "followUpQuestion": "One realistic follow-up question"
}`;

  const prompt = `Question: "${question}"
Student answer: "${answer}"
Student background: ${state.profile.year}, skills: ${state.skills.map((s) => `${s.name}(${s.current}%)`).join(', ')}`;

  if (apiKey) {
    try {
      const parsed = await callGemini({ apiKey, systemInstruction, prompt, jsonMode: true });
      return { mode: 'gemini', ...parsed };
    } catch (err) {
      console.warn('Interview evaluation fallback:', err.message);
    }
  }

  const wordCount = String(answer || '').trim().split(/\s+/).filter(Boolean).length;
  const hasMetrics = /\d+%|\d+ms|\d+ users|\d+x/i.test(answer);
  const hasTech = /api|sql|postgres|react|node|cache|test|error|gemini|schema/i.test(answer);
  const score = Math.min(96, Math.max(48, 52 + Math.min(20, Math.round(wordCount / 3)) + (hasMetrics ? 12 : 0) + (hasTech ? 12 : 0)));

  return {
    mode: 'engine',
    score,
    strengths: [
      hasTech ? 'Good concrete reference to technical components and architecture.' : 'Clear narrative flow explaining what you worked on.',
      wordCount >= 35 ? 'Provided solid context rather than a one-line answer.' : 'Concise framing of the core scenario.'
    ],
    improvements: [
      hasMetrics ? 'Keep highlighting concrete metrics and trade-offs.' : 'Add 1–2 quantifiable outcomes (e.g., latency reduced by X%, handled N items, or error rate drop).',
      'Explicitly state one edge case or failure mode and how you tested/recovered from it.'
    ],
    followUpQuestion: `If traffic or dataset size grew 10x on that project, what single bottleneck would break first and how would you redesign it?`
  };
}

export async function optimizeResumeForRole({ apiKey, state, targetRoleTitle }) {
  const roleTitle = targetRoleTitle || state.profile.targetRole;
  const topProjects = state.projects.slice(0, 2).map((p) => `${p.title}: ${p.resumeBullet}`);
  const topSkills = [...state.skills].sort((a, b) => b.current - a.current).map((s) => `${s.name} (${s.current}%)`);

  const systemInstruction = `You are a technical career coach optimizing a student's resume summary and ATS bullet tips for "${roleTitle}".
Return strict JSON:
{
  "atsScore": number (60 to 98),
  "headline": "Crisp 1-line resume headline",
  "summary": "2-3 sentence tailored professional summary",
  "suggestions": ["Bullet 1", "Bullet 2", "Bullet 3"]
}`;

  const prompt = `Student: ${state.profile.name}, ${state.profile.year}, ${state.profile.major}.
Skills: ${topSkills.join(', ')}.
Projects: ${topProjects.join(' | ')}`;

  if (apiKey) {
    try {
      const parsed = await callGemini({ apiKey, systemInstruction, prompt, jsonMode: true });
      return { mode: 'gemini', ...parsed };
    } catch (err) {
      console.warn('Resume optimization fallback:', err.message);
    }
  }

  const avgTop = Math.round(
    [...state.skills].sort((a, b) => b.current - a.current).slice(0, 4).reduce((a, s) => a + s.current, 0) / 4
  );
  const atsScore = Math.min(95, Math.max(68, avgTop + 18));

  return {
    mode: 'engine',
    atsScore,
    headline: `${roleTitle} Candidate | ${state.skills.slice(0, 3).map((s) => s.name).join(' • ')}`,
    summary: `${state.profile.year} (${state.profile.major}) building production-ready applications in ${state.skills.slice(0, 3).map((s) => s.name).join(', ')}. Demonstrated execution through ${state.projects[0]?.title || 'deployed portfolio projects'} and structured problem-solving.`,
    suggestions: [
      `Move "${state.projects[0]?.title || 'your flagship project'}" to the top under Projects with its live URL and quantified bullet.`,
      `Close your remaining gap in ${[...state.skills].sort((a, b) => (b.target - b.current) - (a.target - a.current))[0]?.name || 'core skills'} to raise role alignment for ${roleTitle}.`,
      `Include verified course completions and GitHub pull requests to stand out to ${roleTitle} recruiters.`
    ]
  };
}
