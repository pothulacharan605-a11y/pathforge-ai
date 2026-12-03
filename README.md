# PathForge AI — Full-Stack Student Career & Learning Platform

**PathForge AI** is a full-stack career discovery, learning, internship, and personal AI career companion platform connecting all 8 building blocks:

- **Email ID & Password + Continue with Google Authentication** (`server/db.js`, `client/src/components/LoginInterface.jsx`) with salted `scrypt` password hashing and signed session tokens.
- **Interactive Student ID & Age/Grade-Specific Career Assessment (Block 1)** (`OnboardingExperience.jsx`, `DiscoverView.jsx`) with an animated avatar forging your personalized path.
- **Career Roadmap & Alternative Pathways (Block 2)** (`RoadmapView.jsx`).
- **Courses, Lesson Progress, Certificates & Coding Challenges (Block 3)** (`UpskillView.jsx`).
- **AI Project Architect, GitHub Portfolio & Open Source (Block 4)** (`ProjectsView.jsx`).
- **Internships, Hackathons, Scholarships & Application Tracker (Blocks 5 & 7)** (`OpportunitiesView.jsx`).
- **AI Resume Builder & Mock Interview Simulator (Block 6)** (`IdentityView.jsx`).
- **Floating Cursor-Tracking Robot AI Agent with Decision Gates (Block 8)** (`FloatingRobotAgent.jsx`).

## Backend & Database Configuration

All AI keys and database credentials are managed strictly on the **backend** (`server/.env`):

```env
PORT=3001
AUTH_SECRET=your-secret-key
GEMINI_API_KEY=your-gemini-api-key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
```

Run [supabase/schema.sql](supabase/schema.sql) in your Supabase SQL Editor to store `users`, `student_workspaces`, and `career_assessments` in PostgreSQL.

## Deploying to Vercel (`*.vercel.app`)

This repository includes [vercel.json](vercel.json) and [api/index.js](api/index.js) so both the React frontend and Express API deploy directly to Vercel:

```bash
npx vercel --prod
```

Add `AUTH_SECRET`, `GEMINI_API_KEY`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY` under **Project Settings -> Environment Variables** in Vercel.
