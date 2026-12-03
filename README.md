# PathForge AI — Personal AI Career Companion

**PathForge AI** is an interactive, stateful AI career companion that guides students step by step—from *"After Class 10, what should I do?"* and *"After Intermediate, which degree?"* to *"In college, which skills, projects, and paths lead to my first job?"*.

Instead of acting as another job portal or generic chatbot, PathForge AI connects **Block 1 (Discover & Choose Your Career)**, **Block 2 (Career Roadmap)**, **Block 3 (Learn & Upskill)**, and **Block 4 (Build & Showcase)** through **Block 8 (Personal AI Career Agent with Human-in-the-Loop Decision Gates)**.

## Key Features

- **Cinematic Intro & Faceless Student ID Onboarding (`client/src/components/OnboardingExperience.jsx`, `FacelessStudentAvatar.jsx`)**:
  - Animated constellation intro raising the core student questions (*After Class 10? In Intermediate? In College?*).
  - Interactive **Faceless Student Avatar** whose outfit and hanging **Student ID Card** transform live across **Class 10**, **Intermediate (12th)**, **B.Tech**, or **Any Custom Degree**.
  - Stepped aptitude & curiosity queries that generate personalized AI career recommendations before entering the dashboard.
- **Block 1 — Discover & Choose Your Career (`client/src/components/DiscoverView.jsx`)**:
  - Stage-aware career & stream matcher (`POST /api/discover/assess`) and explorer for Class 10 streams, Class 12 degrees, and 2026–2030 emerging careers.
- **Block 8 — Personal AI Career Agent & Decision Gates (`server/gemini.js`, `client/src/components/AgentSidebar.jsx`)**:
  - Reads live student progress across roadmap milestones, skill gaps, and project tasks.
  - Generates personalized 7-day weekly career action plans (`POST /api/agent/weekly-plan`).
  - Uses **Human-in-the-Loop Decision Gates** (`POST /api/agent/decisions/:id/resolve`) so students review impact previews and approve major changes (track switches, workload adjustments, career targets).
  - Supports **Live Gemini 2.5 Flash** (`GEMINI_API_KEY` in `server/.env` or in-app Settings) plus an automatic **Smart Demo AI** fallback.
- **Block 2 — Career Roadmap (`RoadmapView.jsx`)**: Short/Mid/Long-term milestones, certifications, and Alternative Pathways comparison.
- **Block 3 — Learn & Upskill (`UpskillView.jsx`)**: Live Skill-Gap Diagnostic sliders, curated resources, and practical coding challenges (`POST /api/agent/challenge`).
- **Block 4 — Build & Showcase (`ProjectsView.jsx`)**: AI Project Architect (`POST /api/agent/project-plan`), sprint checklists, resume bullets, GitHub checklist, and open-source repo matches.

## Running Locally

```bash
npm run install:all
npm run build
npm start
```

Open `http://localhost:3001`. To enable Live Gemini 2.5 Flash responses, add `GEMINI_API_KEY=...` in `server/.env` or paste your key in the in-app **Settings** modal.

## Connecting Supabase (Database + Google OAuth)

1. Create a free Supabase project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** in your Supabase dashboard and run [supabase/schema.sql](supabase/schema.sql) to create `student_workspaces` and `career_assessments`.
3. Add your project credentials in `server/.env` (see `server/.env.example`):
   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```
   Or paste your Supabase URL & Key directly inside the **Settings -> Supabase Database Sync** panel in the UI and click **Test Connection**.
4. *(Optional for live Google OAuth)* Enable **Google** under **Authentication -> Providers** in Supabase and set `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` in `client/.env` (or Settings).

