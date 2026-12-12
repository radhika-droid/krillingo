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
import { applyStreakActivity, getLocalDateString } from '../utils/streak';
import type { CompleteLessonPayload, DataRepository } from './repository';

const STORAGE_KEY = 'krillingo_demo_store_v1';

interface StoredAccount {
  user: User;
  passwordHash: string;
  enrollments: CourseEnrollment[];
  progress: UserProgress[];
  stats: UserStats;
  streak: UserStreak;
  attempts: Record<string, LessonAttemptResult>;
  unlockedAchievements: Record<string, string>; // achievementId -> ISO timestamp
  claimedQuests: Record<string, string>; // `${questId}:${periodKey}` -> ISO timestamp
}

interface DemoStoreState {
  currentUserId: string | null;
  accounts: Record<string, StoredAccount>;
}

const SEEDED_PEERS: Omit<LeaderboardEntry, 'rank' | 'isCurrentUser'>[] = [
  { userId: 'peer-1', displayName: 'Sofia Alvarez', username: 'sofia_madrid', avatarColor: '#1CB0F6', weeklyXp: 195, totalXp: 1420, currentStreak: 12, leagueTier: 'Bronze' },
  { userId: 'peer-2', displayName: 'Liam Chen', username: 'liam_polyglot', avatarColor: '#CE82FF', weeklyXp: 145, totalXp: 980, currentStreak: 7, leagueTier: 'Bronze' },
  { userId: 'peer-3', displayName: 'Nadia Okafor', username: 'nadia_learns', avatarColor: '#FF9600', weeklyXp: 110, totalXp: 640, currentStreak: 5, leagueTier: 'Bronze' },
  { userId: 'peer-4', displayName: 'Kenji Sato', username: 'kenji_tokyo', avatarColor: '#58CC02', weeklyXp: 85, totalXp: 510, currentStreak: 4, leagueTier: 'Bronze' },
  { userId: 'peer-5', displayName: 'Clara Weber', username: 'clara_berlin', avatarColor: '#FF4B4B', weeklyXp: 55, totalXp: 320, currentStreak: 2, leagueTier: 'Bronze' },
  { userId: 'peer-6', displayName: 'Mateo Silva', username: 'mateo_rio', avatarColor: '#FFC800', weeklyXp: 30, totalXp: 180, currentStreak: 1, leagueTier: 'Bronze' },
];

function simpleHash(input: string): string {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return `demo_${Math.abs(hash)}`;
}

function detectedTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

function createInitialAccount(params: {
  id: string;
  displayName: string;
  email: string;
  password: string;
  onboardingCompleted?: boolean;
  activeCourseId?: string | null;
  starterXp?: number;
  starterStreak?: number;
  starterCompletedLessonIds?: string[];
}): StoredAccount {
  const tz = detectedTimezone();
  const now = new Date().toISOString();
  const today = getLocalDateString(tz);
  const slugBase = params.displayName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'learner';

  const user: User = {
    id: params.id,
    email: params.email.toLowerCase(),
    displayName: params.displayName,
    username: `${slugBase}_${params.id.slice(-4)}`,
    avatarColor: '#58CC02',
    bio: 'Exploring languages one joyful lesson at a time.',
    timezone: tz,
    activeCourseId: params.activeCourseId ?? 'es-en',
    onboardingCompleted: params.onboardingCompleted ?? false,
    learningReason: 'Travel & culture',
    dailyGoalXp: 30,
    soundEffectsEnabled: true,
    ttsEnabled: true,
    createdAt: now,
  };

  const completedIds = params.starterCompletedLessonIds ?? [];
  const progress: UserProgress[] = completedIds.map((lessonId) => ({
    id: `prog-${lessonId}`,
    userId: params.id,
    lessonId,
    courseId: 'es-en',
    completed: true,
    bestAccuracy: 100,
    attemptsCount: 1,
    lastCompletedAt: now,
  }));

  const stats: UserStats = {
    userId: params.id,
    totalXp: params.starterXp ?? 0,
    weeklyXp: params.starterXp ?? 0,
    todayXp: params.starterXp ? Math.min(params.starterXp, 25) : 0,
    hearts: 5,
    maxHearts: 5,
    gems: 80,
    lessonsCompleted: completedIds.length,
    perfectLessons: completedIds.length,
    leagueTier: computeLeagueTier(params.starterXp ?? 0),
  };

  const streak: UserStreak = {
    userId: params.id,
    currentStreak: params.starterStreak ?? 0,
    longestStreak: params.starterStreak ?? 0,
    lastActivityDate: params.starterStreak ? today : null,
    streakFreezes: 1,
    activeDates: params.starterStreak ? [today] : [],
  };

  const enrollments: CourseEnrollment[] = [
    { courseId: user.activeCourseId ?? 'es-en', enrolledAt: now, lastAccessedAt: now },
  ];

  const unlockedAchievements: Record<string, string> = {};
  if (completedIds.length >= 1) unlockedAchievements['ach-first-lesson'] = now;
  if (completedIds.length >= 1) unlockedAchievements['ach-perfect-1'] = now;

  return {
    user,
    passwordHash: simpleHash(params.password),
    enrollments,
    progress,
    stats,
    streak,
    attempts: {},
    unlockedAchievements,
    claimedQuests: {},
  };
}

function computeLeagueTier(weeklyXp: number): LeagueTier {
  if (weeklyXp >= 600) return 'Diamond';
  if (weeklyXp >= 350) return 'Sapphire';
  if (weeklyXp >= 200) return 'Gold';
  if (weeklyXp >= 100) return 'Silver';
  return 'Bronze';
}

function readStore(): DemoStoreState {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw) as DemoStoreState;
    } catch {
      // fall through to fresh seeded state
    }
  }

  const demoUser = createInitialAccount({
    id: 'demo-maya-1001',
    displayName: 'Maya Rivera',
    email: 'maya@krillingo.app',
    password: 'password123',
    onboardingCompleted: true,
    activeCourseId: 'es-en',
    starterXp: 45,
    starterStreak: 3,
    starterCompletedLessonIds: ['es-u1-l1', 'es-u1-l2'],
  });

  const initial: DemoStoreState = {
    currentUserId: null,
    accounts: {
      [demoUser.user.id]: demoUser,
    },
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
  return initial;
}

function writeStore(state: DemoStoreState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getActiveAccountOrThrow(store: DemoStoreState): StoredAccount {
  if (!store.currentUserId || !store.accounts[store.currentUserId]) {
    throw new Error('Please sign in to continue.');
  }
  return store.accounts[store.currentUserId];
}

function buildAchievements(account: StoredAccount): Achievement[] {
  return ACHIEVEMENT_CATALOG.map((item) => {
    let currentProgress = 0;
    if (item.category === 'xp') currentProgress = account.stats.totalXp;
    if (item.category === 'streak') currentProgress = account.streak.longestStreak;
    if (item.category === 'lessons') currentProgress = account.stats.lessonsCompleted;
    if (item.category === 'accuracy') currentProgress = account.stats.perfectLessons;

    const unlockedAt = account.unlockedAchievements[item.id] ?? null;
    const unlocked = Boolean(unlockedAt) || currentProgress >= item.targetValue;

    return {
      ...item,
      unlocked,
      unlockedAt: unlockedAt ?? (unlocked ? new Date().toISOString() : null),
      currentProgress: Math.min(currentProgress, item.targetValue),
    };
  });
}

function buildQuests(account: StoredAccount): Quest[] {
  const todayKey = getLocalDateString(account.user.timezone);
  const weekKey = `${todayKey.slice(0, 7)}-w`;

  return QUEST_CATALOG.map((q) => {
    const periodKey = q.cadence === 'daily' ? todayKey : weekKey;
    let currentValue = 0;
    if (q.metric === 'xp') {
      currentValue = q.cadence === 'daily' ? account.stats.todayXp : account.stats.weeklyXp;
    } else if (q.metric === 'lessons') {
      currentValue = Math.min(account.stats.lessonsCompleted, q.targetValue);
    } else if (q.metric === 'perfect_lessons') {
      currentValue = Math.min(account.stats.perfectLessons, q.targetValue);
    }

    const completed = currentValue >= q.targetValue;
    const claimed = Boolean(account.claimedQuests[`${q.id}:${periodKey}`]);
    return {
      ...q,
      currentValue: Math.min(currentValue, q.targetValue),
      completed,
      claimed,
    };
  });
}

function isLessonLockedForAccount(lessonId: string, account: StoredAccount): boolean {
  const lesson = LESSONS.find((l) => l.id === lessonId);
  if (!lesson) return true;
  const ordered = getCourseLessons(lesson.courseId);
  const idx = ordered.findIndex((l) => l.id === lessonId);
  if (idx <= 0) return false;
  const prevLesson = ordered[idx - 1];
  return !account.progress.some((p) => p.lessonId === prevLesson.id && p.completed);
}

export class DemoRepository implements DataRepository {
  readonly isDemoMode = true;

  async getCurrentUser(): Promise<User | null> {
    const store = readStore();
    if (!store.currentUserId) return null;
    return store.accounts[store.currentUserId]?.user ?? null;
  }

  async signUp(input: { displayName: string; email: string; password: string }): Promise<User> {
    const store = readStore();
    const emailLower = input.email.trim().toLowerCase();
    const existing = Object.values(store.accounts).find((a) => a.user.email === emailLower);
    if (existing) {
      throw new Error('An account with this email already exists. Please sign in instead.');
    }

    const id = `user-${crypto.randomUUID().slice(0, 8)}`;
    const account = createInitialAccount({
      id,
      displayName: input.displayName.trim(),
      email: emailLower,
      password: input.password,
      onboardingCompleted: false,
      activeCourseId: 'es-en',
      starterXp: 0,
      starterStreak: 0,
    });
    store.accounts[id] = account;
    store.currentUserId = id;
    writeStore(store);
    return account.user;
  }

  async signIn(input: { email: string; password: string }): Promise<User> {
    const store = readStore();
    const emailLower = input.email.trim().toLowerCase();
    const account = Object.values(store.accounts).find((a) => a.user.email === emailLower);
    if (!account || account.passwordHash !== simpleHash(input.password)) {
      throw new Error('Invalid email or password.');
    }
    store.currentUserId = account.user.id;
    writeStore(store);
    return account.user;
  }

  async signInDemoQuick(): Promise<User> {
    const store = readStore();
    const demoId = 'demo-maya-1001';
    if (!store.accounts[demoId]) {
      store.accounts[demoId] = createInitialAccount({
        id: demoId,
        displayName: 'Maya Rivera',
        email: 'maya@krillingo.app',
        password: 'password123',
        onboardingCompleted: true,
        activeCourseId: 'es-en',
        starterXp: 45,
        starterStreak: 3,
        starterCompletedLessonIds: ['es-u1-l1', 'es-u1-l2'],
      });
    }
    store.currentUserId = demoId;
    writeStore(store);
    return store.accounts[demoId].user;
  }

  async signOut(): Promise<void> {
    const store = readStore();
    store.currentUserId = null;
    writeStore(store);
  }

  async completeOnboarding(input: {
    courseId: string;
    learningReason: string;
    dailyGoalXp: number;
  }): Promise<User> {
    const store = readStore();
    const account = getActiveAccountOrThrow(store);
    account.user = {
      ...account.user,
      activeCourseId: input.courseId,
      learningReason: input.learningReason,
      dailyGoalXp: input.dailyGoalXp,
      onboardingCompleted: true,
    };
    if (!account.enrollments.some((e) => e.courseId === input.courseId)) {
      const now = new Date().toISOString();
      account.enrollments.push({ courseId: input.courseId, enrolledAt: now, lastAccessedAt: now });
    }
    writeStore(store);
    return account.user;
  }

  async updateSettings(input: {
    displayName: string;
    bio: string;
    dailyGoalXp: number;
    timezone: string;
    soundEffectsEnabled: boolean;
    ttsEnabled: boolean;
  }): Promise<User> {
    const store = readStore();
    const account = getActiveAccountOrThrow(store);
    account.user = {
      ...account.user,
      displayName: input.displayName.trim(),
      bio: input.bio.trim(),
      dailyGoalXp: input.dailyGoalXp,
      timezone: input.timezone,
      soundEffectsEnabled: input.soundEffectsEnabled,
      ttsEnabled: input.ttsEnabled,
    };
    writeStore(store);
    return account.user;
  }

  async switchActiveCourse(courseId: string): Promise<User> {
    const store = readStore();
    const account = getActiveAccountOrThrow(store);
    const course = COURSES.find((c) => c.id === courseId);
    if (!course) throw new Error('Course not found.');
    const now = new Date().toISOString();
    account.user = { ...account.user, activeCourseId: courseId };
    const existing = account.enrollments.find((e) => e.courseId === courseId);
    if (existing) {
      existing.lastAccessedAt = now;
    } else {
      account.enrollments.push({ courseId, enrolledAt: now, lastAccessedAt: now });
    }
    writeStore(store);
    return account.user;
  }

  async getCourses() {
    return COURSES;
  }

  async getDashboardSnapshot(): Promise<DashboardSnapshot> {
    const store = readStore();
    const account = getActiveAccountOrThrow(store);
    const activeCourseId = account.user.activeCourseId ?? 'es-en';
    const activeCourse = COURSES.find((c) => c.id === activeCourseId) ?? COURSES[0];

    return {
      user: account.user,
      courses: COURSES,
      enrollments: account.enrollments,
      activeCourse,
      units: getCourseUnits(activeCourse.id),
      lessons: getCourseLessons(activeCourse.id),
      progress: account.progress.filter((p) => p.courseId === activeCourse.id),
      stats: account.stats,
      streak: account.streak,
      quests: buildQuests(account),
      achievements: buildAchievements(account),
      leaderboard: await this.getLeaderboard(),
    };
  }

  async getUnitDetails(unitId: string) {
    const store = readStore();
    const account = getActiveAccountOrThrow(store);
    const unit = UNITS.find((u) => u.id === unitId);
    if (!unit) throw new Error('Unit not found.');
    const course = COURSES.find((c) => c.id === unit.courseId) ?? COURSES[0];
    const lessons = LESSONS.filter((l) => l.unitId === unit.id).sort(
      (a, b) => a.orderIndex - b.orderIndex
    );
    const progress = account.progress.filter((p) => p.courseId === course.id);
    return { unit, course, lessons, progress };
  }

  async getLessonSession(lessonId: string) {
    const store = readStore();
    const account = getActiveAccountOrThrow(store);
    const lesson = LESSONS.find((l) => l.id === lessonId);
    if (!lesson) throw new Error('Lesson not found.');
    const unit = UNITS.find((u) => u.id === lesson.unitId)!;
    const course = COURSES.find((c) => c.id === lesson.courseId)!;
    const exercises = getLessonExercises(lesson.id);
    const alreadyCompleted = account.progress.some(
      (p) => p.lessonId === lesson.id && p.completed
    );
    const isLocked = isLessonLockedForAccount(lesson.id, account);
    return {
      lesson,
      unit,
      course,
      exercises,
      stats: account.stats,
      isLocked,
      alreadyCompleted,
    };
  }

  async deductHeart(): Promise<UserStats> {
    const store = readStore();
    const account = getActiveAccountOrThrow(store);
    account.stats = {
      ...account.stats,
      hearts: Math.max(0, account.stats.hearts - 1),
    };
    writeStore(store);
    return account.stats;
  }

  async refillHeartsWithGems(): Promise<UserStats> {
    const store = readStore();
    const account = getActiveAccountOrThrow(store);
    const cost = 25;
    if (account.stats.hearts >= account.stats.maxHearts) {
      return account.stats;
    }
    if (account.stats.gems < cost) {
      throw new Error('Not enough Gems to refill hearts (25 Gems required).');
    }
    account.stats = {
      ...account.stats,
      gems: account.stats.gems - cost,
      hearts: account.stats.maxHearts,
    };
    writeStore(store);
    return account.stats;
  }

  async buyStreakFreeze(): Promise<{ stats: UserStats; streak: UserStreak }> {
    const store = readStore();
    const account = getActiveAccountOrThrow(store);
    const cost = 40;
    if (account.streak.streakFreezes >= 2) {
      throw new Error('You already hold the maximum of 2 Streak Freezes.');
    }
    if (account.stats.gems < cost) {
      throw new Error('Not enough Gems (40 Gems required).');
    }
    account.stats = { ...account.stats, gems: account.stats.gems - cost };
    account.streak = {
      ...account.streak,
      streakFreezes: account.streak.streakFreezes + 1,
    };
    writeStore(store);
    return { stats: account.stats, streak: account.streak };
  }

  async completeLesson(payload: CompleteLessonPayload): Promise<LessonAttemptResult> {
    const store = readStore();
    const account = getActiveAccountOrThrow(store);

    // Idempotency guard: prevent duplicate rewards if attemptId already recorded
    const existingAttempt = account.attempts[payload.attemptId];
    if (existingAttempt) {
      return { ...existingAttempt, alreadyClaimed: true };
    }

    const lesson = LESSONS.find((l) => l.id === payload.lessonId);
    if (!lesson) throw new Error('Lesson not found.');

    const existingProg = account.progress.find((p) => p.lessonId === lesson.id);
    const alreadyCompleted = Boolean(existingProg?.completed);
    const accuracyPercent = Math.min(
      100,
      Math.max(0, Math.round((payload.correctCount / Math.max(1, payload.totalCount)) * 100))
    );

    const baseXp = alreadyCompleted ? Math.max(10, lesson.xpReward - 5) : lesson.xpReward;
    const accuracyBonusXp = accuracyPercent === 100 ? 10 : accuracyPercent >= 90 ? 5 : 0;
    const xpEarned = baseXp + accuracyBonusXp;
    const gemsEarned = alreadyCompleted ? 5 : 10;

    const now = new Date().toISOString();
    const { updated: updatedStreak, incremented } = applyStreakActivity(
      account.streak,
      account.user.timezone
    );
    account.streak = updatedStreak;

    if (existingProg) {
      existingProg.completed = true;
      existingProg.bestAccuracy = Math.max(existingProg.bestAccuracy, accuracyPercent);
      existingProg.attemptsCount += 1;
      existingProg.lastCompletedAt = now;
    } else {
      account.progress.push({
        id: `prog-${lesson.id}`,
        userId: account.user.id,
        lessonId: lesson.id,
        courseId: lesson.courseId,
        completed: true,
        bestAccuracy: accuracyPercent,
        attemptsCount: 1,
        lastCompletedAt: now,
      });
    }

    const nextWeeklyXp = account.stats.weeklyXp + xpEarned;
    account.stats = {
      ...account.stats,
      totalXp: account.stats.totalXp + xpEarned,
      weeklyXp: nextWeeklyXp,
      todayXp: account.stats.todayXp + xpEarned,
      gems: account.stats.gems + gemsEarned,
      lessonsCompleted: account.stats.lessonsCompleted + 1,
      perfectLessons: account.stats.perfectLessons + (accuracyPercent === 100 ? 1 : 0),
      leagueTier: computeLeagueTier(nextWeeklyXp),
    };

    const beforeIds = new Set(Object.keys(account.unlockedAchievements));
    const evaluated = buildAchievements(account);
    const newlyUnlocked: Achievement[] = [];
    for (const ach of evaluated) {
      if (ach.unlocked && !beforeIds.has(ach.id)) {
        account.unlockedAchievements[ach.id] = now;
        account.stats.gems += ach.rewardGems;
        newlyUnlocked.push(ach);
      }
    }

    const result: LessonAttemptResult = {
      attemptId: payload.attemptId,
      lessonId: lesson.id,
      xpEarned,
      accuracyBonusXp,
      gemsEarned,
      accuracyPercent,
      correctCount: payload.correctCount,
      totalCount: payload.totalCount,
      streakAfter: account.streak.currentStreak,
      streakIncremented: incremented,
      alreadyClaimed: false,
      unlockedAchievements: newlyUnlocked,
      completedAt: now,
    };

    account.attempts[payload.attemptId] = result;
    writeStore(store);
    return result;
  }

  async getLessonAttemptResult(attemptId: string): Promise<LessonAttemptResult | null> {
    const store = readStore();
    const account = getActiveAccountOrThrow(store);
    const found = account.attempts[attemptId];
    return found ? { ...found, alreadyClaimed: true } : null;
  }

  async claimQuestReward(questId: string): Promise<{ quests: Quest[]; stats: UserStats }> {
    const store = readStore();
    const account = getActiveAccountOrThrow(store);
    const quests = buildQuests(account);
    const target = quests.find((q) => q.id === questId);
    if (!target) throw new Error('Quest not found.');
    if (!target.completed) throw new Error('Complete the quest goal first.');
    if (target.claimed) return { quests, stats: account.stats };

    const todayKey = getLocalDateString(account.user.timezone);
    const periodKey = target.cadence === 'daily' ? todayKey : `${todayKey.slice(0, 7)}-w`;
    account.claimedQuests[`${questId}:${periodKey}`] = new Date().toISOString();
    account.stats = {
      ...account.stats,
      gems: account.stats.gems + target.rewardGems,
    };
    writeStore(store);
    return { quests: buildQuests(account), stats: account.stats };
  }

  async getLeaderboard(): Promise<LeaderboardEntry[]> {
    const store = readStore();
    const account = getActiveAccountOrThrow(store);

    const combined: Omit<LeaderboardEntry, 'rank'>[] = [
      ...SEEDED_PEERS.map((p) => ({ ...p, isCurrentUser: false })),
      {
        userId: account.user.id,
        displayName: account.user.displayName,
        username: account.user.username,
        avatarColor: account.user.avatarColor,
        weeklyXp: account.stats.weeklyXp,
        totalXp: account.stats.totalXp,
        currentStreak: account.streak.currentStreak,
        leagueTier: account.stats.leagueTier,
        isCurrentUser: true,
      },
    ];

    combined.sort((a, b) => b.weeklyXp - a.weeklyXp || b.totalXp - a.totalXp);
    return combined.map((entry, idx) => ({ ...entry, rank: idx + 1 }));
  }

  async getAchievements(): Promise<Achievement[]> {
    const store = readStore();
    const account = getActiveAccountOrThrow(store);
    return buildAchievements(account);
  }
}
