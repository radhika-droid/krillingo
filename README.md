# Krillingo — Joyful Gamified Language Learning

**Krillingo** is a full-stack, gamified language-learning web application inspired by Duolingo's tactile micro-learning experience and centered around an original oceanic explorer mascot, **Kriko**. Learners progress through structured courses, thematic units, and interactive multi-modal lessons with real-time explanations, audio pronunciation, XP, timezone-aware daily streaks, hearts, quests, achievements, a Gem shop, and weekly leagues.

---

## 1. Project Introduction

- **What is Krillingo?** A complete multi-page React + TypeScript language-learning platform covering onboarding, course switching, a serpentine learning path, a 6-format interactive lesson engine, idempotent completion rewards, and social/gamification loops.
- **What problem does it solve?** Traditional self-study language tools overwhelm beginners with dense grammar tables and passive flashcards, leading to rapid drop-off. Krillingo lowers the activation barrier with 3-minute micro-lessons, active sentence construction, immediate corrective feedback, and daily habit anchors.
- **Inspiration:** Modeled on the product UX of [Duolingo](https://www.duolingo.com/learn) and interactive lesson flows demonstrated in open-source clones like [react-duolingo-clone](https://react-duolingo-clone.vercel.app/lesson), reimagined with an original green-and-coral Krillingo brand identity and strengthened with server-grade idempotency and multi-course depth.

---

## 2. Product Thinking

- **Why a gamified experience?** Language fluency takes months, whereas human motivation runs on immediate feedback loops. XP, league rankings, and milestone badges turn invisible daily study into tangible forward motion.
- **Why short lessons?** 5-question lessons take ~3 minutes, eliminating the "I don't have an hour to study today" excuse.
- **Why a linear learning path?** A serpentine unit track removes decision paralysis—learners always know the exact next step while retaining freedom to review completed lessons or read Unit Guidebooks.
- **Why XP, streaks, and hearts?** XP rewards effort and accuracy bonuses; timezone-aware streaks (paired with Streak Freezes) encourage daily spaced retrieval; Hearts discourage blind guessing and reward careful recall.

---

## 3. Engineering Decisions

| Layer | Choice | Rationale |
|---|---|---|
| **Frontend** | React 19, TypeScript, Vite | Strict type safety, fast HMR, clean component composition, zero-runtime CSS overhead |
| **Styling & UI** | Tailwind CSS v4 + Custom Tokens + Lucide Icons + Custom SVG Mascot | Tactile 3D button lips, responsive 3-column desktop / mobile bottom-bar layout, original Kriko vector artwork |
| **Routing & Forms** | React Router v7 + React Hook Form + Zod | Protected routes, deep-linkable units/lessons/results, schema-validated forms |
| **State Management** | TanStack Query + Zustand | Clear separation between persisted server/repository state (Query) and ephemeral quiz/modal state (Zustand) |
| **Backend & DB** | Supabase (Auth + PostgreSQL + RLS + RPC) + Isolated Demo Persistence Mode | Row-Level Security isolates user rows; atomic `complete_lesson_attempt` RPC guarantees idempotent XP/streak updates; isolated `DemoRepository` (`localStorage`) enables immediate local/preview evaluation without credentials |
| **Audio & Accessibility** | Web Speech API (`speechSynthesis`) + Web Audio API chimes + native `<dialog>` | Zero-cost target-language pronunciation with transcript fallback; accessible top-layer modals and keyboard shortcuts (`1–4`) informed by Modern Web Guidance |
| **Testing** | Vitest + React Testing Library + Playwright | Unit tests for normalization/streaks/idempotency, component tests, and full Chromium E2E + screenshot verification |

---

## 4. Implemented Features

### Dual-Mode Persistence (Live Supabase + Demo Persistence Mode)
- When `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured, `SupabaseRepository` connects to Supabase Auth and PostgreSQL (migrations under `supabase/migrations/`).
- When credentials are omitted, the app automatically runs in **clearly badged Demo Persistence Mode** (`DemoRepository`), persisting user accounts, onboarding preferences, active courses, lesson completions, XP, hearts, streaks, claimed quests, achievements, and leaderboard standings across browser refreshes via `localStorage`.

### Feature Inventory
- **Public & Onboarding:** Landing page (`/`), Login (`/login` with quick demo login), Registration (`/register`), 3-step Onboarding (`/onboarding`), Course Directory (`/courses`) with 4 playable courses (**Spanish Foundations** — 3 units / 12 lessons, **French Essentials** — 2 units / 6 lessons, **Japanese Starter**, **German Basics**).
- **Dashboard & Path:** 3-column `/learn` dashboard with persistent sidebar (bottom nav on mobile), course progress summary, color-coded Unit banners, serpentine lesson nodes (`completed`, `active`, `locked`), interactive node popovers, and Unit Guidebooks (`/learn/unit/:unitId`).
- **6-Mode Interactive Lesson Engine (`/lesson/:lessonId`):**
  1. Multiple Choice (with keyboard shortcuts `1–4`)
  2. Word Bank Sentence Builder
  3. Typed Translation (punctuation/case-tolerant normalization + accepted variants)
  4. Fill in the Blank
  5. Matching Pairs
  6. Listening Comprehension (Web Speech TTS + slow playback + transcript toggle)
- **Idempotent Completion & Gamification:**
  - `/lesson/:lessonId/result` awards base XP + accuracy bonus + Gems + timezone-aware streak updates once per `attemptId` UUID (refreshing never duplicates XP).
  - Weekly Leaderboard (`/leaderboard`), Daily & Weekly Quests (`/quests` with Gem claiming), Achievements (`/achievements`), Gem Shop (`/shop` for Heart Refills & Streak Freezes), Profile (`/profile`), and Settings (`/settings`).

---

## 5. Screenshots

| Landing Page | Login |
|---|---|
| ![Krillingo Landing](docs/screenshots/landing.png) | ![Krillingo Login](docs/screenshots/login.png) |

| Learning Dashboard | Lesson Engine |
|---|---|
| ![Krillingo Dashboard](docs/screenshots/dashboard.png) | ![Krillingo Lesson](docs/screenshots/lesson.png) |

| Correct Answer Feedback | Incorrect Answer Feedback |
|---|---|
| ![Correct Feedback](docs/screenshots/correct-answer.png) | ![Incorrect Feedback](docs/screenshots/incorrect-answer.png) |

| Lesson Results | Weekly Leaderboard |
|---|---|
| ![Lesson Results](docs/screenshots/results.png) | ![Weekly Leaderboard](docs/screenshots/leaderboard.png) |

| Learner Profile | Mobile Responsive Dashboard |
|---|---|
| ![Learner Profile](docs/screenshots/profile.png) | ![Mobile Dashboard](docs/screenshots/mobile-dashboard.png) |

---

## 6. Architecture & Documentation

- [Product Research & Discovery](docs/RESEARCH.md)
- [Product Requirements Document (PRD)](docs/PRD.md)
- [Design System](docs/DESIGN_SYSTEM.md)
- [High-Level Design (HLD)](docs/HLD.md)
- [Low-Level Design (LLD)](docs/LLD.md)
- [Database Schema & Migrations](docs/DATABASE_SCHEMA.md)
- [Testing Strategy & QA](docs/TESTING.md)

---

## 7. Setup Instructions

### Prerequisites
- Node.js 20+ (verified on Node v25.9.0) and npm 10+

### 1. Install Dependencies
```bash
git clone <your-repo-url> krillingo
cd krillingo
npm install
```

### 2. Configure Environment (Optional for Demo Mode)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Leave `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` empty to run in **Demo Persistence Mode**, or supply your Supabase project keys.

### 3. Database Setup (When Using Supabase)
Run the SQL migrations in order in your Supabase SQL editor (or via Supabase CLI):
1. `supabase/migrations/202612120001_initial_schema.sql`
2. `supabase/migrations/202612120002_rls_and_rpcs.sql`
3. `supabase/seed.sql`

### 4. Run Locally
```bash
npm run dev
```

### 5. Run Verification Suite
```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

---

## 8. Deployment

- `vercel.json` is configured with SPA fallback rewrites so deep routes (`/learn`, `/learn/unit/:unitId`, `/lesson/:lessonId/result`) resolve cleanly on Vercel.
- Live deployment to a hosting account or pushing to a remote GitHub repository was intentionally left unexecuted because no remote repository URL or Vercel/GitHub account credentials were provided in this environment.

---

## 9. Product Thinking and Engineering Philosophy

Krillingo was built around one guiding constraint: **every screen should feel connected to a single coherent learning loop rather than acting as isolated UI widgets.**

1. **Protecting Trust in User Progress:** In gamified learning products, nothing breaks trust faster than losing completed lessons on refresh or exploiting XP via page reloads. Designing an explicit `attemptId`-keyed idempotency ledger (`lesson_attempts` in PostgreSQL and mirrored in `DemoRepository`) ensures that lesson rewards are awarded atomically and exactly once—even if a user reloads the results screen.
2. **Separating Curriculum from UI:** All courses, units, lessons, and 6-type exercises live as typed, data-driven structures (`src/data/curriculum.ts` and normalized SQL tables) decoupled from `ExerciseRenderer`. Adding a new language or unit requires zero component changes.
3. **Evaluator-Ready Architecture Without Compromising Production Design:** Rather than hardcoding fake state inside React components, all persistence flows through a single `DataRepository` boundary. Production Supabase Auth + RLS + RPCs sit on one side of that boundary, while an isolated, persistent Demo Repository sits on the other—letting anyone test the entire product immediately after `npm run dev` while keeping the production schema and security model intact.
