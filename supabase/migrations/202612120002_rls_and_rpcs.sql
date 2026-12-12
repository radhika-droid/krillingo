-- Row-Level Security Policies and Atomic RPCs for Krillingo

ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quests ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_course_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leaderboard_entries ENABLE ROW LEVEL SECURITY;

-- Public read access for static curriculum & catalog tables
CREATE POLICY "Public read courses" ON public.courses FOR SELECT USING (true);
CREATE POLICY "Public read units" ON public.units FOR SELECT USING (true);
CREATE POLICY "Public read lessons" ON public.lessons FOR SELECT USING (true);
CREATE POLICY "Public read exercises" ON public.exercises FOR SELECT USING (true);
CREATE POLICY "Public read exercise_options" ON public.exercise_options FOR SELECT USING (true);
CREATE POLICY "Public read achievements" ON public.achievements FOR SELECT USING (true);
CREATE POLICY "Public read quests" ON public.quests FOR SELECT USING (true);

-- Leaderboard read access for authenticated users
CREATE POLICY "Authenticated read leaderboard" ON public.leaderboard_entries
  FOR SELECT TO authenticated USING (true);

-- User-owned RLS policies
CREATE POLICY "Own profile select" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Own profile update" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Own profile insert" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Own enrollments" ON public.user_course_enrollments
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Own lesson progress" ON public.user_lesson_progress
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Own lesson attempts" ON public.lesson_attempts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Own stats" ON public.user_stats
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Own streaks" ON public.user_streaks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Own achievements" ON public.user_achievements
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Own quests" ON public.user_quests
  FOR SELECT USING (auth.uid() = user_id);

-- Trigger to provision profile, stats, streaks, and leaderboard entry on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_display text;
  v_username text;
BEGIN
  v_display := COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1));
  v_username := regexp_replace(lower(v_display), '[^a-z0-9]', '', 'g') || '_' || substr(NEW.id::text, 1, 5);

  INSERT INTO public.profiles (id, email, display_name, username)
  VALUES (NEW.id, NEW.email, v_display, v_username)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_stats (user_id) VALUES (NEW.id) ON CONFLICT (user_id) DO NOTHING;
  INSERT INTO public.user_streaks (user_id) VALUES (NEW.id) ON CONFLICT (user_id) DO NOTHING;
  INSERT INTO public.leaderboard_entries (user_id, display_name, username)
  VALUES (NEW.id, v_display, v_username)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Atomic, Idempotent Lesson Completion RPC
CREATE OR REPLACE FUNCTION public.complete_lesson_attempt(
  p_lesson_id text,
  p_attempt_id uuid,
  p_correct_count integer,
  p_total_count integer,
  p_timezone text DEFAULT 'UTC'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_existing public.lesson_attempts%ROWTYPE;
  v_lesson public.lessons%ROWTYPE;
  v_already_completed boolean := false;
  v_accuracy integer;
  v_base_xp integer;
  v_bonus_xp integer := 0;
  v_total_xp integer;
  v_gems integer;
  v_today date;
  v_streak public.user_streaks%ROWTYPE;
  v_new_streak integer;
  v_streak_inc boolean := false;
  v_dates jsonb;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Idempotency check
  SELECT * INTO v_existing
  FROM public.lesson_attempts
  WHERE user_id = v_uid AND attempt_id = p_attempt_id;

  IF FOUND THEN
    RETURN jsonb_build_object(
      'attemptId', v_existing.attempt_id,
      'lessonId', v_existing.lesson_id,
      'xpEarned', v_existing.xp_earned,
      'accuracyBonusXp', v_existing.accuracy_bonus_xp,
      'gemsEarned', v_existing.gems_earned,
      'accuracyPercent', v_existing.accuracy_percent,
      'correctCount', v_existing.correct_count,
      'totalCount', v_existing.total_count,
      'streakAfter', v_existing.streak_after,
      'streakIncremented', v_existing.streak_incremented,
      'alreadyClaimed', true,
      'completedAt', v_existing.completed_at
    );
  END IF;

  SELECT * INTO v_lesson FROM public.lessons WHERE id = p_lesson_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Lesson not found';
  END IF;

  SELECT completed INTO v_already_completed
  FROM public.user_lesson_progress
  WHERE user_id = v_uid AND lesson_id = p_lesson_id;

  v_accuracy := LEAST(100, GREATEST(0, ROUND((p_correct_count::numeric / GREATEST(1, p_total_count)) * 100)::integer));
  v_base_xp := CASE WHEN COALESCE(v_already_completed, false) THEN GREATEST(10, v_lesson.xp_reward - 5) ELSE v_lesson.xp_reward END;
  IF v_accuracy = 100 THEN
    v_bonus_xp := 10;
  ELSIF v_accuracy >= 90 THEN
    v_bonus_xp := 5;
  END IF;
  v_total_xp := v_base_xp + v_bonus_xp;
  v_gems := CASE WHEN COALESCE(v_already_completed, false) THEN 5 ELSE 10 END;

  v_today := (now() AT TIME ZONE COALESCE(NULLIF(p_timezone, ''), 'UTC'))::date;

  SELECT * INTO v_streak FROM public.user_streaks WHERE user_id = v_uid FOR UPDATE;
  v_new_streak := COALESCE(v_streak.current_streak, 0);
  v_dates := COALESCE(v_streak.active_dates, '[]'::jsonb);

  IF v_streak.last_activity_date IS NULL THEN
    v_new_streak := 1;
    v_streak_inc := true;
  ELSIF v_streak.last_activity_date = v_today THEN
    v_streak_inc := false;
  ELSIF v_streak.last_activity_date = (v_today - 1) THEN
    v_new_streak := v_new_streak + 1;
    v_streak_inc := true;
  ELSIF v_streak.last_activity_date = (v_today - 2) AND COALESCE(v_streak.streak_freezes, 0) > 0 THEN
    v_new_streak := v_new_streak + 1;
    v_streak_inc := true;
    UPDATE public.user_streaks SET streak_freezes = streak_freezes - 1 WHERE user_id = v_uid;
  ELSE
    v_new_streak := 1;
    v_streak_inc := true;
  END IF;

  IF NOT (v_dates ? to_char(v_today, 'YYYY-MM-DD')) THEN
    v_dates := v_dates || to_jsonb(to_char(v_today, 'YYYY-MM-DD'));
  END IF;

  UPDATE public.user_streaks
  SET current_streak = v_new_streak,
      longest_streak = GREATEST(longest_streak, v_new_streak),
      last_activity_date = v_today,
      active_dates = v_dates,
      updated_at = now()
  WHERE user_id = v_uid;

  INSERT INTO public.user_lesson_progress (user_id, lesson_id, course_id, completed, best_accuracy, attempts_count, last_completed_at)
  VALUES (v_uid, p_lesson_id, v_lesson.course_id, true, v_accuracy, 1, now())
  ON CONFLICT (user_id, lesson_id) DO UPDATE SET
    completed = true,
    best_accuracy = GREATEST(public.user_lesson_progress.best_accuracy, v_accuracy),
    attempts_count = public.user_lesson_progress.attempts_count + 1,
    last_completed_at = now();

  UPDATE public.user_stats
  SET total_xp = total_xp + v_total_xp,
      weekly_xp = weekly_xp + v_total_xp,
      today_xp = CASE WHEN today_xp_date = v_today THEN today_xp + v_total_xp ELSE v_total_xp END,
      today_xp_date = v_today,
      gems = gems + v_gems,
      lessons_completed = lessons_completed + 1,
      perfect_lessons = perfect_lessons + CASE WHEN v_accuracy = 100 THEN 1 ELSE 0 END,
      updated_at = now()
  WHERE user_id = v_uid;

  UPDATE public.leaderboard_entries le
  SET weekly_xp = us.weekly_xp,
      total_xp = us.total_xp,
      current_streak = v_new_streak,
      updated_at = now()
  FROM public.user_stats us
  WHERE le.user_id = v_uid AND us.user_id = v_uid;

  INSERT INTO public.lesson_attempts (
    attempt_id, user_id, lesson_id, correct_count, total_count,
    accuracy_percent, xp_earned, accuracy_bonus_xp, gems_earned,
    streak_after, streak_incremented
  )
  VALUES (
    p_attempt_id, v_uid, p_lesson_id, p_correct_count, p_total_count,
    v_accuracy, v_total_xp, v_bonus_xp, v_gems,
    v_new_streak, v_streak_inc
  );

  RETURN jsonb_build_object(
    'attemptId', p_attempt_id,
    'lessonId', p_lesson_id,
    'xpEarned', v_total_xp,
    'accuracyBonusXp', v_bonus_xp,
    'gemsEarned', v_gems,
    'accuracyPercent', v_accuracy,
    'correctCount', p_correct_count,
    'totalCount', p_total_count,
    'streakAfter', v_new_streak,
    'streakIncremented', v_streak_inc,
    'alreadyClaimed', false,
    'completedAt', now()
  );
END;
$$;
