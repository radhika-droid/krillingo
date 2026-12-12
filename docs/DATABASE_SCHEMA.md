# Database Schema — Krillingo

## 1. Design Principles
- **Auth Separation:** Credentials/passwords live exclusively in `auth.users` managed by Supabase Auth; `public.profiles` stores learner metadata (`1:1` with `auth.users.id`).
- **Row-Level Security (RLS):** Curriculum tables (`courses`, `units`, `lessons`, `exercises`, `exercise_options`, `achievements`, `quests`) are publicly readable (`SELECT`), while all user-state tables restrict reads/writes to `auth.uid()`.
- **Server-Side Integrity & Idempotency:** XP, Gems, streaks, quests, and lesson unlocks are updated inside a single PostgreSQL transaction (`public.complete_lesson_attempt`) keyed by a unique `attempt_id` UUID in `lesson_attempts`. Refreshing `/lesson/:lessonId/result` never awards duplicate XP.
- **Timezone-Aware Streak Calculation:** Daily streaks evaluate `last_activity_date` against `(NOW() AT TIME ZONE COALESCE(profile.timezone, 'UTC'))::date`.

---

## 2. Entity-Relationship Diagram

```mermaid
erDiagram
    profiles ||--|| user_stats : owns
    profiles ||--|| user_streaks : owns
    profiles ||--|| leaderboard_entries : ranks
    profiles ||--o{ user_course_enrollments : enrolls
    profiles ||--o{ user_lesson_progress : completes
    profiles ||--o{ lesson_attempts : submits
    profiles ||--o{ user_achievements : unlocks
    profiles ||--o{ user_quests : tracks

    courses ||--o{ user_course_enrollments : has
    courses ||--o{ units : contains
    units ||--o{ lessons : contains
    lessons ||--o{ exercises : contains
    exercises ||--o{ exercise_options : offers
    lessons ||--o{ user_lesson_progress : referenced_by
    lessons ||--o{ lesson_attempts : referenced_by
    achievements ||--o{ user_achievements : earned_via
    quests ||--o{ user_quests : assigned_via
```

---

## 3. Table Specifications

### 3.1 `profiles`
- `id` `uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE`
- `email` `text NOT NULL`
- `display_name` `text NOT NULL`
- `username` `text UNIQUE NOT NULL`
- `avatar_color` `text NOT NULL DEFAULT '#58CC02'`
- `bio` `text NOT NULL DEFAULT ''`
- `timezone` `text NOT NULL DEFAULT 'UTC'`
- `active_course_id` `text REFERENCES courses(id)`
- `onboarding_completed` `boolean NOT NULL DEFAULT false`
- `learning_reason` `text`
- `daily_goal_xp` `integer NOT NULL DEFAULT 30 CHECK (daily_goal_xp BETWEEN 10 AND 200)`
- `sound_effects_enabled` `boolean NOT NULL DEFAULT true`
- `tts_enabled` `boolean NOT NULL DEFAULT true`
- `created_at` `timestamptz NOT NULL DEFAULT now()`
- `updated_at` `timestamptz NOT NULL DEFAULT now()`

### 3.2 `courses`
- `id` `text PRIMARY KEY` (e.g., `'es-en'`)
- `slug` `text UNIQUE NOT NULL`
- `title` `text NOT NULL`
- `language_name` `text NOT NULL`
- `native_language` `text NOT NULL DEFAULT 'English'`
- `flag_emoji` `text NOT NULL`
- `accent_color` `text NOT NULL`
- `description` `text NOT NULL`
- `difficulty_label` `text NOT NULL`
- `is_available` `boolean NOT NULL DEFAULT true`
- `created_at` `timestamptz NOT NULL DEFAULT now()`

### 3.3 `units`
- `id` `text PRIMARY KEY`
- `course_id` `text NOT NULL REFERENCES courses(id) ON DELETE CASCADE`
- `order_index` `integer NOT NULL`
- `title` `text NOT NULL`
- `description` `text NOT NULL`
- `theme_color` `text NOT NULL`
- `guidebook_summary` `text NOT NULL`
- `key_phrases` `jsonb NOT NULL DEFAULT '[]'::jsonb`
- `UNIQUE (course_id, order_index)`
- Index: `idx_units_course_order (course_id, order_index)`

### 3.4 `lessons`
- `id` `text PRIMARY KEY`
- `unit_id` `text NOT NULL REFERENCES units(id) ON DELETE CASCADE`
- `course_id` `text NOT NULL REFERENCES courses(id) ON DELETE CASCADE`
- `order_index` `integer NOT NULL`
- `title` `text NOT NULL`
- `description` `text NOT NULL`
- `xp_reward` `integer NOT NULL DEFAULT 15 CHECK (xp_reward > 0)`
- `estimated_minutes` `integer NOT NULL DEFAULT 3`
- `UNIQUE (unit_id, order_index)`
- Index: `idx_lessons_course_unit (course_id, unit_id, order_index)`

### 3.5 `exercises`
- `id` `text PRIMARY KEY`
- `lesson_id` `text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE`
- `order_index` `integer NOT NULL`
- `type` `text NOT NULL CHECK (type IN ('multiple_choice','translation','word_bank','fill_blank','matching_pairs','listening'))`
- `prompt` `text NOT NULL`
- `source_text` `text`
- `target_lang` `text`
- `correct_answer` `text NOT NULL`
- `accepted_answers` `jsonb NOT NULL DEFAULT '[]'::jsonb`
- `explanation` `text NOT NULL`
- `hint` `text`
- `UNIQUE (lesson_id, order_index)`
- Index: `idx_exercises_lesson_order (lesson_id, order_index)`

### 3.6 `exercise_options`
- `id` `text PRIMARY KEY`
- `exercise_id` `text NOT NULL REFERENCES exercises(id) ON DELETE CASCADE`
- `text` `text NOT NULL`
- `translation` `text`
- `match_pair_key` `text`
- `is_correct` `boolean NOT NULL DEFAULT false`
- `order_index` `integer NOT NULL`
- `audio_text` `text`
- Index: `idx_exercise_options_exercise (exercise_id, order_index)`

### 3.7 `user_course_enrollments`
- `id` `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id` `uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `course_id` `text NOT NULL REFERENCES courses(id) ON DELETE CASCADE`
- `enrolled_at` `timestamptz NOT NULL DEFAULT now()`
- `last_accessed_at` `timestamptz NOT NULL DEFAULT now()`
- `UNIQUE (user_id, course_id)`

### 3.8 `user_lesson_progress`
- `id` `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `user_id` `uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `lesson_id` `text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE`
- `course_id` `text NOT NULL REFERENCES courses(id) ON DELETE CASCADE`
- `completed` `boolean NOT NULL DEFAULT false`
- `best_accuracy` `integer NOT NULL DEFAULT 0 CHECK (best_accuracy BETWEEN 0 AND 100)`
- `attempts_count` `integer NOT NULL DEFAULT 0`
- `last_completed_at` `timestamptz`
- `UNIQUE (user_id, lesson_id)`
- Index: `idx_progress_user_course (user_id, course_id)`

### 3.9 `lesson_attempts` (Idempotency & Audit Ledger)
- `id` `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `attempt_id` `uuid NOT NULL`
- `user_id` `uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE`
- `lesson_id` `text NOT NULL REFERENCES lessons(id) ON DELETE CASCADE`
- `correct_count` `integer NOT NULL CHECK (correct_count >= 0)`
- `total_count` `integer NOT NULL CHECK (total_count > 0)`
- `accuracy_percent` `integer NOT NULL CHECK (accuracy_percent BETWEEN 0 AND 100)`
- `xp_earned` `integer NOT NULL`
- `accuracy_bonus_xp` `integer NOT NULL DEFAULT 0`
- `gems_earned` `integer NOT NULL DEFAULT 0`
- `streak_after` `integer NOT NULL`
- `streak_incremented` `boolean NOT NULL DEFAULT false`
- `completed_at` `timestamptz NOT NULL DEFAULT now()`
- `UNIQUE (user_id, attempt_id)`

### 3.10 `user_stats`
- `user_id` `uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE`
- `total_xp` `integer NOT NULL DEFAULT 0 CHECK (total_xp >= 0)`
- `weekly_xp` `integer NOT NULL DEFAULT 0 CHECK (weekly_xp >= 0)`
- `today_xp` `integer NOT NULL DEFAULT 0 CHECK (today_xp >= 0)`
- `today_xp_date` `date`
- `hearts` `integer NOT NULL DEFAULT 5 CHECK (hearts BETWEEN 0 AND 5)`
- `max_hearts` `integer NOT NULL DEFAULT 5`
- `gems` `integer NOT NULL DEFAULT 50 CHECK (gems >= 0)`
- `lessons_completed` `integer NOT NULL DEFAULT 0`
- `perfect_lessons` `integer NOT NULL DEFAULT 0`
- `league_tier` `text NOT NULL DEFAULT 'Bronze' CHECK (league_tier IN ('Bronze','Silver','Gold','Sapphire','Diamond'))`
- `updated_at` `timestamptz NOT NULL DEFAULT now()`

### 3.11 `user_streaks`
- `user_id` `uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE`
- `current_streak` `integer NOT NULL DEFAULT 0 CHECK (current_streak >= 0)`
- `longest_streak` `integer NOT NULL DEFAULT 0 CHECK (longest_streak >= 0)`
- `last_activity_date` `date`
- `streak_freezes` `integer NOT NULL DEFAULT 0 CHECK (streak_freezes BETWEEN 0 AND 2)`
- `active_dates` `jsonb NOT NULL DEFAULT '[]'::jsonb`
- `updated_at` `timestamptz NOT NULL DEFAULT now()`

### 3.12 `achievements` & `user_achievements`
- `achievements`: `id` PK, `code` UNIQUE, `title`, `description`, `icon_name`, `category`, `target_value`, `reward_gems`
- `user_achievements`: `id` PK, `user_id` FK, `achievement_id` FK, `unlocked_at`, `UNIQUE (user_id, achievement_id)`

### 3.13 `quests` & `user_quests`
- `quests`: `id` PK, `code` UNIQUE, `title`, `description`, `cadence` (`daily`/`weekly`), `metric` (`xp`/`lessons`/`perfect_lessons`), `target_value`, `reward_gems`
- `user_quests`: `id` PK, `user_id` FK, `quest_id` FK, `period_key` (e.g. `'2026-12-12'` or `'2026-W50'`), `current_value`, `completed`, `claimed`, `UNIQUE (user_id, quest_id, period_key)`

### 3.14 `leaderboard_entries`
- `user_id` `uuid PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE`
- `display_name` `text NOT NULL`
- `username` `text NOT NULL`
- `avatar_color` `text NOT NULL`
- `league_tier` `text NOT NULL DEFAULT 'Bronze'`
- `weekly_xp` `integer NOT NULL DEFAULT 0`
- `total_xp` `integer NOT NULL DEFAULT 0`
- `current_streak` `integer NOT NULL DEFAULT 0`
- `updated_at` `timestamptz NOT NULL DEFAULT now()`
- Index: `idx_leaderboard_tier_xp (league_tier, weekly_xp DESC, total_xp DESC)`
