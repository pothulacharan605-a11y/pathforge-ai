export function createInitialState() {
  return {
    profile: {
      name: 'Aarav Sharma',
      age: 19,
      year: '2nd Year B.Tech',
      major: 'Computer Science & Engineering',
      college: 'Tier-2 Engineering College',
      targetRole: 'AI Systems & Full-Stack Intern',
      weeklyHours: 14,
      learningStyle: 'Project-first + hands-on coding',
      interests: ['Generative AI', 'Full-Stack Web', 'Developer Tools', 'Open Source'],
      constraints: 'Balancing 4th semester coursework + mid-sem exams in 3 weeks',
      streakDays: 6,
      lastUpdated: new Date().toISOString()
    },
    roadmap: {
      activeTrackId: 'ai-fullstack',
      tracks: [
        {
          id: 'ai-fullstack',
          title: 'AI Systems & Full-Stack Engineering',
          fitScore: 94,
          summary: 'Build production web apps powered by LLMs, RAG pipelines, and solid TypeScript/Node backends.',
          certifications: [
            { id: 'cert-1', name: 'Google Cloud Generative AI Leader / Skills Boost', provider: 'Google Cloud', status: 'in_progress' },
            { id: 'cert-2', name: 'AWS Cloud Practitioner (Foundational)', provider: 'AWS', status: 'recommended' },
            { id: 'cert-3', name: 'Meta Back-End or Full-Stack Specialization', provider: 'Coursera (Audit Free)', status: 'optional' }
          ],
          milestones: [
            {
              id: 'm-1',
              horizon: 'short',
              horizonLabel: 'Short-Term (Weeks 1–6)',
              title: 'Master Async TypeScript, React State & REST APIs',
              description: 'Move beyond tutorial clones by building typed REST APIs with validation, error handling, and clean React hooks.',
              skills: ['TypeScript', 'React', 'Node.js & Express'],
              estimatedHours: 24,
              completed: true
            },
            {
              id: 'm-2',
              horizon: 'short',
              horizonLabel: 'Short-Term (Weeks 1–6)',
              title: 'SQL & Relational Data Modeling Fundamentals',
              description: 'Design normalized PostgreSQL schemas, write joins/indexes, and connect via Prisma or raw SQL.',
              skills: ['PostgreSQL & SQL', 'System Design Basics'],
              estimatedHours: 16,
              completed: false
            },
            {
              id: 'm-3',
              horizon: 'mid',
              horizonLabel: 'Mid-Term (Months 2–4)',
              title: 'Ship a Deployed RAG + Agentic Web App',
              description: 'Implement structured LLM outputs, vector search / embeddings, and streaming UI with proper evaluation.',
              skills: ['Gemini API & Prompting', 'RAG & Embeddings'],
              estimatedHours: 30,
              completed: false
            },
            {
              id: 'm-4',
              horizon: 'mid',
              horizonLabel: 'Mid-Term (Months 2–4)',
              title: 'DSA Core Patterns for Internship OAs',
              description: 'Solve 75 curated medium problems across Sliding Window, Trees, Graphs, and DP (2–3 problems/week).',
              skills: ['DSA & Problem Solving'],
              estimatedHours: 36,
              completed: false
            },
            {
              id: 'm-5',
              horizon: 'long',
              horizonLabel: 'Long-Term (Months 5–9)',
              title: 'Land 3 Merged Open-Source PRs & Polish GitHub',
              description: 'Contribute tests, bugfixes, or docs to active JS/TS AI SDKs and ship 2 flagship deployed repos.',
              skills: ['Git & Open Source', 'Testing & CI/CD'],
              estimatedHours: 28,
              completed: false
            }
          ]
        },
        {
          id: 'backend-cloud',
          title: 'Backend & Distributed Cloud Engineering',
          fitScore: 84,
          summary: 'Focus on high-throughput APIs, Docker, caching, queues, and cloud infrastructure for SaaS startups.',
          certifications: [
            { id: 'cert-b1', name: 'AWS Solutions Architect Associate', provider: 'AWS', status: 'recommended' },
            { id: 'cert-b2', name: 'Docker & Kubernetes Fundamentals (LFS250)', provider: 'Linux Foundation', status: 'optional' }
          ],
          milestones: [
            {
              id: 'mb-1',
              horizon: 'short',
              horizonLabel: 'Short-Term (Weeks 1–6)',
              title: 'Advanced Node.js / Go APIs + PostgreSQL Indexing',
              description: 'Build rate-limited, paginated APIs with connection pooling and transaction safety.',
              skills: ['Node.js & Express', 'PostgreSQL & SQL'],
              estimatedHours: 22,
              completed: true
            },
            {
              id: 'mb-2',
              horizon: 'mid',
              horizonLabel: 'Mid-Term (Months 2–4)',
              title: 'Redis Caching, Job Queues & Docker Compose',
              description: 'Containerize a multi-service backend with background workers and observability logs.',
              skills: ['Docker & Cloud', 'System Design Basics'],
              estimatedHours: 28,
              completed: false
            },
            {
              id: 'mb-3',
              horizon: 'long',
              horizonLabel: 'Long-Term (Months 5–9)',
              title: 'Contribute to Open-Source Backend Tooling',
              description: 'Fix concurrency or CLI issues in popular Node/Go developer tools.',
              skills: ['Git & Open Source', 'DSA & Problem Solving'],
              estimatedHours: 30,
              completed: false
            }
          ]
        },
        {
          id: 'applied-ml',
          title: 'Applied ML & Data Engineering',
          fitScore: 78,
          summary: 'Dive deeper into Python, PyTorch, evaluation benchmarks, and fine-tuning/embedding pipelines.',
          certifications: [
            { id: 'cert-m1', name: 'DeepLearning.AI Machine Learning Specialization', provider: 'Coursera', status: 'recommended' }
          ],
          milestones: [
            {
              id: 'mm-1',
              horizon: 'short',
              horizonLabel: 'Short-Term (Weeks 1–6)',
              title: 'Python Data Stack (NumPy, Pandas, FastAPI)',
              description: 'Build reproducible data cleaning notebooks and serve ML inference via FastAPI.',
              skills: ['Python & FastAPI', 'PostgreSQL & SQL'],
              estimatedHours: 24,
              completed: false
            },
            {
              id: 'mm-2',
              horizon: 'mid',
              horizonLabel: 'Mid-Term (Months 2–4)',
              title: 'Train & Evaluate a Domain Retrieval / Classification Model',
              description: 'Run error analysis, baseline comparisons, and deploy an interactive evaluation dashboard.',
              skills: ['RAG & Embeddings', 'Model Evaluation'],
              estimatedHours: 34,
              completed: false
            }
          ]
        }
      ]
    },
    skills: [
      { id: 'sk-ts', name: 'TypeScript & React', category: 'Frontend', current: 72, target: 85, priority: 'medium', status: 'growing' },
      { id: 'sk-node', name: 'Node.js & REST APIs', category: 'Backend', current: 64, target: 85, priority: 'high', status: 'growing' },
      { id: 'sk-sql', name: 'PostgreSQL & SQL', category: 'Data', current: 38, target: 80, priority: 'critical', status: 'gap' },
      { id: 'sk-ai', name: 'Gemini API & Structured Prompting', category: 'AI Engineering', current: 45, target: 85, priority: 'critical', status: 'gap' },
      { id: 'sk-rag', name: 'RAG & Vector Search', category: 'AI Engineering', current: 22, target: 75, priority: 'high', status: 'gap' },
      { id: 'sk-dsa', name: 'DSA & Problem Solving', category: 'CS Core', current: 52, target: 80, priority: 'high', status: 'growing' },
      { id: 'sk-git', name: 'Git, Testing & Open Source', category: 'Engineering', current: 58, target: 80, priority: 'medium', status: 'growing' }
    ],
    resources: [
      {
        id: 'res-1',
        title: 'PostgreSQL Exercises & Interactive SQL Joins',
        provider: 'pgexercises.com',
        skillId: 'sk-sql',
        duration: '4 hrs',
        format: 'Interactive Course',
        url: 'https://pgexercises.com/',
        reason: 'Closes your highest-priority backend data gap before building your flagship project.',
        enrolled: true,
        lessonsTotal: 6,
        lessonsCompleted: 3,
        progressPct: 50,
        certificateId: null,
        completed: false
      },
      {
        id: 'res-2',
        title: 'Google Gemini API Quickstart & Structured Outputs',
        provider: 'Google AI for Developers',
        skillId: 'sk-ai',
        duration: '3 hrs',
        format: 'Hands-on Lab',
        url: 'https://ai.google.dev/gemini-api/docs',
        reason: 'Directly unlocks JSON-schema agent responses for your AI Systems project.',
        enrolled: false,
        lessonsTotal: 4,
        lessonsCompleted: 0,
        progressPct: 0,
        certificateId: null,
        completed: false
      },
      {
        id: 'res-3',
        title: 'Building Production RAG Without Magic Frameworks',
        provider: 'DeepLearning.AI / Open Guide',
        skillId: 'sk-rag',
        duration: '5 hrs',
        format: 'Guided Course',
        url: 'https://www.deeplearning.ai/short-courses/',
        reason: 'Teaches chunking, hybrid retrieval, and citation grounding from first principles.',
        enrolled: false,
        lessonsTotal: 5,
        lessonsCompleted: 0,
        progressPct: 0,
        certificateId: null,
        completed: false
      },
      {
        id: 'res-4',
        title: 'NeetCode 150 — Curated Pattern Roadmap',
        provider: 'NeetCode',
        skillId: 'sk-dsa',
        duration: '35 mins/day',
        format: 'Coding Track',
        url: 'https://neetcode.io/roadmap',
        reason: 'Keeps internship online assessments steady alongside project building.',
        enrolled: true,
        lessonsTotal: 5,
        lessonsCompleted: 5,
        progressPct: 100,
        certificateId: 'PF-CERT-DSA101',
        completed: true
      }
    ],
    challenges: [
      {
        id: 'ch-1',
        title: 'Design a Student Skill-Gap SQL Schema + Top-3 Gap Query',
        skillName: 'PostgreSQL & SQL',
        difficulty: 'Intermediate',
        estimatedMins: 40,
        prompt: 'Create normalized tables `students`, `skills`, and `student_skills(student_id, skill_id, current_level, target_level)`. Write a single SQL query returning the top 3 skills with the largest `(target_level - current_level)` gap for a given student, breaking ties by priority weight.',
        hints: [
          'Use a JOIN between `student_skills` and `skills` rather than storing skill names redundantly.',
          'Compute `gap = target_level - current_level` in SELECT or ORDER BY and `LIMIT 3`.'
        ],
        acceptanceCriteria: [
          'Foreign keys with ON DELETE CASCADE',
          'Handles students who have not yet started a required skill (LEFT JOIN or default 0)',
          'Includes index on `(student_id, skill_id)`'
        ],
        completed: false
      },
      {
        id: 'ch-2',
        title: 'Build a Strict JSON Output Validator for AI Study Plans',
        skillName: 'Gemini API & Structured Prompting',
        difficulty: 'Intermediate',
        estimatedMins: 45,
        prompt: 'Write a Node/TypeScript function that calls an LLM to generate a 5-day study plan, validates the JSON schema (day, focusSkill, minutes <= dailyCap), and retries once with error feedback if parsing or total-hour bounds fail.',
        hints: [
          'Specify `responseMimeType: "application/json"` when calling Gemini.',
          'Sum `minutes` across tasks and verify against `dailyCap` programmatically—never trust model arithmetic.'
        ],
        acceptanceCriteria: [
          'Rejects malformed JSON or missing fields cleanly',
          'Enforces total weekly minutes <= student budget',
          'Gracefully falls back to deterministic plan on API failure'
        ],
        completed: false
      }
    ],
    projects: [
      {
        id: 'proj-1',
        title: 'CampusPulse AI — Syllabus & Past-Paper RAG Study Buddy',
        tagline: 'Upload college lecture PDFs & PYQs; get cited topic breakdowns, weak-area quizzes, and exam-week schedules.',
        difficulty: 'Goldilocks Match (92% Fit)',
        status: 'active',
        skillsGained: ['PostgreSQL & SQL', 'Gemini API & Structured Prompting', 'RAG & Vector Search'],
        whyThisProject: 'Solves a real campus pain point, forces you to learn SQL + RAG together, and stands out way more than a generic ChatGPT wrapper.',
        tasks: [
          { id: 'pt-1', title: 'Set up Express + PostgreSQL schema for courses, chunks & quiz attempts', done: true },
          { id: 'pt-2', title: 'Implement PDF text extraction + 500-token overlapping chunker', done: true },
          { id: 'pt-3', title: 'Integrate Gemini embeddings + cosine similarity retrieval with page citations', done: false },
          { id: 'pt-4', title: 'Build React citation viewer & adaptive 5-question quiz mode', done: false },
          { id: 'pt-5', title: 'Write crisp README with architecture diagram, GIF demo & deploy live URL', done: false }
        ],
        architectureSummary: 'React + Tailwind frontend -> Express REST API -> PostgreSQL (pgvector) + Gemini 2.5 Flash for grounded Q&A and structured quiz JSON.',
        resumeBullet: 'Built CampusPulse AI, a citation-grounded RAG study platform serving 120+ peer PDFs using PostgreSQL/pgvector and Gemini structured outputs, cutting exam revision prep time by ~40%.'
      },
      {
        id: 'proj-2',
        title: 'PR-Ready — GitHub Good-First-Issue Triage & Walkthrough Bot',
        tagline: 'Analyzes open-source repo issues, maps relevant files in the codebase, and drafts a contributor checklist.',
        difficulty: 'Stretch Build',
        status: 'idea',
        skillsGained: ['TypeScript & React', 'Git & Open Source', 'Node.js & REST APIs'],
        whyThisProject: 'Directly bridges your project work into real open-source contributions before 3rd-year internship season.',
        tasks: [
          { id: 'pt-21', title: 'Connect GitHub REST API to fetch issues labeled good-first-issue', done: false },
          { id: 'pt-22', title: 'Parse repo file tree and rank likely entry files with Gemini', done: false },
          { id: 'pt-23', title: 'Generate local setup & test-run checklist per issue', done: false }
        ],
        architectureSummary: 'React dashboard -> Express GitHub API proxy with caching -> Gemini repo-context summarizer.',
        resumeBullet: 'Engineered PR-Ready, an open-source onboarding assistant indexing GitHub repositories to generate file-level contribution maps for first-time contributors.'
      }
    ],
    openSource: [
      {
        id: 'os-1',
        repo: 'langchain-ai/langchainjs (or vercel/ai)',
        stack: 'TypeScript • AI SDKs',
        whyGoodForYou: 'Active documentation & provider example issues ideal for your first 2 PRs.',
        suggestedAction: 'Start with a small example fix or unit test PR in docs/examples.',
        bookmarked: true
      },
      {
        id: 'os-2',
        repo: 'calcom/cal.com',
        stack: 'TypeScript • React • Prisma • PostgreSQL',
        whyGoodForYou: 'Directly mirrors your full-stack + PostgreSQL roadmap.',
        suggestedAction: 'Filter `good first issue` and fix a UI validation or timezone edge case.',
        bookmarked: false
      },
      {
        id: 'os-3',
        repo: 'hoppscotch/hoppscotch',
        stack: 'TypeScript • REST/API Tooling',
        whyGoodForYou: 'Great way to learn production API testing and modular frontend architecture.',
        suggestedAction: 'Pick an accessibility or keyboard shortcut issue to learn the repo workflow.',
        bookmarked: false
      }
    ],
    githubChecklist: [
      { id: 'gh-1', label: 'Pin 3 quality projects with problem statement + architecture diagram (remove tutorial clones)', done: true },
      { id: 'gh-2', label: 'Add live deployed demo links & 30-second GIFs to top 2 READMEs', done: false },
      { id: 'gh-3', label: 'Maintain clean commit messages + automated lint/test GitHub Action', done: false },
      { id: 'gh-4', label: 'Land at least 2 merged PRs in external open-source repositories', done: false }
    ],
    weeklyPlan: {
      weekLabel: 'This Week (14 hrs budget)',
      focusTheme: 'Close SQL Gap + Ship RAG Retrieval in CampusPulse AI',
      days: [
        { id: 'd-1', day: 'Mon', block: 'Learn (Block 3)', task: 'Complete 6 PostgreSQL JOIN & aggregation drills on pgexercises', skill: 'PostgreSQL & SQL', minutes: 90, done: true },
        { id: 'd-2', day: 'Tue', block: 'Build (Block 4)', task: 'Implement Gemini embeddings + cosine similarity retrieval in CampusPulse AI', skill: 'RAG & Vector Search', minutes: 120, done: true },
        { id: 'd-3', day: 'Wed', block: 'Learn (Block 3)', task: 'Solve SQL Skill-Gap Schema challenge + 2 Sliding Window DSA problems', skill: 'DSA & Problem Solving', minutes: 105, done: false },
        { id: 'd-4', day: 'Thu', block: 'Build (Block 4)', task: 'Build React citation drawer showing exact PDF page source per answer', skill: 'TypeScript & React', minutes: 120, done: false },
        { id: 'd-5', day: 'Fri', block: 'Roadmap (Block 2)', task: 'Complete Google Cloud GenAI lab module + update milestone notes', skill: 'Gemini API & Structured Prompting', minutes: 90, done: false },
        { id: 'd-6', day: 'Sat', block: 'Build (Block 4)', task: 'Explore cal.com / vercel/ai good-first-issues & fork locally', skill: 'Git & Open Source', minutes: 150, done: false },
        { id: 'd-7', day: 'Sun', block: 'Agent Review (Block 8)', task: 'Weekly retro with Compass Agent: log progress & adjust next week hours', skill: 'Career Reflection', minutes: 60, done: false }
      ]
    },
    pendingDecisions: [
      {
        id: 'dec-1',
        title: 'Add Mid-Sem Exam Buffer (14 hrs -> 9 hrs/week for next 2 weeks)?',
        source: 'Proactive Agent Check-in',
        reason: 'Your profile notes mid-sem exams in 3 weeks. Keeping a 14 hr coding load risks burnout and broken streaks. I recommend temporarily shifting DSA & Open Source to light maintenance while keeping CampusPulse AI retrieval moving.',
        impactSummary: [
          'Weekly plan adjusts from 14h to 9h focused blocks',
          'Keeps Milestone 2 (SQL) and CampusPulse RAG retrieval on track',
          'Defers Open-Source PR sprint by 2 weeks without losing track fit'
        ],
        actionType: 'adjust_hours',
        payload: { weeklyHours: 9 },
        status: 'pending',
        createdAt: new Date().toISOString()
      },
      {
        id: 'dec-2',
        title: 'Prioritize "PostgreSQL & SQL" before adding another frontend framework?',
        source: 'Skill-Gap Analyzer',
        reason: 'Your React/TypeScript is already at 72/100, while PostgreSQL & SQL is at 38/100—blocking both your AI Systems track and Backend internship readiness.',
        impactSummary: [
          'Pins SQL Schema Challenge to Wednesday slot',
          'Unlocks CampusPulse AI pgvector persistence milestone',
          'Boosts Internship Readiness Score by ~9%'
        ],
        actionType: 'pin_skill_focus',
        payload: { skillId: 'sk-sql' },
        status: 'pending',
        createdAt: new Date().toISOString()
      }
    ],
    agentMessages: [
      {
        id: 'msg-1',
        role: 'assistant',
        timestamp: new Date().toISOString(),
        content: 'Welcome back, Aarav! You completed 2/7 blocks this week and already finished TypeScript/REST fundamentals. Right now your highest-leverage move is closing your **PostgreSQL & SQL gap (38 -> 80)** while wiring **RAG retrieval** into **CampusPulse AI**. I also queued 2 decisions for your approval—including an exam-week workload adjustment—so you stay in full control of your pace.'
      }
    ],
    discover: {
      stage: 'undergrad',
      eduLevel: 'btech',
      age: 19,
      interestsNote: 'I enjoy building interactive apps and AI tools, and want a high-growth tech career without getting lost in random tutorials.',
      answers: {
        bt_q1: 'second_year_unsure',
        bt_q2: 'ai_llm_workflows',
        bt_q3: 'need_projects',
        bt_q4: 'ai_fullstack',
        bt_q5: 'balanced_12_15'
      },
      questionBanks: {
        class10: [
          {
            id: 'c10_q1',
            question: 'Which Class 10 subjects genuinely make you lose track of time?',
            options: [
              { value: 'math_coding', label: 'Mathematics, logic puzzles & computer applications' },
              { value: 'physics_making', label: 'Physics, machines, robotics & how tech works' },
              { value: 'bio_health', label: 'Biology, human body & environmental science' },
              { value: 'commerce_money', label: 'Economics, business, finance & entrepreneurship' },
              { value: 'arts_design', label: 'Drawing, storytelling, social studies & visual design' }
            ]
          },
          {
            id: 'c10_q2',
            question: 'After 10th board exams, how do you feel about competitive entrance prep (JEE / NEET / CLAT / Design)?',
            options: [
              { value: 'intense_stem', label: 'Ready for structured PCM/PCB coaching & problem-solving' },
              { value: 'balanced_explore', label: 'Prefer balanced 11th–12th boards + hands-on skill projects' },
              { value: 'creative_portfolio', label: 'Excited about building a design/business/creative portfolio' }
            ]
          },
          {
            id: 'c10_q3',
            question: 'What kind of weekend activity feels like fun, not homework?',
            options: [
              { value: 'code_tinker', label: 'Coding mini-games in Python/Scratch or exploring AI tools' },
              { value: 'science_lab', label: 'Doing science experiments or watching medical/bio documentaries' },
              { value: 'business_sim', label: 'Tracking brands, stock-market sims, or organizing school events' },
              { value: 'visual_media', label: 'Editing videos, sketching UI screens, or designing posters' }
            ]
          },
          {
            id: 'c10_q4',
            question: 'Two years from now (Class 12), which career doors must stay wide open for you?',
            options: [
              { value: 'door_tech_ai', label: 'Software Engineering, AI, Robotics & Data Science' },
              { value: 'door_bio_med', label: 'Medicine, Biotechnology & Computational Healthcare' },
              { value: 'door_fintech_biz', label: 'FinTech, Business Analytics, Economics & Management' },
              { value: 'door_ux_media', label: 'UI/UX Product Design, Psychology & Digital Media' }
            ]
          },
          {
            id: 'c10_q5',
            question: 'Outside school classes, how much daily focus time feels sustainable right now?',
            options: [
              { value: 'steady_1hr', label: '45–60 mins/day exploring interests calmly' },
              { value: 'focused_2hr', label: '2–3 hrs/day building strong foundation for 11th–12th' },
              { value: 'weekend_sprint', label: 'Light weekdays + deeper exploration on weekends' }
            ]
          }
        ],
        class12: [
          {
            id: 'c12_q1',
            question: 'Which Intermediate (11th–12th) stream are you completing or finished?',
            options: [
              { value: 'mpc_pcm', label: 'MPC / PCM (Mathematics, Physics, Chemistry)' },
              { value: 'bipc_pcb', label: 'BiPC / PCB (Biology, Physics, Chemistry)' },
              { value: 'mec_commerce_math', label: 'MEC / Commerce with Applied Mathematics' },
              { value: 'cec_humanities', label: 'CEC / Humanities / Arts / Design' }
            ]
          },
          {
            id: 'c12_q2',
            question: 'What matters most when picking your 3-to-4 year college degree?',
            options: [
              { value: 'high_growth_tech', label: 'Fast entry into AI, Software & Engineering internships' },
              { value: 'deep_data_research', label: 'Strong Math, Statistics, Data Science & Research depth' },
              { value: 'human_ux_design', label: 'Creative Product Design, UX & Human-AI Interaction' },
              { value: 'fintech_strategy', label: 'FinTech, Business Analytics & Startup Leadership' }
            ]
          },
          {
            id: 'c12_q3',
            question: 'Which first-year college lab or club project sounds most exciting?',
            options: [
              { value: 'build_ai_apps', label: 'Building full-stack web apps & helpful AI bots' },
              { value: 'analyze_data_ml', label: 'Training Python data models on sports, health, or finance datasets' },
              { value: 'prototype_figma', label: 'Designing sleek app prototypes in Figma & testing with users' },
              { value: 'cloud_hardware', label: 'Setting up Linux servers, IoT hardware, or cloud security labs' }
            ]
          },
          {
            id: 'c12_q4',
            question: 'Which degree pathway matches your current exam & admission reality?',
            options: [
              { value: 'btech_engg', label: 'B.Tech / B.E. (CSE, AI & ML, IT, or ECE)' },
              { value: 'bs_bca_data', label: 'B.S. Data Science / B.Sc CS / BCA with strong portfolio' },
              { value: 'bdes_bba', label: 'B.Des (Interaction/UX) or BBA (FinTech & Analytics)' }
            ]
          },
          {
            id: 'c12_q5',
            question: 'By the end of your 2nd year in college, what win would make you proudest?',
            options: [
              { value: 'win_hackathon', label: 'Winning a hackathon & shipping 2 deployed AI/web products' },
              { value: 'win_research', label: 'Publishing an ML/Bio/Data project or earning a research fellowship' },
              { value: 'win_product', label: 'Leading a college product/design team & landing a summer internship' }
            ]
          }
        ],
        btech: [
          {
            id: 'bt_q1',
            question: 'Which B.Tech stage & coding comfort describes you best right now?',
            options: [
              { value: 'first_year_basics', label: '1st Year — learning my first language & exploring tracks' },
              { value: 'second_year_unsure', label: '2nd Year — know basics, unsure which specialization to lock in' },
              { value: 'third_year_urgent', label: '3rd Year — urgent internship, DSA & flagship project prep' },
              { value: 'non_cse_pivot', label: 'ECE / Mech / Civil — pivoting into software or AI engineering' }
            ]
          },
          {
            id: 'bt_q2',
            question: 'In a 4-person college hackathon team, which role do you naturally grab?',
            options: [
              { value: 'ai_llm_workflows', label: 'AI / LLM integration, RAG pipelines & prompt engineering' },
              { value: 'backend_apis', label: 'Backend APIs, PostgreSQL databases & system logic' },
              { value: 'frontend_ux', label: 'React UI, interactive polish & product flow' },
              { value: 'cloud_devops', label: 'Docker, cloud deployment, performance & security' }
            ]
          },
          {
            id: 'bt_q3',
            question: 'What is blocking you most from feeling internship-ready right now?',
            options: [
              { value: 'need_projects', label: 'Too many tutorials, not enough standout deployed projects' },
              { value: 'sql_backend_gap', label: 'Weak SQL, backend architecture, or real database experience' },
              { value: 'dsa_oa_gap', label: 'Need structured DSA & Online Assessment (OA) consistency' },
              { value: 'github_oss_gap', label: 'Want real GitHub workflow & Open-Source PR experience' }
            ]
          },
          {
            id: 'bt_q4',
            question: 'Which engineering track excites you most for your next internship?',
            options: [
              { value: 'ai_fullstack', label: 'AI Systems & Full-Stack Engineering' },
              { value: 'backend_cloud', label: 'Backend, Distributed Systems & Cloud Engineering' },
              { value: 'applied_ml', label: 'Applied ML, Python & Data Engineering' },
              { value: 'design_eng', label: 'AI Product & Frontend Design Engineering' }
            ]
          },
          {
            id: 'bt_q5',
            question: 'How many focused hours/week can you realistically protect alongside college exams?',
            options: [
              { value: 'steady_6_8', label: '6–8 hrs/week (exam-safe consistent progress)' },
              { value: 'balanced_12_15', label: '12–15 hrs/week (balanced upskilling + project sprints)' },
              { value: 'sprint_18_plus', label: '18+ hrs/week (intensive internship preparation)' }
            ]
          }
        ],
        other: [
          {
            id: 'ot_q1',
            question: 'Which degree or learning path are you currently pursuing?',
            options: [
              { value: 'bca_bsc_cs', label: 'BCA / B.Sc Computer Science or IT' },
              { value: 'bba_bcom_eco', label: 'BBA / B.Com / Economics / Management' },
              { value: 'bdes_ba_media', label: 'B.Des / BA / Psychology / Media & Communication' },
              { value: 'diploma_self', label: 'Polytechnic Diploma / Bootcamp / Self-Taught' }
            ]
          },
          {
            id: 'ot_q2',
            question: 'How do you want your degree to connect with modern AI & tech careers?',
            options: [
              { value: 'software_ai_dev', label: 'Full-Stack Software & AI App Development' },
              { value: 'data_bi_analytics', label: 'Data Analytics, SQL Dashboards & Business Intelligence' },
              { value: 'ux_product_design', label: 'UI/UX Product Design & AI Interface Prototyping' },
              { value: 'fintech_pm', label: 'Product Management, Growth & FinTech Operations' }
            ]
          },
          {
            id: 'ot_q3',
            question: 'How comfortable are you with writing code today?',
            options: [
              { value: 'coding_comfortable', label: 'Comfortable — already building small web apps or Python scripts' },
              { value: 'coding_beginner', label: 'Beginner — learning logic, SQL, or JavaScript step by step' },
              { value: 'nocode_strategy', label: 'Prefer design, analytics tools, or product strategy over heavy coding' }
            ]
          },
          {
            id: 'ot_q4',
            question: 'What will give your profile the strongest edge alongside non-B.Tech degrees?',
            options: [
              { value: 'edge_live_projects', label: '2–3 deployed portfolio projects with real users & GitHub proof' },
              { value: 'edge_data_cases', label: 'SQL + Python case studies solving real business problems' },
              { value: 'edge_design_oss', label: 'Polished UX case studies or Open-Source contributions' }
            ]
          },
          {
            id: 'ot_q5',
            question: 'What is your top 6-month goal?',
            options: [
              { value: 'goal_first_intern', label: 'Land my first internship or paid freelance project' },
              { value: 'goal_skill_stack', label: 'Master one job-ready skill stack from zero confusion' },
              { value: 'goal_switch_tech', label: 'Bridge cleanly from a non-engineering degree into tech/AI' }
            ]
          }
        ]
      },
      recommendations: [
        {
          id: 'rec-1',
          title: 'AI Systems & Full-Stack Engineer',
          matchScore: 94,
          stagePath: 'B.Tech CSE / IT / Data Science (or PCM -> CS)',
          whyFit: 'Combines your hands-on product building drive with strong math/logic and excitement for Generative AI.',
          starterSkills: ['TypeScript & React', 'PostgreSQL & SQL', 'Gemini API & RAG'],
          outlook: 'Very High Growth (2026–2030)',
          mappedTrackId: 'ai-fullstack'
        },
        {
          id: 'rec-2',
          title: 'Backend & Distributed Cloud Architect',
          matchScore: 86,
          stagePath: 'B.Tech CSE / ECE • Cloud & Systems Track',
          whyFit: 'Great match if you enjoy scalable APIs, reliability engineering, and clean system architecture.',
          starterSkills: ['Node.js / Go', 'PostgreSQL & Redis', 'Docker & Cloud'],
          outlook: 'High Demand across SaaS & Fintech',
          mappedTrackId: 'backend-cloud'
        },
        {
          id: 'rec-3',
          title: 'Applied ML & Data Engineer',
          matchScore: 80,
          stagePath: 'B.Tech / BS-MS Data Science • Python & ML Track',
          whyFit: 'Ideal if you want deeper statistical modeling, evaluation pipelines, and domain AI research.',
          starterSkills: ['Python & FastAPI', 'Pandas & SQL', 'Model Evaluation'],
          outlook: 'Strong Demand in AI Labs & Healthcare/Fintech',
          mappedTrackId: 'applied-ml'
        }
      ],
      catalog: {
        class10: [
          {
            id: 'c10-pcm',
            name: 'Science (PCM + Computer Science)',
            bestFor: 'Students curious about coding, AI, engineering, robotics, or quantitative finance.',
            subjects: ['Physics', 'Chemistry', 'Mathematics', 'Python / CS'],
            nextDegrees: ['B.Tech CSE / AI & DS', 'BS Data Science', 'B.Arch / Robotics'],
            aiOutlook: 'Opens the widest set of engineering, AI, and product careers.'
          },
          {
            id: 'c10-pcb',
            name: 'Science (PCB + Biotech / Math Optional)',
            bestFor: 'Students drawn to medicine, genetics, bioinformatics, or health-tech.',
            subjects: ['Physics', 'Chemistry', 'Biology', 'Biotechnology / Applied Math'],
            nextDegrees: ['MBBS / BDS', 'B.Tech Bioinformatics', 'B.Sc Computational Biology'],
            aiOutlook: 'AI-driven drug discovery and computational health are exploding.'
          },
          {
            id: 'c10-comm',
            name: 'Commerce + Applied Mathematics',
            bestFor: 'Future FinTech builders, business analysts, product managers, and founders.',
            subjects: ['Accountancy', 'Economics', 'Business Studies', 'Applied Math / IP'],
            nextDegrees: ['BBA Analytics / FinTech', 'B.Com (Hons) + CFA', 'BA Economics'],
            aiOutlook: 'Keeping Math unlocked opens FinTech, Quant, and Data Analytics.'
          },
          {
            id: 'c10-arts',
            name: 'Humanities / Arts + Design & Media',
            bestFor: 'Creative thinkers interested in UI/UX design, psychology, tech policy, or media.',
            subjects: ['Psychology', 'Economics / Sociology', 'Design / Fine Arts', 'Computer Applications'],
            nextDegrees: ['B.Des (UI/UX & Product)', 'BA Psychology + HCI', 'Digital Media & Law'],
            aiOutlook: 'Human-AI interaction, UX, and AI ethics need strong humanities voices.'
          }
        ],
        class12: [
          {
            id: 'c12-btech',
            name: 'B.Tech / B.E. in CSE, AI & ML, or IT',
            bestFor: 'Hands-on builders aiming for Software Engineering, AI Systems, or Cloud roles.',
            subjects: ['DSA & OS', 'DBMS & Networks', 'Machine Learning', 'Full-Stack Labs'],
            nextDegrees: ['Software / AI Internships', 'MS / M.Tech', 'Tech Startups'],
            aiOutlook: 'Highest placement volume when paired with real GitHub projects.'
          },
          {
            id: 'c12-ds',
            name: 'B.S. / Integrated M.Sc in Data Science & AI',
            bestFor: 'Math-loving students targeting ML research, analytics, or quantitative roles.',
            subjects: ['Linear Algebra', 'Probability & Stats', 'Python & SQL', 'Deep Learning'],
            nextDegrees: ['Applied ML Engineer', 'Data Scientist', 'Research Fellowships'],
            aiOutlook: 'Deep foundations stand out as generic no-code tools commoditize.'
          },
          {
            id: 'c12-bdes',
            name: 'B.Des in Product / Interaction Design (UX)',
            bestFor: 'Visual problem-solvers who love shaping how humans use AI & digital apps.',
            subjects: ['Design Thinking', 'Figma & Prototyping', 'User Research', 'Front-end Basics'],
            nextDegrees: ['Product Designer', 'AI UX Specialist', 'Design Engineer'],
            aiOutlook: 'AI-native interfaces require skilled interaction and systems designers.'
          },
          {
            id: 'c12-bba',
            name: 'BBA / B.Sc in FinTech, Economics & Business Analytics',
            bestFor: 'Students bridging business strategy, finance, and data-driven decision making.',
            subjects: ['Financial Modeling', 'SQL & BI Tools', 'Product Strategy', 'Economics'],
            nextDegrees: ['Product Analyst', 'FinTech Associate', 'Associate Product Manager'],
            aiOutlook: 'AI literacy + domain business sense commands strong starting packages.'
          }
        ],
        emerging: [
          {
            id: 'em-ai-eng',
            name: 'AI Systems & Agentic Workflow Engineer',
            demand: 'Surging • 2026–2030',
            summary: 'Designs reliable LLM apps, RAG pipelines, tool-using agents, and evaluation harnesses.',
            starterSkills: ['TypeScript / Python', 'Gemini API & Structured Outputs', 'PostgreSQL & Vector Search'],
            mappedTrackId: 'ai-fullstack'
          },
          {
            id: 'em-cloud-sec',
            name: 'Cloud Reliability & AI Security Engineer',
            demand: 'High • Enterprise Critical',
            summary: 'Secures APIs, cloud workloads, prompt-injection defenses, and distributed infrastructure.',
            starterSkills: ['Linux & Networking', 'Node.js / Go', 'Docker, IAM & Observability'],
            mappedTrackId: 'backend-cloud'
          },
          {
            id: 'em-bio-ai',
            name: 'Computational Biology & Health AI Analyst',
            demand: 'Emerging • DeepTech',
            summary: 'Applies Python, statistics, and ML models to genomics, diagnostics, and clinical data.',
            starterSkills: ['Python & Pandas', 'Biostatistics', 'FastAPI & ML Evaluation'],
            mappedTrackId: 'applied-ml'
          },
          {
            id: 'em-design-eng',
            name: 'AI Product & Design Engineer',
            demand: 'High • Product Startups',
            summary: 'Bridges UI/UX prototyping and frontend engineering to craft fluid, human-in-the-loop AI interfaces.',
            starterSkills: ['React & Tailwind', 'Interaction Design', 'Streaming LLM UX'],
            mappedTrackId: 'ai-fullstack'
          }
        ]
      }
    },
    opportunities: [
      {
        id: 'opp-1',
        type: 'Internship',
        title: 'Full-Stack & AI Product Engineering Intern',
        company: 'Kinetix Labs',
        location: 'Remote / Bengaluru',
        compensation: '₹25,000 / month + PPO',
        deadline: '2026-12-28',
        eligibility: '2nd / 3rd Year B.Tech, BCA, B.Sc CS',
        requiredSkills: ['TypeScript & React', 'Node.js & REST APIs', 'PostgreSQL & SQL'],
        matchScore: 88,
        bookmarked: true,
        applicationStatus: 'not_applied',
        appliedAt: null,
        notes: 'Strong React + Node fit; finish SQL gap drill before technical round.'
      },
      {
        id: 'opp-2',
        type: 'Hackathon',
        title: 'BuildWithAI National Student Buildathon',
        company: 'Google Developer Groups & Partners',
        location: 'Online + Bengaluru Finale',
        compensation: '₹3,00,000 Prize Pool + Cloud Credits',
        deadline: '2026-12-20',
        eligibility: 'Open to Class 11–12 & College Students (Teams 1–4)',
        requiredSkills: ['Gemini API & Structured Prompting', 'TypeScript & React'],
        matchScore: 94,
        bookmarked: true,
        applicationStatus: 'applied',
        appliedAt: '2026-12-01T10:00:00.000Z',
        notes: 'Submit CampusPulse AI or PathForge prototype.'
      },
      {
        id: 'opp-3',
        type: 'Internship',
        title: 'Backend & Data Engineering Intern',
        company: 'FinStack Cloud',
        location: 'Hyderabad (Hybrid)',
        compensation: '₹30,000 / month',
        deadline: '2027-01-10',
        eligibility: '2nd / 3rd Year Undergrads • Strong SQL & APIs',
        requiredSkills: ['PostgreSQL & SQL', 'Node.js & REST APIs', 'DSA & Problem Solving'],
        matchScore: 76,
        bookmarked: false,
        applicationStatus: 'not_applied',
        appliedAt: null,
        notes: 'Boost PostgreSQL & SQL above 65% to maximize shortlist odds.'
      },
      {
        id: 'opp-4',
        type: 'Fellowship',
        title: 'Open-Source Summer Contributor Fellowship',
        company: 'FOSS India Foundation',
        location: 'Remote',
        compensation: '₹40,000 Grant + Mentorship',
        deadline: '2027-01-18',
        eligibility: 'Students with 2+ merged Open-Source PRs',
        requiredSkills: ['Git, Testing & Open Source', 'TypeScript & React'],
        matchScore: 82,
        bookmarked: false,
        applicationStatus: 'not_applied',
        appliedAt: null,
        notes: 'Complete 2 PRs from Block 4 Open-Source tab before applying.'
      },
      {
        id: 'opp-5',
        type: 'Scholarship',
        title: 'Young Innovators STEM & AI Scholarship',
        company: 'FutureFounders Trust',
        location: 'Pan-India',
        compensation: '₹50,000 Tuition + Laptop Grant',
        deadline: '2027-01-05',
        eligibility: 'Class 10, Intermediate & 1st–2nd Year College Students',
        requiredSkills: ['Project Portfolio', 'Problem Solving'],
        matchScore: 91,
        bookmarked: false,
        applicationStatus: 'not_applied',
        appliedAt: null,
        notes: 'Requires 1 working student project + career statement.'
      }
    ],
    resume: {
      headline: 'Aspiring AI Systems & Full-Stack Engineer | Building Citation-Grounded Web Apps',
      summary: 'Hands-on computer science student focused on TypeScript, React, Node.js, PostgreSQL, and Gemini structured AI workflows. Passionate about shipping practical student tools and open-source contributions.',
      education: 'B.Tech in Computer Science & Engineering (2024–2028)',
      githubUrl: 'https://github.com/student-builder',
      linkedinUrl: 'https://linkedin.com/in/student-builder',
      portfolioUrl: 'https://pathforge-portfolio.vercel.app',
      atsScore: 78,
      lastTailoredFor: 'Full-Stack & AI Product Engineering Intern',
      tailoredSuggestions: [
        'Quantify CampusPulse AI impact (~40% faster exam revision, 120+ peer PDFs indexed).',
        'Highlight PostgreSQL indexing & schema design once Milestone 2 is checked off.',
        'Include live demo link and GitHub PR count at the top of your Projects section.'
      ]
    },
    mockInterviews: [
      {
        id: 'mi-1',
        role: 'Full-Stack & AI Product Engineering Intern',
        question: 'Walk me through a project where you connected a frontend, database, and AI model—what broke and how did you handle reliability?',
        userAnswer: '',
        feedback: null,
        score: null,
        createdAt: new Date().toISOString()
      }
    ]
  };
}
