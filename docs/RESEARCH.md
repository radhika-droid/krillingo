# Phase 1: Product Research & Discovery — Krillingo

> **Methodology & Transparency Note:**  
> Live browser automation via Chrome DevTools MCP (`chrome-devtools`) was attempted on `https://www.duolingo.com/learn` and `https://react-duolingo-clone.vercel.app/lesson` but could not connect because Google Chrome remote debugging (`DevToolsActivePort`) was not active on the host environment. Consequently, product discovery combines **publicly documented web research** on both reference products with **explicitly labeled architectural assumptions** for authenticated flows that are gated behind accounts on Duolingo.

---

## 1. Reference Product Audit

### 1.1 Primary Reference: Duolingo (`https://www.duolingo.com/learn`)

| Area | Documented Public Findings | Authenticated / Inferred Assumptions |
|---|---|---|
| **Landing & Onboarding** | Minimalist hero with mascot illustration, clear value proposition ("The free, fun, and effective way to learn a language!"), primary CTA ("Get Started") and secondary CTA ("I already have an account"). Onboarding uses progressive disclosure: language choice → reason for learning → daily XP/time goal → proficiency check or trial lesson before forcing signup. | Account creation is deferred until after initial value demonstration ("soft wall"), reducing bounce rate. |
| **Learning Dashboard (`/learn`)** | 3-column desktop architecture: (1) Left persistent navigation rail (`Learn`, `Leaderboards`, `Quests`, `Shop`, `Profile`, `More/Settings`), (2) Center scrolling serpentine learning path divided into color-coded Unit banners + circular lesson nodes, (3) Right rail with persistent top stats bar (Course flag, Streak flame, Gems, Hearts) and preview widgets (Daily Quests, League Leaderboard, Upgrade promo). | On mobile/tablet, left rail collapses to a bottom navigation bar (`Learn`, `Quests`, `Leaderboard`, `Profile`, `Shop`) and right-rail stats move into a sticky top header bar. |
| **Path & Units** | Linear serpentine track replacing the legacy skill tree. Units group 4–6 sequential nodes with thematic descriptions (e.g., *"Order food, greet people"*). Nodes have distinct states: **Completed** (gold/green checkmark or crown), **Active/Current** (pulsing ring + mascot/popover *"Start +10 XP"*), and **Locked** (grayed-out with padlock). | Completing a lesson node advances the active pointer and unlocks the next sequential node; completed nodes remain replayable in practice mode. |
| **Lesson Engine** | Distraction-free full-screen view: top bar (`X` exit button, smooth horizontal progress bar, remaining hearts count); center prompt + interactive input (multiple-choice cards, word-bank chips, matching pairs, fill-in-the-blank, listening/speaking); sticky bottom action footer (`Skip` / `Check`) that morphs into a full-width **Green ("Nice job!")** or **Red ("Correct solution: ...")** feedback drawer with `Continue`. | Exiting mid-lesson triggers a confirmation modal warning that progress will be lost. Losing all 5 hearts offers refill via gems or practice mode. |
| **Retention & Social** | Daily streaks (timezone-aware consecutive active days + streak freeze), weekly competitive leagues (Bronze → Diamond), Daily Quests (e.g., Earn 30 XP, Complete 2 lessons), Achievements/Badges, and Virtual Currency (Gems) usable in the Shop. | League cohorts group ~30 learners weekly; XP updates atomically on lesson completion and triggers quest/achievement checks. |

### 1.2 Secondary Reference: React Duolingo Clone (`https://react-duolingo-clone.vercel.app/lesson`)

- **Purpose:** Open-source T3/Next.js reference demonstrating how Duolingo's lesson lifecycle translates to clean React/TypeScript state machines.
- **Observed Architecture:**
  - `Header`: Close button (opens exit confirmation modal), percentage progress bar, hearts counter.
  - `Quiz` / `Challenge`: Renders challenge prompt + selectable option cards (`SELECT` / `ASSIST`) or word-bank chip builder with keyboard shortcuts (`1-4` or Enter).
  - `Footer`: Sticky bottom bar transitioning across `none` (Check disabled) → `selected` (Check active) → `correct` (emerald banner + continue) / `wrong` (rose banner + retry/continue).
  - `FinishScreen`: Confetti celebration, total XP earned, accuracy %, and hearts remaining, followed by routing back to `/learn`.
  - **Gap identified in clones:** Many clones store challenges in flat views without full unit pages, lack multi-exercise variety (matching pairs, fill-in-the-blank, audio TTS), skip real onboarding/auth/profiles/quests/achievements, or allow duplicate XP if a result URL is revisited. **Krillingo solves all of these.**

### 1.3 Page-by-Page Structural Map (Krillingo Target Flow)

1. **`/` (Landing Page):** Purpose: Convert visitors via clear value prop + interactive preview. Primary action: *Get Started* (`/onboarding` or `/register`). Secondary: *I Already Have an Account* (`/login`), *Browse Courses* (`/courses`).
2. **`/login` & `/register`:** Purpose: Authenticate or create persistent learner accounts. Validation via Zod; demo quick-fill option for evaluators when in local demo mode.
3. **`/onboarding`:** Purpose: 4-step frictionless personalization (Language → Motivation → Daily Goal → Starting Level), persisted to user profile/enrollment, leading straight into `/learn` (or first lesson).
4. **`/courses`:** Purpose: Browse available courses (Spanish, French, Japanese, German), switch active course, enroll in new courses, see progress per course.
5. **`/learn`:** Purpose: Core learning hub. Left nav rail, center unit banners + serpentine lesson path with interactive node popovers, right stats/quests/leaderboard widgets.
6. **`/learn/unit/:unitId`:** Purpose: Focused unit breakdown showing unit guidebook/grammar tips, vocabulary preview, and individual lesson cards with XP & completion state.
7. **`/lesson/:lessonId`:** Purpose: Distraction-free exercise engine supporting 6 exercise types, keyboard navigation, Web Speech API audio playback, hearts mechanics, and atomic submission.
8. **`/lesson/:lessonId/result`:** Purpose: Idempotent completion celebration (XP earned, accuracy, combo bonus, streak update, quest progress) guarded against duplicate reward claims on refresh.
9. **`/leaderboard`, `/quests`, `/achievements`, `/shop`, `/profile`, `/settings`:** Complete ecosystem pages connected via persistent sidebar/bottom navigation.

---

## 2. User Research & Personas

### Persona 1: Maya — Complete Beginner ("Travel Prep")
- **Profile:** 27, Product Designer traveling to Madrid in 6 weeks.
- **Goals:** Learn essential greetings, café ordering, and directions without textbook overwhelm.
- **Motivations:** Visible quick wins; hearing pronunciation; practical phrases.
- **Pain Points:** Traditional apps feel clinical; forgets vocabulary without contextual repetition.
- **Behavior:** 10–15 minutes on commute; prefers visual multiple-choice, audio listening, and matching pairs.
- **Retention Hooks:** Daily 10-minute goal ring, unit guidebook phrases, streak counter.

### Persona 2: Arjun — Daily Habit Builder ("Consistent Professional")
- **Profile:** 34, Software Engineer building a morning routine in French.
- **Goals:** Maintain a 30+ day unbroken habit; steadily progress through units.
- **Motivations:** Keeping his streak alive; completing all 3 Daily Quests before work.
- **Pain Points:** Busy days risk breaking streaks; losing progress on refresh destroys trust.
- **Behavior:** Logs in at 8:00 AM daily for 1–2 lessons; buys Streak Freezes in Shop using earned Gems.
- **Retention Hooks:** Streak flame, Streak Freeze protection, Daily Quests, XP milestone badges.

### Persona 3: Elena — Competitive & Gamified Learner ("Leaderboard Climber")
- **Profile:** 21, University student studying Japanese alongside coursework.
- **Goals:** Top the weekly leaderboard; earn 100% accuracy bonuses and unlock every achievement.
- **Motivations:** Rank promotion zone, combo multipliers, collecting Gems and badges.
- **Pain Points:** Passive flashcards bore her; wants instant tactile feedback and clear progression rules.
- **Behavior:** Binges 4–5 lessons in the evening; replays completed lessons to maximize XP.
- **Retention Hooks:** Weekly League table, accuracy/perfect-lesson XP bonuses, Achievement tiers.

### Why Gamification Works in Language Learning
1. **Short Micro-Lessons (3–5 min):** Lower activation energy ("just one lesson") overcomes procrastination.
2. **Serpentine Path:** Eliminates decision fatigue compared to open-ended menus — the next step is always unambiguous.
3. **XP & Quests:** Provide immediate dopamine feedback on micro-effort while long-term fluency takes months.
4. **Streaks & Loss Aversion:** Visual consecutive-day counters encourage daily retrieval practice, which cognitive science shows beats sporadic cramming.
5. **Hearts Mechanic:** Encourages careful reading and active recall rather than random guessing.

---

## 3. Product Feature Analysis & Prioritization

| Feature | Duolingo Behavior | Krillingo Implementation | Priority |
|---|---|---|---|
| **Landing & Soft Onboarding** | Hero + multi-step goal/language picker | `/` hero + 4-step `/onboarding` saving goal, reason & course | **MVP** |
| **Auth & Persistent Sessions** | Email/OAuth login, persistent user state | Supabase Auth + isolated Demo Auth fallback with refresh persistence | **MVP** |
| **Course Selection & Switching** | Flag switcher + `/courses` directory | `/courses` with Spanish (full 3 units, 12 lessons), French, Japanese, German | **MVP** |
| **3-Column Learning Dashboard** | Left nav, serpentine unit path, right widgets | Responsive 3-column `/learn` with custom SVG mascot & unit banners | **MVP** |
| **Unit Detail & Guidebook** | Unit header guidebook + lesson breakdown | `/learn/unit/:unitId` with grammar tips, key vocab & lesson list | **MVP** |
| **Interactive Lesson Engine** | Multi-type exercises + tactile check/feedback bar | 6 exercise types (MCQ, Translation, Word Bank, Fill Blank, Matching Pairs, Listening TTS) | **MVP** |
| **Atomic Results & Idempotency** | Completion screen awarding XP once per run | `/lesson/:lessonId/result` backed by `attempt_id` idempotency guard | **MVP** |
| **Hearts & Mistakes System** | 5 max hearts, -1 per mistake, refill options | 5 hearts, -1 on wrong check, Shop refill with Gems or Practice recovery | **MVP** |
| **Streaks & Timezone Logic** | Daily flame updated once per local calendar day | Timezone-aware streak calculation + Streak Freeze support | **MVP** |
| **Leaderboards** | Weekly league rankings with promotion/demotion | `/leaderboard` with live user XP integration & league tiers | **Important** |
| **Daily & Weekly Quests** | Progress-tracked challenges rewarding Gems/XP | `/quests` auto-updated on lesson completion & accuracy milestones | **Important** |
| **Achievements / Badges** | Tiered milestone badges on profile | `/achievements` unlocked dynamically from XP, streaks, lessons, perfect runs | **Important** |
| **Profile & Settings** | Public/personal stats, daily goal, audio/SFX toggles | `/profile` stats/badges + `/settings` preferences & account controls | **Important** |
| **Shop (Gems Economy)** | Spend earned Gems on Streak Freeze & Heart Refill | `/shop` functional Gem spending for Heart Refills & Streak Freezes | **Important** |
| **Speaking Mic Exercise** | Live speech recognition | Web Speech API (`SpeechRecognition`) with graceful typing fallback if unsupported | **Advanced** |
