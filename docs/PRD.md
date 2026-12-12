# Product Requirements Document (PRD) — Krillingo

## 1. Product Overview
**Krillingo** is a full-stack, gamified web language-learning platform inspired by Duolingo's tactile micro-learning experience and centered around an original oceanic brand identity (**Krill**, the energetic crimson-green reef mascot). Learners follow structured, bite-sized courses organized into thematic Units and sequential Lessons featuring multi-modal interactive exercises, real-time corrective feedback, XP progression, hearts-based mastery, daily streaks, quests, achievements, and competitive leaderboards.

## 2. Problem Statement
Most self-paced language learners quit within two weeks because traditional tools suffer from three structural gaps:
1. **High Cognitive Friction:** Long chapters and dense grammar tables overwhelm beginners before they experience their first conversational win.
2. **Weak Habit Reinforcement:** Without daily anchors, clear visual progression, and immediate feedback loops, learners forget to return.
3. **Passive Recall:** Flashcard-only tools let users skim rather than actively construct sentences, match vocabulary, and listen to spoken phrasing.

## 3. Product Vision
Deliver a joyful, responsive, habit-forming language studio where anyone can complete a meaningful 3-minute lesson from any device, receive instant pedagogical explanations, and watch every answer compound into streaks, unlocked units, achievements, and league rank.

## 4. Target Audience
- **Primary:** Adult self-learners (ages 18–45) learning for travel, career growth, or daily brain fitness.
- **Secondary:** University/high-school language students seeking interactive supplementary drills.

## 5. User Personas
*(Detailed in `docs/RESEARCH.md`)*
1. **Maya (27, Casual Travel Prep):** Needs practical beginner Spanish phrases in 10-minute bursts with audio pronunciation.
2. **Arjun (34, Daily Habit Builder):** Relies on streaks, daily XP goals, streak freezes, and fast mobile/desktop continuity.
3. **Elena (21, Competitive Achiever):** Driven by weekly leaderboard promotion, perfect-lesson XP bonuses, quests, and badge completion.

## 6. Product Goals
- **Core Learning Completion:** Enable users to go from landing page → onboarding → first completed lesson in under 3 minutes.
- **Pedagogical Variety:** Support at least 6 distinct interactive exercise formats with clear explanations for every question.
- **State Integrity:** Guarantee zero lost progress on browser refresh and strict idempotency so lesson rewards cannot be duplicated by revisiting or refreshing `/lesson/:lessonId/result`.
- **Responsive Craft:** Deliver a 3-column desktop experience and thumb-friendly mobile experience with zero layout overflow.

## 7. Functional Requirements

### FR-1: Authentication & Onboarding
- **FR-1.1:** Users can register with email, password, and display name, or sign in to an existing account.
- **FR-1.2:** New users complete a 4-step `/onboarding` flow (Target Language, Learning Motivation, Daily XP Goal, Starting Experience) saved persistently.
- **FR-1.3:** Protected application routes redirect unauthenticated users cleanly to `/login` (while allowing public `/`, `/courses`, `/login`, `/register`).

### FR-2: Courses & Learning Path
- **FR-2.1:** Users can view all available courses (`/courses`), enroll in multiple languages, and switch their active course.
- **FR-2.2:** `/learn` displays Units sequentially with distinct color themes, unit progress bar, and serpentine lesson nodes (`completed`, `active`, `locked`).
- **FR-2.3:** Clicking a lesson node opens a contextual popover with lesson title, XP reward, exercise count, and Start/Practice CTA (or navigates to `/learn/unit/:unitId` for the unit guidebook & breakdown).
- **FR-2.4:** Locked lessons cannot be launched directly (navigating to a locked `/lesson/:lessonId` redirects or shows a lock state).

### FR-3: Interactive Lesson Engine
- **FR-3.1:** Each lesson contains 5–6 varied exercises across types: `multiple_choice`, `translation`, `word_bank`, `fill_blank`, `matching_pairs`, and `listening` (with optional Web Speech TTS audio + slow playback).
- **FR-3.2:** Users must select/enter an answer before `Check` is enabled.
- **FR-3.3:** On `Check`, the engine validates normalized input (case/punctuation/whitespace-tolerant where appropriate), plays optional synthesized SFX (toggleable in Settings), and displays a bottom feedback banner (`correct` in green or `incorrect` in red with the correct answer and grammar explanation).
- **FR-3.4:** Incorrect answers deduct 1 Heart (unless in replay/practice mode or if hearts are protected). Reaching 0 Hearts opens an Out-of-Hearts modal offering Gem refill or exit.
- **FR-3.5:** Exiting mid-lesson shows a confirmation modal before discarding unsaved session progress.

### FR-4: Atomic Completion, XP, Streaks & Idempotency
- **FR-4.1:** Completing all questions generates a unique `attemptId` and submits results atomically.
- **FR-4.2:** Base XP + accuracy bonus + combo streak bonus are computed and persisted server-side (or via atomic repository transaction in Demo Mode).
- **FR-4.3:** Revisiting or refreshing `/lesson/:lessonId/result` displays the stored attempt summary without re-awarding XP, Gems, or quest increments.
- **FR-4.4:** Daily streak increments once per user's IANA timezone calendar day; consecutive day gaps either consume an owned Streak Freeze or reset the streak to 1 upon completion.

### FR-5: Gamification & Supporting Pages
- **FR-5.1:** `/leaderboard` shows weekly league standings (Bronze → Diamond) including the live current user ranked dynamically by weekly XP.
- **FR-5.2:** `/quests` tracks daily and weekly quests (e.g., *Earn 30 XP*, *Complete 2 Lessons*, *Achieve 90%+ Accuracy*) with claimable Gem rewards.
- **FR-5.3:** `/achievements` tracks multi-tier badges unlocked automatically by milestones.
- **FR-5.4:** `/shop` allows spending earned Gems on Heart Refills (+5 hearts) and Streak Freezes (max 2 stored).
- **FR-5.5:** `/profile` displays learner bio, active course, XP/streak/accuracy analytics, and earned badges; `/settings` allows editing profile name, daily XP goal, timezone, sound effects, and TTS audio preferences.

## 8. Non-Functional Requirements
- **NHR-1 Performance:** Initial interactive route load < 1.5s on broadband; optimistic/snappy UI feedback (< 100ms on Check/Continue).
- **NHR-2 Security:** Passwords handled solely via Supabase Auth (never stored in plaintext); RLS enforces row ownership; no service-role key ever bundled in client code.
- **NHR-3 Accessibility:** WCAG AA text contrast, full keyboard navigation (including number keys `1–4` and `Enter` in lessons), visible focus rings, `aria-live` feedback announcements.
- **NHR-4 Reliability:** Graceful offline/missing-credential fallback via clearly labeled Demo Persistence Mode; error boundaries and inline recovery states.

## 9. User Stories
1. *As a first-time visitor,* I want to explore Krillingo's value prop and pick my language & daily goal during onboarding so I feel immediately invested before starting Lesson 1.
2. *As a learner in a lesson,* I want varied interactive questions (word chips, matching pairs, audio listening, typing) with immediate explanations when I make a mistake so I actually learn rather than guess.
3. *As a returning user,* I want my completed lessons, XP, streak, hearts, and quests to still be intact after refreshing or closing the browser.
4. *As a competitive learner,* I want my earned XP to move me up the weekly leaderboard and unlock achievements.

## 10. Acceptance Criteria
- [ ] All 15 planned routes resolve cleanly with zero console errors or dead buttons.
- [ ] Registering a new user → onboarding → completing Lesson 1 unlocks Lesson 2, awards XP/Gems, increments streak, updates Daily Quests, and reflects on `/leaderboard` and `/profile`.
- [ ] Refreshing `/learn` or `/lesson/:lessonId/result` preserves all state and does **not** double-count XP.
- [ ] Responsive layouts render cleanly at mobile (`375px`), tablet (`768px`), and desktop (`1280px+`).

## 11. Feature Prioritization
- **P0 (MVP):** Auth, Onboarding, Course Switcher, `/learn` Serpentine Path, `/learn/unit/:unitId`, `/lesson/:lessonId` (6 exercise types + TTS + hearts), `/lesson/:lessonId/result` (idempotent), Persistence.
- **P1 (Important):** Leaderboard, Daily/Weekly Quests, Achievements, Shop (Heart Refill & Streak Freeze), Profile, Settings.
- **P2 (Advanced / Post-MVP):** Live microphone pronunciation scoring (optional Web Speech fallback), friend challenges, custom spaced-repetition review deck.

## 12. End-to-End User Journey
```
Landing (/) → Register (/register) or Login (/login) → Onboarding (/onboarding: Language, Reason, Daily Goal, Level)
  → Courses (/courses) [optional switch] → Learning Dashboard (/learn)
  → Unit Details (/learn/unit/:unitId) [optional guidebook] → Interactive Lesson (/lesson/:lessonId)
  → Question Loop (Prompt → Input → Check → Feedback → Continue)
  → Lesson Results (/lesson/:lessonId/result) [Atomic XP/Streak/Quest Update]
  → Next Unlocked Lesson on /learn (or Leaderboard / Quests / Shop)
```

## 13. Application Navigation Architecture
- **Public Top Bar:** Brand mark (`Krillingo`), Course preview link, `Sign In`, `Get Started`.
- **Authenticated App Shell:**
  - **Desktop (`lg+`):** Fixed Left Sidebar (`Learn`, `Quests`, `Leaderboard`, `Shop`, `Profile`, `Settings`, `Courses`) + Center Main Stage + Right Contextual Rail (Stats Bar: Course, Streak, Gems, Hearts; Daily Quests summary; Leaderboard snapshot).
  - **Mobile/Tablet (`<lg`):** Compact Top Stats Bar + Scrollable Center Content + Fixed Bottom Tab Bar (`Learn`, `Quests`, `Leaderboard`, `Shop`, `Profile`).
  - **Lesson Mode (`/lesson/*`):** Distraction-free full-viewport layout hiding sidebars/nav bars.

## 14. Assumptions
- Browser Speech Synthesis (`window.speechSynthesis`) is used for target-language audio playback so no paid external TTS API key is required; a visual transcript/fallback is always visible if audio is unavailable.
- In environments without configured Supabase credentials, an isolated local Demo Repository backed by `localStorage` simulates multi-user persistence with seeded realistic leaderboard peers while keeping the Supabase schema and RPC contract identical.

## 15. Out-of-Scope Features
- Real-money payment processing (Stripe checkout for paid subscriptions).
- Real-time multiplayer voice rooms or live human tutoring.
- Proprietary Duolingo assets, Duo mascot, or copyrighted lesson copy.

## 16. Success Metrics
- **Activation Rate:** % of registered users completing onboarding and finishing Lesson 1.
- **Lesson Completion Rate:** Started lessons finished without quitting or running out of hearts.
- **Day-1 / Day-7 Retention Proxy:** Streak continuation and daily quest completion rate.
- **Technical Quality:** 100% pass on TypeScript strict check, unit/integration tests, E2E critical journey tests, and zero broken links.
