# High-Level Design (HLD) — Krillingo

## 1. System Overview
Krillingo is a modular React + TypeScript Single-Page Application (SPA) backed by a normalized PostgreSQL database via Supabase (Auth, PostgREST, Row-Level Security, and transactional RPCs). To guarantee full evaluator usability both **with** and **without** live Supabase credentials, all data access runs through a unified `Repository` interface supporting:
1. **Supabase Production Adapter:** Real JWT authentication, RLS-protected PostgreSQL tables, and server-side atomic RPC (`complete_lesson_attempt`).
2. **Isolated Demo Persistence Adapter:** Activated automatically when `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are absent, providing seeded courses, multi-user auth simulation, atomic lesson/streak/quest transactions, and `localStorage` persistence across browser refreshes, clearly labeled in the UI.

---

## 2. System Architecture Diagram

```mermaid
flowchart LR
    U[Learner Browser<br/>React 19 + TypeScript + Vite] --> R[React Router v7<br/>Public & Protected Routes]
    R --> Q[TanStack Query Cache<br/>Server State]
    R --> Z[Zustand Store<br/>Active Lesson & UI Modals]
    Q --> FAC{Data Repository Factory}
    FAC -->|Supabase Env Present| SB[Supabase Client<br/>Auth + PostgREST + RPC]
    FAC -->|No Env / Demo Mode| DEMO[Demo Repository<br/>Seeded Data + localStorage]
    SB --> AUTH[Supabase Auth<br/>JWT & Password Hash]
    SB --> PG[(PostgreSQL + RLS<br/>15 Normalized Tables)]
```

---

## 3. Frontend Architecture
- **UI & Styling:** Tailwind CSS + custom design tokens (`src/index.css`), Lucide React icons, custom Krillingo SVG illustrations (`src/components/mascot/`).
- **Routing:** `react-router-dom` with public routes (`/`, `/login`, `/register`, `/courses`) and protected learner routes (`/onboarding`, `/learn`, `/learn/unit/:unitId`, `/lesson/:lessonId`, `/lesson/:lessonId/result`, `/leaderboard`, `/quests`, `/achievements`, `/profile`, `/settings`, `/shop`).
- **State Separation:**
  - *Server / Persisted State:* Managed by **TanStack Query** (`useCourses`, `useLearnPath`, `useUserStats`, `useLeaderboard`, `useQuests`, `useAchievements`) with automatic invalidation after mutations.
  - *Ephemeral Session / UI State:* Managed by **Zustand** (active lesson progress index, selected option, local check feedback, exit/hearts modals, demo mode indicator).
- **Validation:** All forms (`Login`, `Register`, `Onboarding`, `Settings`) validated with **React Hook Form + Zod**.

---

## 4. Backend & Database Architecture
- **PostgreSQL (Supabase):** 15 normalized tables separating static curriculum (`courses`, `units`, `lessons`, `exercises`, `exercise_options`) from user state (`profiles`, `user_course_enrollments`, `user_lesson_progress`, `user_stats`, `user_streaks`, `user_quests`, `user_achievements`, `lesson_attempts`, `leaderboard_entries`).
- **Security & Trust Boundary:**
  - Client never computes authoritative XP/streak writes blindly; completion invokes `complete_lesson_attempt(p_lesson_id, p_attempt_id, p_correct_count, p_total_count, p_timezone)`.
  - `lesson_attempts` stores a unique `attempt_id` UUID generated at lesson start; duplicate submissions return the previously persisted result without awarding duplicate XP or Gems.
  - Row-Level Security (RLS) restricts every user-owned table to `auth.uid() = user_id`.

---

## 5. Authentication Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as Register / Login UI
    participant Repo as Auth Repository
    participant DB as Supabase Auth / Demo Store

    User->>UI: Submit email + password (+ displayName)
    UI->>UI: Zod schema validation
    UI->>Repo: signUp() / signIn()
    Repo->>DB: Authenticate & issue session
    DB-->>Repo: User + Session token
    Repo->>DB: Ensure profile, user_stats, user_streaks exist
    Repo-->>UI: Authenticated UserSession
    UI->>User: Redirect to /onboarding (if new) or /learn
```

---

## 6. Learning Journey Flow

```mermaid
flowchart TD
    A[Landing /] --> B{Has Account?}
    B -->|No| C[Register /register]
    B -->|Yes| D[Login /login]
    C --> E[Onboarding /onboarding<br/>Course, Reason, Daily Goal]
    D --> F{Onboarding Done?}
    F -->|No| E
    F -->|Yes| G[Dashboard /learn]
    E --> G
    G --> H[Unit Detail /learn/unit/:unitId]
    G --> I[Active Lesson /lesson/:lessonId]
    H --> I
    I --> J[Result /lesson/:lessonId/result]
    J --> G
```

---

## 7. Lesson Execution & Completion Flow

```mermaid
sequenceDiagram
    participant Learner
    participant Engine as LessonEngine
    participant Audio as Speech/SFX Util
    participant Repo as Progress Repository
    participant DB as PostgreSQL / Demo Store

    Learner->>Engine: Open /lesson/:lessonId
    Engine->>Engine: Generate unique attemptId UUID
    loop For each exercise
        Learner->>Engine: Select answer / build sentence / match pairs
        Learner->>Engine: Click Check
        Engine->>Engine: Normalize & validate answer
        alt Correct
            Engine->>Audio: Play success chime
            Engine-->>Learner: Green feedback banner + explanation
        else Incorrect
            Engine->>Audio: Play gentle error tone
            Engine->>Repo: Deduct 1 Heart (unless practice mode)
            Engine-->>Learner: Red banner + correct solution + tip
        end
    end
    Engine->>Repo: completeLesson(lessonId, attemptId, correctCount, totalCount)
    Repo->>DB: Check lesson_attempts(attempt_id) uniqueness
    alt First submission for attemptId
        DB->>DB: Compute XP + bonus, update streak (TZ-aware), mark lesson completed, update quests & achievements
        DB-->>Repo: Return newly awarded AttemptSummary
    else Duplicate submission / Result refresh
        DB-->>Repo: Return existing AttemptSummary (0 duplicate XP)
    end
    Repo-->>Engine: Navigate to /lesson/:lessonId/result?attemptId=...
```

---

## 8. Database Relationships Overview

```mermaid
erDiagram
    profiles ||--|| user_stats : has
    profiles ||--|| user_streaks : has
    profiles ||--o{ user_course_enrollments : enrolls
    courses ||--o{ units : contains
    units ||--o{ lessons : contains
    lessons ||--o{ exercises : contains
    exercises ||--o{ exercise_options : has
    profiles ||--o{ user_lesson_progress : tracks
    profiles ||--o{ lesson_attempts : records
    profiles ||--o{ user_quests : tracks
    quests ||--o{ user_quests : defines
    profiles ||--o{ user_achievements : earns
    achievements ||--o{ user_achievements : defines
```

---

## 9. XP & Streak Calculation Logic
- **Lesson XP:** `base_xp` (15 XP for first completion, 10 XP for practice replay) + `accuracy_bonus` (+5 XP for >=90% accuracy, +10 XP for 100% perfect run).
- **Gem Reward:** +10 Gems on first completion of a lesson, +5 Gems on practice completion, plus claimable Quest rewards (+20–50 Gems).
- **Timezone-Aware Daily Streak:**
  - Evaluated against the user's `timezone` (e.g., `Asia/Kolkata`, `America/New_York`, detected or set in Settings).
  - `today_local` = `(NOW() AT TIME ZONE user_tz)::date`.
  - If `last_activity_date == today_local`: streak unchanged (already active today).
  - If `last_activity_date == today_local - 1`: `current_streak += 1`.
  - If gap > 1 day and `streak_freezes > 0` and gap == 2 days: consume 1 `streak_freeze`, preserve & increment `current_streak`.
  - Otherwise: `current_streak = 1`, `longest_streak = GREATEST(longest_streak, current_streak)`.

---

## 10. API Communication & Error Handling
- TanStack Query wraps all async calls with typed `AppError` normalization, retry policies for transient read errors, and zero silent failures on mutations.
- Offline or locked-lesson navigation triggers explicit, friendly recovery views with actions back to `/learn`.

---

## 11. Security Considerations
- No `SUPABASE_SERVICE_ROLE_KEY` in client bundle or Vite `VITE_*` env vars.
- Strict TypeScript + Zod validation before network calls.
- RLS policies on all user tables + `SECURITY DEFINER` RPCs verifying `auth.uid()`.
- Sanitized React rendering (no `dangerouslySetInnerHTML` on user-submitted content).

---

## 12. Deployment & Scalability
- **Frontend:** Static Vite build deployed on Vercel/Netlify with SPA fallback rewrite (`vercel.json`) so deep links (`/learn/unit/1`, `/lesson/2/result`) resolve cleanly.
- **Database Scaling:** Curriculum tables are read-heavy and cacheable (`staleTime: 10m` in TanStack Query); leaderboard queries are indexed on `(league_tier, weekly_xp DESC)`.
