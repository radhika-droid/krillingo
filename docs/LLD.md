# Low-Level Design (LLD) — Krillingo

## 1. Folder Structure

```text
/Users/radhika/duo/
├── docs/                        # RESEARCH, PRD, DESIGN_SYSTEM, HLD, LLD, DATABASE_SCHEMA, TESTING
├── supabase/
│   ├── migrations/              # Ordered PostgreSQL DDL + RLS + RPC migrations
│   └── seed.sql                 # Idempotent curriculum, quests, achievements, demo leaderboard seed
├── public/                      # Favicon, social preview SVG
├── src/
│   ├── main.tsx                 # App bootstrap, QueryClientProvider, BrowserRouter
│   ├── App.tsx                  # Route table, AuthGuard, ErrorBoundary
│   ├── index.css                # Tailwind v4/v3 setup + Krillingo design tokens & animations
│   ├── types/
│   │   └── domain.ts            # All TypeScript domain interfaces (User, Course, Lesson, etc.)
│   ├── data/
│   │   └── curriculum.ts        # Structured Spanish (full 3 units / 12 lessons) + French, Japanese, German courses
│   ├── services/
│   │   ├── repository.ts        # Unified DataRepository interface
│   │   ├── supabaseClient.ts    # Conditional Supabase SDK initialization
│   │   ├── supabaseRepository.ts# Live Supabase Auth + PostgREST + RPC implementation
│   │   ├── demoRepository.ts    # Isolated localStorage persistent implementation + seeded peers
│   │   └── index.ts             # Environment-aware repository selector (`isDemoMode`)
│   ├── stores/
│   │   ├── authStore.ts         # Active session hydration state
│   │   └── lessonStore.ts       # Ephemeral active quiz state + modal controls (exit, hearts)
│   ├── hooks/
│   │   ├── useAuth.ts           # Login, register, logout, session hooks
│   │   ├── useLearningData.ts   # TanStack Query hooks for courses, units, lessons, stats, streaks
│   │   └── useSpeech.ts         # Web Speech API TTS + synthesized Web Audio SFX helper
│   ├── utils/
│   │   ├── answerValidation.ts  # Normalization, fuzzy matching, word-bank & pair validators
│   │   ├── streak.ts            # Timezone-aware local calendar day & streak calculation helpers
│   │   └── validationSchemas.ts # Zod schemas for auth, onboarding, settings
│   ├── components/
│   │   ├── ui/                  # Button, Card, Modal, ProgressBar, Badge, Spinner, EmptyState
│   │   ├── mascot/              # KrikoMascot.tsx (custom SVG mascot with mood variants)
│   │   ├── layout/              # AppShell, Sidebar, MobileBottomNav, RightStatsRail, PublicHeader
│   │   ├── dashboard/           # UnitBanner, LessonNode, PathColumn, QuestsWidget, LeaderboardWidget
│   │   └── lesson/              # LessonHeader, ExerciseRenderer, OptionCard, WordBank, MatchingPairs, FeedbackFooter
│   └── pages/                   # All 15 route page components
└── tests/                       # Vitest unit/component tests + Playwright E2E suite
```

---

## 2. Core TypeScript Interfaces (`src/types/domain.ts`)

```ts
export type ExerciseType =
  | 'multiple_choice'
  | 'translation'
  | 'word_bank'
  | 'fill_blank'
  | 'matching_pairs'
  | 'listening';

export type LeagueTier = 'Bronze' | 'Silver' | 'Gold' | 'Sapphire' | 'Diamond';

export interface User {
  id: string;
  email: string;
  displayName: string;
  username: string;
  avatarColor: string;
  bio: string;
  timezone: string;
  activeCourseId: string | null;
  onboardingCompleted: boolean;
  learningReason?: string;
  dailyGoalXp: number;
  soundEffectsEnabled: boolean;
  ttsEnabled: boolean;
  createdAt: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  languageName: string;
  nativeLanguage: string;
  flagEmoji: string;
  accentColor: string;
  description: string;
  difficultyLabel: string;
  totalUnits: number;
  totalLessons: number;
  isAvailable: boolean;
}

export interface Unit {
  id: string;
  courseId: string;
  orderIndex: number;
  title: string;
  description: string;
  themeColor: string;
  guidebookSummary: string;
  keyPhrases: { phrase: string; translation: string; note?: string }[];
}

export interface Lesson {
  id: string;
  unitId: string;
  courseId: string;
  orderIndex: number;
  title: string;
  description: string;
  xpReward: number;
  estimatedMinutes: number;
  exerciseCount: number;
}

export interface ExerciseOption {
  id: string;
  exerciseId: string;
  text: string;
  translation?: string;
  matchPairKey?: string;
  isCorrect: boolean;
  orderIndex: number;
  audioText?: string;
}

export interface Exercise {
  id: string;
  lessonId: string;
  orderIndex: number;
  type: ExerciseType;
  prompt: string;
  sourceText?: string;
  targetLang?: string;
  correctAnswer: string;
  acceptedAnswers?: string[];
  explanation: string;
  hint?: string;
  options: ExerciseOption[];
}

export interface UserProgress {
  id: string;
  userId: string;
  lessonId: string;
  courseId: string;
  completed: boolean;
  bestAccuracy: number;
  attemptsCount: number;
  lastCompletedAt: string | null;
}

export interface UserStreak {
  userId: string;
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: string | null; // YYYY-MM-DD in user's local timezone
  streakFreezes: number;
  activeDates: string[]; // Recent YYYY-MM-DD dates for calendar display
}

export interface UserStats {
  userId: string;
  totalXp: number;
  weeklyXp: number;
  todayXp: number;
  hearts: number;
  maxHearts: number;
  gems: number;
  lessonsCompleted: number;
  perfectLessons: number;
  leagueTier: LeagueTier;
}

export interface Achievement {
  id: string;
  code: string;
  title: string;
  description: string;
  iconName: string;
  category: 'xp' | 'streak' | 'lessons' | 'accuracy';
  targetValue: number;
  rewardGems: number;
  unlocked: boolean;
  unlockedAt: string | null;
  currentProgress: number;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  username: string;
  avatarColor: string;
  weeklyXp: number;
  totalXp: number;
  currentStreak: number;
  leagueTier: LeagueTier;
  rank: number;
  isCurrentUser: boolean;
}

export interface Quest {
  id: string;
  code: string;
  title: string;
  description: string;
  cadence: 'daily' | 'weekly';
  metric: 'xp' | 'lessons' | 'perfect_lessons';
  targetValue: number;
  currentValue: number;
  rewardGems: number;
  completed: boolean;
  claimed: boolean;
}

export interface LessonAttemptResult {
  attemptId: string;
  lessonId: string;
  xpEarned: number;
  accuracyBonusXp: number;
  gemsEarned: number;
  accuracyPercent: number;
  correctCount: number;
  totalCount: number;
  streakAfter: number;
  streakIncremented: boolean;
  alreadyClaimed: boolean;
  unlockedAchievements: Achievement[];
  completedAt: string;
}
```

---

## 3. Component Hierarchy (Dashboard & Lesson Engine)

### Dashboard (`/learn`)
```text
AppShell
├── Sidebar (Desktop) / MobileBottomNav (Mobile)
├── MainContent
│   ├── CourseHeaderBanner (active course title, switcher CTA, unit progress bar)
│   └── LearningPath
│       └── UnitSection (for each Unit)
│           ├── UnitBanner (title, description, "Guidebook" link -> /learn/unit/:unitId)
│           └── SerpentineNodeTrack
│               └── LessonNode (status: completed | active | locked, popover menu)
└── RightStatsRail
    ├── StatsHeaderBar (Active Flag, Streak Flame, Gems, Hearts)
    ├── DailyGoalCard (todayXp / dailyGoalXp progress ring)
    ├── QuestsWidget (top 3 active quests + link to /quests)
    └── LeaderboardWidget (top 3 + user's rank + link to /leaderboard)
```

### Lesson Engine (`/lesson/:lessonId`)
```text
LessonPage
├── LessonHeader (Exit X button, Lesson ProgressBar, HeartsCounter)
├── ChallengeStage
│   ├── PromptRow (KrikoMascot + SpeechBubble + AudioButton if applicable)
│   └── ExerciseRenderer (switches by exercise.type)
│       ├── MultipleChoiceExercise
│       ├── WordBankExercise
│       ├── TranslationInputExercise
│       ├── FillBlankExercise
│       ├── MatchingPairsExercise
│       └── ListeningExercise
├── FeedbackFooter (Check/Skip -> Correct/Incorrect banner + explanation + Continue)
├── ExitLessonModal
└── OutOfHeartsModal (Refill with Gems or Exit)
```

---

## 4. Validation, Error Handling & Route Protection
- **Route Protection:** `<ProtectedRoute>` reads auth state from `useAuth()`. While hydrating, shows a crisp loading skeleton; if unauthenticated, redirects to `/login` preserving `state.from`. If authenticated and `!user.onboardingCompleted` (except on `/onboarding` or `/courses`), guides to `/onboarding`.
- **Lesson Access Guard:** Opening `/lesson/:lessonId` verifies the lesson exists and is unlocked (either previous lesson in sequence is completed, or it is Lesson 1 of the unit/course). Locked lessons show an explicit locked card with a button back to `/learn`.
- **Answer Validation (`answerValidation.ts`):**
  - Strips diacritic optional punctuation (`.`, `!`, `?`, `¡`, `¿`, `,`), collapses whitespace, normalizes case for typed translations and fill-in-the-blank.
  - Supports multiple valid `acceptedAnswers` (e.g., `"Hello"` / `"Hi"`).
  - Exact sequence check for `word_bank`, pair integrity for `matching_pairs`.
