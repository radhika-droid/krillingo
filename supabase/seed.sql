-- Krillingo Seed Data: Courses, Achievements, Quests, and Sample Spanish Unit 1
INSERT INTO public.courses (id, slug, title, language_name, native_language, flag_emoji, accent_color, description, difficulty_label, is_available)
VALUES
  ('es-en', 'spanish', 'Spanish Foundations', 'Spanish', 'English', '🇪🇸', '#58CC02', 'Master everyday greetings, café conversations, travel essentials, and present-tense grammar.', 'Beginner A1', true),
  ('fr-en', 'french', 'French Essentials', 'French', 'English', '🇫🇷', '#1CB0F6', 'Learn Parisian greetings, polite requests, food vocabulary, and clear pronunciation.', 'Beginner A1', true),
  ('ja-en', 'japanese', 'Japanese Starter', 'Japanese', 'English', '🇯🇵', '#CE82FF', 'Start speaking polite Japanese phrases alongside essential romaji and kana vocabulary.', 'Beginner N5', true),
  ('de-en', 'german', 'German Basics', 'German', 'English', '🇩🇪', '#FF9600', 'Build confidence with German greetings, numbers, café ordering, and core nouns.', 'Beginner A1', true)
ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, description = EXCLUDED.description;

INSERT INTO public.achievements (id, code, title, description, icon_name, category, target_value, reward_gems)
VALUES
  ('ach-first-lesson', 'first_splash', 'First Splash', 'Complete your very first Krillingo lesson.', 'Sparkles', 'lessons', 1, 20),
  ('ach-xp-100', 'xp_century', 'XP Sprinter', 'Earn 100 total XP across any course.', 'Zap', 'xp', 100, 30),
  ('ach-xp-500', 'xp_voyager', 'Reef Voyager', 'Earn 500 total XP and climb the leagues.', 'Award', 'xp', 500, 60),
  ('ach-streak-3', 'streak_3', 'Spark Keeper', 'Reach a 3-day learning streak.', 'Flame', 'streak', 3, 35),
  ('ach-streak-7', 'streak_7', 'Tide Master', 'Maintain a 7-day unbroken streak.', 'Crown', 'streak', 7, 75),
  ('ach-perfect-1', 'sharpshooter', 'Sharpshooter', 'Finish a lesson with 100% accuracy.', 'Target', 'accuracy', 1, 25),
  ('ach-lessons-5', 'scholar_5', 'Steady Scholar', 'Complete 5 lessons.', 'BookOpen', 'lessons', 5, 40),
  ('ach-lessons-10', 'polyglot_10', 'Pathfinder', 'Complete 10 lessons.', 'Compass', 'lessons', 10, 80)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.quests (id, code, title, description, cadence, metric, target_value, reward_gems)
VALUES
  ('q-daily-xp', 'daily_xp_30', 'Earn 30 XP today', 'Complete lessons to gather 30 XP before midnight.', 'daily', 'xp', 30, 20),
  ('q-daily-lessons', 'daily_lessons_2', 'Complete 2 lessons', 'Finish any two lessons or practice sessions today.', 'daily', 'lessons', 2, 25),
  ('q-daily-perfect', 'daily_perfect_1', 'Score 100% in a lesson', 'Finish one lesson with zero mistakes.', 'daily', 'perfect_lessons', 1, 30),
  ('q-weekly-xp', 'weekly_xp_150', 'Weekly Sprint: 150 XP', 'Earn 150 XP this week to stay in the promotion zone.', 'weekly', 'xp', 150, 50)
ON CONFLICT (id) DO NOTHING;
