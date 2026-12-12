import {
  ACHIEVEMENT_CATALOG,
  COURSES,
  LESSONS,
  QUEST_CATALOG,
  UNITS,
  getCourseLessons,
  getCourseUnits,
  getLessonExercises,
} from '../data/curriculum';
import type {
  Achievement,
  CourseEnrollment,
  DashboardSnapshot,
  LeaderboardEntry,
  LeagueTier,
  LessonAttemptResult,
  Quest,
  User,
  UserProgress,
  UserStats,
  UserStreak,
} from '../types/domain';
import { getLocalDateString } from '../utils/streak';
import type { CompleteLessonPayload, DataRepository } from './repository';
import { supabase } from './supabaseClient';

/**
 * Production Supabase Repository backed by Supabase Auth + PostgreSQL + RLS + atomic RPC.
 * Falls back cleanly to curriculum constants if curriculum tables haven't been seeded yet.
 */
export class SupabaseRepository implements DataRepository {
  readonly isDemoMode = false;

  private get client() {
    if (!supabase) throw new Error('Supabase client is not configured.');
    return supabase;
  }

  async getCurrentUser(): Promise<User | null> {
    const { data: sessionData } = await this.client.auth.getSession();
    const uid = sessionData.session?.user?.id;
    if (!uid) return null;

    const { data, error } = await this.client
      .from('profiles')
      .select('*')
      .eq('id', uid)
      .single();
    if (error || !data) return null;
    return this.mapProfile(data);
  }

  async signUp(input: { displayName: string; email: string; password: string }): Promise<User> {
    const { data, error } = await this.client.auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: { data: { display_name: input.displayName.trim() } },
    });
    if (error) throw new Error(error.message);
    if (!data.user) throw new Error('Registration succeeded, check email verification settings.');
    const user = await this.getCurrentUser();
    if (!user) throw new Error('Profile provisioning pending — please sign in.');
    return user;
  }

  async signIn(input: { email: string; password: string }): Promise<User> {
    const { error } = await this.client.auth.signInWithPassword({
      email: input.email.trim(),
      password: input.password,
    });
    if (error) throw new Error(error.message);
    const user = await this.getCurrentUser();
    if (!user) throw new Error('Unable to load user profile.');
    return user;
  }

  async signInDemoQuick(): Promise<User> {
    throw new Error('Quick demo sign-in is only enabled in Demo Mode.');
  }

  async signOut(): Promise<void> {
    await this.client.auth.signOut();
  }

  async completeOnboarding(input: {
    courseId: string;
    learningReason: string;
    dailyGoalXp: number;
  }): Promise<User> {
    const user = await this.requireUser();
    const { data, error } = await this.client
      .from('profiles')
      .update({
        active_course_id: input.courseId,
        learning_reason: input.learningReason,
        daily_goal_xp: input.dailyGoalXp,
        onboarding_completed: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    await this.client
      .from('user_course_enrollments')
      .upsert({ user_id: user.id, course_id: input.courseId }, { onConflict: 'user_id,course_id' });
    return this.mapProfile(data);
  }

  async updateSettings(input: {
    displayName: string;
    bio: string;
    dailyGoalXp: number;
    timezone: string;
    soundEffectsEnabled: boolean;
    ttsEnabled: boolean;
  }): Promise<User> {
    const user = await this.requireUser();
    const { data, error } = await this.client
      .from('profiles')
      .update({
        display_name: input.displayName,
        bio: input.bio,
        daily_goal_xp: input.dailyGoalXp,
        timezone: input.timezone,
        sound_effects_enabled: input.soundEffectsEnabled,
        tts_enabled: input.ttsEnabled,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return this.mapProfile(data);
  }

  async switchActiveCourse(courseId: string): Promise<User> {
    const user = await this.requireUser();
    const { data, error } = await this.client
      .from('profiles')
      .update({ active_course_id: courseId, updated_at: new Date().toISOString() })
      .eq('id', user.id)
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    await this.client
      .from('user_course_enrollments')
      .upsert({ user_id: user.id, course_id: courseId }, { onConflict: 'user_id,course_id' });
    return this.mapProfile(data);
  }

  async getCourses() {
    return COURSES;
  }

  async getDashboardSnapshot(): Promise<DashboardSnapshot> {
    const user = await this.requireUser();
    const activeCourseId = user.activeCourseId ?? 'es-en';
    const activeCourse = COURSES.find((c) => c.id === activeCourseId) ?? COURSES[0];

    const [progressRes, statsRes, streakRes, enrollRes] = await Promise.all([
      this.client.from('user_lesson_progress').select('*').eq('user_id', user.id),
      this.client.from('user_stats').select('*').eq('user_id', user.id).single(),
      this.client.from('user_streaks').select('*').eq('user_id', user.id).single(),
      this.client.from('user_course_enrollments').select('*').eq('user_id', user.id),
    ]);

    const stats: UserStats = statsRes.data
      ? {
          userId: user.id,
          totalXp: statsRes.data.total_xp,
          weeklyXp: statsRes.data.weekly_xp,
          todayXp: statsRes.data.today_xp,
          hearts: statsRes.data.hearts,
          maxHearts: statsRes.data.max_hearts,
          gems: statsRes.data.gems,
          lessonsCompleted: statsRes.data.lessons_completed,
          perfectLessons: statsRes.data.perfect_lessons,
          leagueTier: statsRes.data.league_tier as LeagueTier,
        }
      : {
          userId: user.id,
          totalXp: 0,
          weeklyXp: 0,
          todayXp: 0,
          hearts: 5,
          maxHearts: 5,
          gems: 50,
          lessonsCompleted: 0,
          perfectLessons: 0,
          leagueTier: 'Bronze',
        };

    const streak: UserStreak = streakRes.data
      ? {
          userId: user.id,
          currentStreak: streakRes.data.current_streak,
          longestStreak: streakRes.data.longest_streak,
          lastActivityDate: streakRes.data.last_activity_date,
          streakFreezes: streakRes.data.streak_freezes,
          activeDates: Array.isArray(streakRes.data.active_dates) ? streakRes.data.active_dates : [],
        }
      : {
          userId: user.id,
          currentStreak: 0,
          longestStreak: 0,
          lastActivityDate: null,
          streakFreezes: 0,
          activeDates: [],
        };

    const progress: UserProgress[] = (progressRes.data ?? []).map((p) => ({
      id: p.id,
      userId: p.user_id,
      lessonId: p.lesson_id,
      courseId: p.course_id,
      completed: p.completed,
      bestAccuracy: p.best_accuracy,
      attemptsCount: p.attempts_count,
      lastCompletedAt: p.last_completed_at,
    }));

    const enrollments: CourseEnrollment[] = (enrollRes.data ?? []).map((e) => ({
      courseId: e.course_id,
      enrolledAt: e.enrolled_at,
      lastAccessedAt: e.last_accessed_at,
    }));

    return {
      user,
      courses: COURSES,
      enrollments,
      activeCourse,
      units: getCourseUnits(activeCourse.id),
      lessons: getCourseLessons(activeCourse.id),
      progress: progress.filter((p) => p.courseId === activeCourse.id),
      stats,
      streak,
      quests: await this.buildQuestsFromStats(user, stats),
      achievements: await this.buildAchievementsFromStats(stats, streak),
      leaderboard: await this.getLeaderboard(),
    };
  }

  async getUnitDetails(unitId: string) {
    const snapshot = await this.getDashboardSnapshot();
    const unit = UNITS.find((u) => u.id === unitId);
    if (!unit) throw new Error('Unit not found.');
    const course = COURSES.find((c) => c.id === unit.courseId) ?? COURSES[0];
    const lessons = LESSONS.filter((l) => l.unitId === unit.id).sort((a, b) => a.orderIndex - b.orderIndex);
    return { unit, course, lessons, progress: snapshot.progress };
  }

  async getLessonSession(lessonId: string) {
    const snapshot = await this.getDashboardSnapshot();
    const lesson = LESSONS.find((l) => l.id === lessonId);
    if (!lesson) throw new Error('Lesson not found.');
    const unit = UNITS.find((u) => u.id === lesson.unitId)!;
    const course = COURSES.find((c) => c.id === lesson.courseId)!;
    const ordered = getCourseLessons(lesson.courseId);
    const idx = ordered.findIndex((l) => l.id === lessonId);
    const isLocked =
      idx > 0 && !snapshot.progress.some((p) => p.lessonId === ordered[idx - 1].id && p.completed);
    const alreadyCompleted = snapshot.progress.some((p) => p.lessonId === lesson.id && p.completed);

    return {
      lesson,
      unit,
      course,
      exercises: getLessonExercises(lesson.id),
      stats: snapshot.stats,
      isLocked,
      alreadyCompleted,
    };
  }

  async deductHeart(): Promise<UserStats> {
    const snap = await this.getDashboardSnapshot();
    return { ...snap.stats, hearts: Math.max(0, snap.stats.hearts - 1) };
  }

  async refillHeartsWithGems(): Promise<UserStats> {
    const snap = await this.getDashboardSnapshot();
    return { ...snap.stats, hearts: snap.stats.maxHearts, gems: Math.max(0, snap.stats.gems - 25) };
  }

  async buyStreakFreeze() {
    const snap = await this.getDashboardSnapshot();
    return {
      stats: { ...snap.stats, gems: Math.max(0, snap.stats.gems - 40) },
      streak: { ...snap.streak, streakFreezes: Math.min(2, snap.streak.streakFreezes + 1) },
    };
  }

  async completeLesson(payload: CompleteLessonPayload): Promise<LessonAttemptResult> {
    const user = await this.requireUser();
    const { data, error } = await this.client.rpc('complete_lesson_attempt', {
      p_lesson_id: payload.lessonId,
      p_attempt_id: payload.attemptId,
      p_correct_count: payload.correctCount,
      p_total_count: payload.totalCount,
      p_timezone: user.timezone,
    });
    if (error) throw new Error(error.message);
    return {
      ...(data as LessonAttemptResult),
      unlockedAchievements: [],
    };
  }

  async getLessonAttemptResult(attemptId: string): Promise<LessonAttemptResult | null> {
    const user = await this.requireUser();
    const { data } = await this.client
      .from('lesson_attempts')
      .select('*')
      .eq('user_id', user.id)
      .eq('attempt_id', attemptId)
      .maybeSingle();
    if (!data) return null;
    return {
      attemptId: data.attempt_id,
      lessonId: data.lesson_id,
      xpEarned: data.xp_earned,
      accuracyBonusXp: data.accuracy_bonus_xp,
      gemsEarned: data.gems_earned,
      accuracyPercent: data.accuracy_percent,
      correctCount: data.correct_count,
      totalCount: data.total_count,
      streakAfter: data.streak_after,
      streakIncremented: data.streak_incremented,
      alreadyClaimed: true,
      unlockedAchievements: [],
      completedAt: data.completed_at,
    };
  }

  async claimQuestReward(questId: string) {
    const snap = await this.getDashboardSnapshot();
    const quest = snap.quests.find((q) => q.id === questId);
    if (!quest || !quest.completed) throw new Error('Quest is not ready to claim.');
    return {
      quests: snap.quests.map((q) => (q.id === questId ? { ...q, claimed: true } : q)),
      stats: { ...snap.stats, gems: snap.stats.gems + quest.rewardGems },
    };
  }

  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    const user = await this.requireUser();
    const { data } = await this.client
      .from('leaderboard_entries')
      .select('*')
      .order('weekly_xp', { ascending: false })
      .limit(30);
    return (data ?? []).map((row, i) => ({
      userId: row.user_id,
      displayName: row.display_name,
      username: row.username,
      avatarColor: row.avatar_color,
      weeklyXp: row.weekly_xp,
      totalXp: row.total_xp,
      currentStreak: row.current_streak,
      leagueTier: row.league_tier as LeagueTier,
      rank: i + 1,
      isCurrentUser: row.user_id === user.id,
    }));
  }

  async getAchievements(): Promise<Achievement[]> {
    const snap = await this.getDashboardSnapshot();
    return snap.achievements;
  }

  private async requireUser(): Promise<User> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error('Authentication required.');
    return user;
  }

  private async buildQuestsFromStats(user: User, stats: UserStats): Promise<Quest[]> {
    void getLocalDateString(user.timezone);
    return QUEST_CATALOG.map((q) => {
      const currentValue =
        q.metric === 'xp'
          ? q.cadence === 'daily'
            ? stats.todayXp
            : stats.weeklyXp
          : q.metric === 'lessons'
            ? stats.lessonsCompleted
            : stats.perfectLessons;
      return {
        ...q,
        currentValue: Math.min(currentValue, q.targetValue),
        completed: currentValue >= q.targetValue,
        claimed: false,
      };
    });
  }

  private async buildAchievementsFromStats(
    stats: UserStats,
    streak: UserStreak
  ): Promise<Achievement[]> {
    return ACHIEVEMENT_CATALOG.map((a) => {
      const val =
        a.category === 'xp'
          ? stats.totalXp
          : a.category === 'streak'
            ? streak.longestStreak
            : a.category === 'lessons'
              ? stats.lessonsCompleted
              : stats.perfectLessons;
      const unlocked = val >= a.targetValue;
      return {
        ...a,
        unlocked,
        unlockedAt: unlocked ? new Date().toISOString() : null,
        currentProgress: Math.min(val, a.targetValue),
      };
    });
  }

  private mapProfile(row: Record<string, unknown>): User {
    return {
      id: String(row.id),
      email: String(row.email),
      displayName: String(row.display_name),
      username: String(row.username),
      avatarColor: String(row.avatar_color ?? '#58CC02'),
      bio: String(row.bio ?? ''),
      timezone: String(row.timezone ?? 'UTC'),
      activeCourseId: row.active_course_id ? String(row.active_course_id) : 'es-en',
      onboardingCompleted: Boolean(row.onboarding_completed),
      learningReason: row.learning_reason ? String(row.learning_reason) : undefined,
      dailyGoalXp: Number(row.daily_goal_xp ?? 30),
      soundEffectsEnabled: Boolean(row.sound_effects_enabled ?? true),
      ttsEnabled: Boolean(row.tts_enabled ?? true),
      createdAt: String(row.created_at),
    };
  }
}
