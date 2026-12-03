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

Add these environment variables under **Project Settings -> Environment Variables** in Vercel:

- `AUTH_SECRET` — random 32+ char secret for signing session tokens
- `GEMINI_API_KEY` — *(optional)* for live Gemini 2.5 Flash AI responses
- `SUPABASE_URL` & `SUPABASE_SERVICE_ROLE_KEY` — *(optional)* for Supabase Postgres persistence (after running [supabase/schema.sql](supabase/schema.sql))
- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` — *(optional)* enables official Google/Gmail OAuth 2.0 (`/api/auth/google/callback` on your Vercel domain)
- `SMTP_USER` & `SMTP_PASS` (e.g. Gmail App Password) or `RESEND_API_KEY` — sends private 6-digit one-time verification OTP emails to users' Gmail inboxes on Sign Up (never displayed in the UI)
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, & `TWILIO_FROM_NUMBER` — *(optional)* sends private 6-digit OTP via SMS when the user enters a phone number on Sign Up

