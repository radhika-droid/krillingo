import type {
  Achievement,
  Course,
  DashboardSnapshot,
  Exercise,
  LeaderboardEntry,
  Lesson,
  LessonAttemptResult,
  Quest,
  Unit,
  User,
  UserProgress,
  UserStats,
  UserStreak,
} from '../types/domain';

export interface CompleteLessonPayload {
  lessonId: string;
  attemptId: string;
  correctCount: number;
  totalCount: number;
}

export interface DataRepository {
  readonly isDemoMode: boolean;

  getCurrentUser(): Promise<User | null>;
  signUp(input: { displayName: string; email: string; password: string }): Promise<User>;
  signIn(input: { email: string; password: string }): Promise<User>;
  signInDemoQuick(): Promise<User>;
  signOut(): Promise<void>;

  completeOnboarding(input: {
    courseId: string;
    learningReason: string;
    dailyGoalXp: number;
  }): Promise<User>;

  updateSettings(input: {
    displayName: string;
    bio: string;
    dailyGoalXp: number;
    timezone: string;
    soundEffectsEnabled: boolean;
    ttsEnabled: boolean;
  }): Promise<User>;

  switchActiveCourse(courseId: string): Promise<User>;

  getCourses(): Promise<Course[]>;
  getDashboardSnapshot(): Promise<DashboardSnapshot>;
  getUnitDetails(unitId: string): Promise<{
    unit: Unit;
    course: Course;
    lessons: Lesson[];
    progress: UserProgress[];
  }>;
  getLessonSession(lessonId: string): Promise<{
    lesson: Lesson;
    unit: Unit;
    course: Course;
    exercises: Exercise[];
    stats: UserStats;
    isLocked: boolean;
    alreadyCompleted: boolean;
  }>;

  deductHeart(): Promise<UserStats>;
  refillHeartsWithGems(): Promise<UserStats>;
  buyStreakFreeze(): Promise<{ stats: UserStats; streak: UserStreak }>;

  completeLesson(payload: CompleteLessonPayload): Promise<LessonAttemptResult>;
  getLessonAttemptResult(attemptId: string): Promise<LessonAttemptResult | null>;

  claimQuestReward(questId: string): Promise<{ quests: Quest[]; stats: UserStats }>;
  getLeaderboard(): Promise<LeaderboardEntry[]>;
  getAchievements(): Promise<Achievement[]>;
}
