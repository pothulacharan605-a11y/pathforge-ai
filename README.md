# PathForge AI — Full-Stack Student Career & Learning Platform

**PathForge AI** is a full-stack career discovery, learning, internship, and personal AI career companion platform connecting all 8 building blocks:

- **Sign In, Sign Up & Google OAuth 2.0** (`server/db.js`, `client/src/components/LoginInterface.jsx`) with salted `scrypt` password hashing and signed session tokens.
- **Interactive Student ID & Age/Grade-Specific Career Assessment (Block 1)** (`OnboardingExperience.jsx`, `DiscoverView.jsx`) with an animated avatar forging your personalized path.
- **Career Roadmap & Alternative Pathways (Block 2)** (`RoadmapView.jsx`).
- **Courses, Lesson Progress, Certificates & Coding Challenges (Block 3)** (`UpskillView.jsx`).
- **AI Project Architect, GitHub Portfolio & Open Source (Block 4)** (`ProjectsView.jsx`).
- **Internships, Hackathons, Scholarships & Application Tracker (Blocks 5 & 7)** (`OpportunitiesView.jsx`).
- **AI Resume Builder & Mock Interview Simulator (Block 6)** (`IdentityView.jsx`).
- **Floating Cursor-Tracking Robot AI Agent with Decision Gates (Block 8)** (`FloatingRobotAgent.jsx`).

## Backend Environment Variables (`server/.env` & Vercel)

All credentials live strictly on the backend (`server/.env` locally or **Vercel → Project Settings → Environment Variables**):

```env
PORT=3001
AUTH_SECRET=your-secret-key

# 1. Gemini AI
GEMINI_API_KEY=your-gemini-api-key

# 2. Supabase Postgres Database (run supabase/schema.sql in SQL Editor)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# 3. Direct Google OAuth 2.0 ("Sign in with Google")
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
```

## Deploying to Vercel (`*.vercel.app`)

This repository includes [vercel.json](vercel.json) and [api/index.js](api/index.js) so both the React frontend and Express API deploy directly to Vercel:

```bash
npx vercel --prod
```
