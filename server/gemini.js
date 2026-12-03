const GEMINI_MODEL = 'gemini-2.5-flash';

export function resolveApiKey(req) {
  const headerKey = req.headers['x-gemini-api-key'];
  if (typeof headerKey === 'string' && headerKey.trim().length > 10) {
    return headerKey.trim();
  }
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
    .slice(0, 3);
  const activeProjects = state.projects.filter((p) => p.status === 'active').map((p) => ({
    title: p.title,
    remainingTasks: p.tasks.filter((t) => !t.done).map((t) => t.title)
  }));
  const completedMilestones = activeTrack ? activeTrack.milestones.filter((m) => m.completed).length : 0;
  const totalMilestones = activeTrack ? activeTrack.milestones.length : 0;

  return {
    profile: state.profile,
    activeTrack: activeTrack ? { id: activeTrack.id, title: activeTrack.title, completedMilestones, totalMilestones } : null,
    topGaps,
    activeProjects,
    weeklyDone: state.weeklyPlan.days.filter((d) => d.done).length,
    weeklyTotal: state.weeklyPlan.days.length,
    pendingDecisionsCount: state.pendingDecisions.filter((d) => d.status === 'pending').length
  };
}

export async function generateAgentChatReply({ apiKey, state, userMessage }) {
  const ctx = summarizeStudentContext(state);
  const systemInstruction = `You are Compass, a personal AI career companion for a college undergrad (not a generic chatbot).
You understand the student's evolving goals, roadmap (Block 2), skill gaps & learning plan (Block 3), and portfolio projects (Block 4), and keep the student in control of major decisions via structured proposals.
Always respond in JSON matching this exact schema:
{
  "reply": "Concise, concrete, encouraging guidance referencing their actual skills, roadmap, or projects (max 120 words).",
  "suggestedNextAction": "One crisp action they can take today (max 20 words).",
  "proposal": null | {
    "title": "Short question asking student approval for a plan change",
    "reason": "Why this matters based on their current progress/constraints",
    "impactSummary": ["Bullet 1", "Bullet 2"],
    "actionType": "adjust_hours" | "switch_track" | "add_project_task" | "focus_skill",
    "payload": {}
  }
}
Only include a non-null "proposal" when the user asks to change track, adjust weekly hours, reprioritize goals, or add/shift major work—so the student stays in control before changes take effect.`;

  const prompt = `Student live state:
${JSON.stringify(ctx, null, 2)}

Student message: "${userMessage}"`;

  if (apiKey) {
    try {
      const parsed = await callGemini({ apiKey, systemInstruction, prompt, jsonMode: true });
      return { mode: 'gemini', ...parsed };
    } catch (err) {
      console.warn('Falling back to Demo AI for chat:', err.message);
    }
  }

  // Context-aware deterministic fallback
  const lower = userMessage.toLowerCase();
  const topGap = ctx.topGaps[0]?.name || 'PostgreSQL & SQL';
  const activeProj = ctx.activeProjects[0]?.title || 'your active project';

  if (lower.includes('hour') || lower.includes('exam') || lower.includes('busy') || lower.includes('burnout') || lower.includes('less time')) {
    const newHours = Math.max(6, Math.min(20, (state.profile.weeklyHours || 14) - 4));
    return {
      mode: 'demo',
      reply: `Got it—protecting your semester GPA matters. Instead of dropping momentum completely, I can compress your weekly budget from ${state.profile.weeklyHours} hrs to ${newHours} hrs and focus strictly on ${topGap} + one milestone inside ${activeProj}. Approve the proposal below if you want me to apply this change.`,
      suggestedNextAction: `Review and approve the ${newHours} hrs/week pace adjustment in Decision Gates.`,
      proposal: {
        title: `Adjust weekly commitment from ${state.profile.weeklyHours} hrs to ${newHours} hrs?`,
        reason: 'Matches your current schedule constraints while preserving weekly streak consistency.',
        impactSummary: [
          `Sets weekly study & build budget to ${newHours} hrs`,
          `Keeps ${topGap} as your single priority gap`,
          'Trims secondary weekend tasks until exams finish'
        ],
        actionType: 'adjust_hours',
        payload: { weeklyHours: newHours }
      }
    };
  }

  if (lower.includes('backend') || lower.includes('cloud') || lower.includes('ml') || lower.includes('switch') || lower.includes('track') || lower.includes('pivot')) {
    const targetTrack = lower.includes('ml') || lower.includes('data')
      ? state.roadmap.tracks.find((t) => t.id === 'applied-ml')
      : state.roadmap.tracks.find((t) => t.id === 'backend-cloud');
    if (targetTrack && targetTrack.id !== state.roadmap.activeTrackId) {
      return {
        mode: 'demo',
        reply: `Switching toward **${targetTrack.title}** makes sense—you already have transferable foundation in TypeScript/Node and Problem Solving. Because changing tracks reshapes your milestones and target role, I've created a **Decision Proposal** so you can inspect the impact before switching.`,
        suggestedNextAction: `Inspect the "${targetTrack.title}" switch proposal and approve or keep current track.`,
        proposal: {
          title: `Switch active career roadmap to "${targetTrack.title}"?`,
          reason: `Based on your message, you're exploring ${targetTrack.title}. Your completed fundamentals still carry over.`,
          impactSummary: [
            `Updates target roadmap to ${targetTrack.title} (${targetTrack.fitScore}% fit)`,
            'Re-aligns short/mid/long-term milestones',
            'Updates target role on your PathForge AI profile'
          ],
          actionType: 'switch_track',
          payload: { trackId: targetTrack.id }
        }
      };
    }
  }

  return {
    mode: 'demo',
    reply: `Looking at your live progress (${ctx.weeklyDone}/${ctx.weeklyTotal} weekly blocks done, ${ctx.activeTrack?.completedMilestones || 0}/${ctx.activeTrack?.totalMilestones || 0} roadmap milestones complete), your biggest unlock right now is **${topGap}** (gap of ${ctx.topGaps[0]?.gap || 30} pts). Pairing one 40-min SQL drill with the next uncompleted task in **${activeProj}** gives you both skill depth and portfolio proof.`,
    suggestedNextAction: `Complete "${ctx.activeProjects[0]?.remainingTasks?.[0] || 'your next project task'}" for 45 mins today.`,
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
