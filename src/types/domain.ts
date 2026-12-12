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

export interface KeyPhrase {
  phrase: string;
  translation: string;
  note?: string;
}

export interface Unit {
  id: string;
  courseId: string;
  orderIndex: number;
  title: string;
  description: string;
  themeColor: string;
  guidebookSummary: string;
  keyPhrases: KeyPhrase[];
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
  lastActivityDate: string | null;
  streakFreezes: number;
  activeDates: string[];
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

export interface CourseEnrollment {
  courseId: string;
  enrolledAt: string;
  lastAccessedAt: string;
}

export interface DashboardSnapshot {
  user: User;
  courses: Course[];
  enrollments: CourseEnrollment[];
  activeCourse: Course;
  units: Unit[];
  lessons: Lesson[];
  progress: UserProgress[];
  stats: UserStats;
  streak: UserStreak;
  quests: Quest[];
  achievements: Achievement[];
  leaderboard: LeaderboardEntry[];
}
