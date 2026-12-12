-- Krillingo Initial Schema Migration
-- Creates 15 normalized tables for curriculum, user progression, gamification, and idempotency.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Courses
CREATE TABLE IF NOT EXISTS public.courses (
  id text PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  language_name text NOT NULL,
  native_language text NOT NULL DEFAULT 'English',
  flag_emoji text NOT NULL,
  accent_color text NOT NULL DEFAULT '#58CC02',
  description text NOT NULL,
  difficulty_label text NOT NULL DEFAULT 'Beginner',
  is_available boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 2. Profiles (1:1 with auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  display_name text NOT NULL,
  username text UNIQUE NOT NULL,
  avatar_color text NOT NULL DEFAULT '#58CC02',
  bio text NOT NULL DEFAULT '',
  timezone text NOT NULL DEFAULT 'UTC',
  active_course_id text REFERENCES public.courses(id),
  onboarding_completed boolean NOT NULL DEFAULT false,
  learning_reason text,
  daily_goal_xp integer NOT NULL DEFAULT 30 CHECK (daily_goal_xp BETWEEN 10 AND 200),
  sound_effects_enabled boolean NOT NULL DEFAULT true,
  tts_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 3. Units
CREATE TABLE IF NOT EXISTS public.units (
  id text PRIMARY KEY,
  course_id text NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  order_index integer NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  theme_color text NOT NULL DEFAULT '#58CC02',
  guidebook_summary text NOT NULL DEFAULT '',
  key_phrases jsonb NOT NULL DEFAULT '[]'::jsonb,
  UNIQUE (course_id, order_index)
);
CREATE INDEX IF NOT EXISTS idx_units_course_order ON public.units (course_id, order_index);

-- 4. Lessons
CREATE TABLE IF NOT EXISTS public.lessons (
  id text PRIMARY KEY,
  unit_id text NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  course_id text NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  order_index integer NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  xp_reward integer NOT NULL DEFAULT 15 CHECK (xp_reward > 0),
  estimated_minutes integer NOT NULL DEFAULT 3,
  UNIQUE (unit_id, order_index)
);
CREATE INDEX IF NOT EXISTS idx_lessons_course_unit ON public.lessons (course_id, unit_id, order_index);

-- 5. Exercises
CREATE TABLE IF NOT EXISTS public.exercises (
  id text PRIMARY KEY,
  lesson_id text NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  order_index integer NOT NULL,
  type text NOT NULL CHECK (type IN ('multiple_choice','translation','word_bank','fill_blank','matching_pairs','listening')),
  prompt text NOT NULL,
  source_text text,
  target_lang text,
  correct_answer text NOT NULL,
  accepted_answers jsonb NOT NULL DEFAULT '[]'::jsonb,
  explanation text NOT NULL,
  hint text,
  UNIQUE (lesson_id, order_index)
);
CREATE INDEX IF NOT EXISTS idx_exercises_lesson_order ON public.exercises (lesson_id, order_index);

-- 6. Exercise Options
CREATE TABLE IF NOT EXISTS public.exercise_options (
  id text PRIMARY KEY,
  exercise_id text NOT NULL REFERENCES public.exercises(id) ON DELETE CASCADE,
  text text NOT NULL,
  translation text,
  match_pair_key text,
  is_correct boolean NOT NULL DEFAULT false,
  order_index integer NOT NULL,
  audio_text text
);
CREATE INDEX IF NOT EXISTS idx_exercise_options_exercise ON public.exercise_options (exercise_id, order_index);

-- 7. User Course Enrollments
CREATE TABLE IF NOT EXISTS public.user_course_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id text NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  enrolled_at timestamptz NOT NULL DEFAULT now(),
  last_accessed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, course_id)
);

-- 8. User Lesson Progress
CREATE TABLE IF NOT EXISTS public.user_lesson_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  lesson_id text NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  course_id text NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  completed boolean NOT NULL DEFAULT false,
  best_accuracy integer NOT NULL DEFAULT 0 CHECK (best_accuracy BETWEEN 0 AND 100),
  attempts_count integer NOT NULL DEFAULT 0,
  last_completed_at timestamptz,
  UNIQUE (user_id, lesson_id)
);
CREATE INDEX IF NOT EXISTS idx_progress_user_course ON public.user_lesson_progress (user_id, course_id);

-- 9. Lesson Attempts (Idempotency Ledger)
CREATE TABLE IF NOT EXISTS public.lesson_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id uuid NOT NULL,
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  lesson_id text NOT NULL REFERENCES public.lessons(id) ON DELETE CASCADE,
  correct_count integer NOT NULL CHECK (correct_count >= 0),
  total_count integer NOT NULL CHECK (total_count > 0),
  accuracy_percent integer NOT NULL CHECK (accuracy_percent BETWEEN 0 AND 100),
  xp_earned integer NOT NULL DEFAULT 0,
  accuracy_bonus_xp integer NOT NULL DEFAULT 0,
  gems_earned integer NOT NULL DEFAULT 0,
  streak_after integer NOT NULL DEFAULT 0,
  streak_incremented boolean NOT NULL DEFAULT false,
  completed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, attempt_id)
);

-- 10. User Stats
CREATE TABLE IF NOT EXISTS public.user_stats (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  total_xp integer NOT NULL DEFAULT 0 CHECK (total_xp >= 0),
  weekly_xp integer NOT NULL DEFAULT 0 CHECK (weekly_xp >= 0),
  today_xp integer NOT NULL DEFAULT 0 CHECK (today_xp >= 0),
  today_xp_date date,
  hearts integer NOT NULL DEFAULT 5 CHECK (hearts BETWEEN 0 AND 5),
  max_hearts integer NOT NULL DEFAULT 5,
  gems integer NOT NULL DEFAULT 50 CHECK (gems >= 0),
  lessons_completed integer NOT NULL DEFAULT 0,
  perfect_lessons integer NOT NULL DEFAULT 0,
  league_tier text NOT NULL DEFAULT 'Bronze' CHECK (league_tier IN ('Bronze','Silver','Gold','Sapphire','Diamond')),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 11. User Streaks
CREATE TABLE IF NOT EXISTS public.user_streaks (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  current_streak integer NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
  longest_streak integer NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
  last_activity_date date,
  streak_freezes integer NOT NULL DEFAULT 0 CHECK (streak_freezes BETWEEN 0 AND 2),
  active_dates jsonb NOT NULL DEFAULT '[]'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 12. Achievements
CREATE TABLE IF NOT EXISTS public.achievements (
  id text PRIMARY KEY,
  code text UNIQUE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  icon_name text NOT NULL,
  category text NOT NULL CHECK (category IN ('xp','streak','lessons','accuracy')),
  target_value integer NOT NULL,
  reward_gems integer NOT NULL DEFAULT 25
);

-- 13. User Achievements
CREATE TABLE IF NOT EXISTS public.user_achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  achievement_id text NOT NULL REFERENCES public.achievements(id) ON DELETE CASCADE,
  unlocked_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, achievement_id)
);

-- 14. Quests & User Quests
CREATE TABLE IF NOT EXISTS public.quests (
  id text PRIMARY KEY,
  code text UNIQUE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  cadence text NOT NULL CHECK (cadence IN ('daily','weekly')),
  metric text NOT NULL CHECK (metric IN ('xp','lessons','perfect_lessons')),
  target_value integer NOT NULL,
  reward_gems integer NOT NULL DEFAULT 20
);

CREATE TABLE IF NOT EXISTS public.user_quests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  quest_id text NOT NULL REFERENCES public.quests(id) ON DELETE CASCADE,
  period_key text NOT NULL,
  current_value integer NOT NULL DEFAULT 0,
  completed boolean NOT NULL DEFAULT false,
  claimed boolean NOT NULL DEFAULT false,
  UNIQUE (user_id, quest_id, period_key)
);

-- 15. Leaderboard Entries
CREATE TABLE IF NOT EXISTS public.leaderboard_entries (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  username text NOT NULL,
  avatar_color text NOT NULL DEFAULT '#58CC02',
  league_tier text NOT NULL DEFAULT 'Bronze',
  weekly_xp integer NOT NULL DEFAULT 0,
  total_xp integer NOT NULL DEFAULT 0,
  current_streak integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_leaderboard_tier_xp ON public.leaderboard_entries (league_tier, weekly_xp DESC, total_xp DESC);
