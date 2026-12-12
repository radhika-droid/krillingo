import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { repository } from '../services';
import type { CompleteLessonPayload } from '../services/repository';

export const QUERY_KEYS = {
  currentUser: ['currentUser'] as const,
  courses: ['courses'] as const,
  dashboard: ['dashboard'] as const,
  unit: (unitId: string) => ['unit', unitId] as const,
  lesson: (lessonId: string) => ['lesson', lessonId] as const,
  attempt: (attemptId: string) => ['attempt', attemptId] as const,
  leaderboard: ['leaderboard'] as const,
  achievements: ['achievements'] as const,
};

export function useCurrentUser() {
  return useQuery({
    queryKey: QUERY_KEYS.currentUser,
    queryFn: () => repository.getCurrentUser(),
    staleTime: 60_000,
  });
}

export function useCourses() {
  return useQuery({
    queryKey: QUERY_KEYS.courses,
    queryFn: () => repository.getCourses(),
    staleTime: 300_000,
  });
}

export function useDashboardSnapshot(enabled = true) {
  return useQuery({
    queryKey: QUERY_KEYS.dashboard,
    queryFn: () => repository.getDashboardSnapshot(),
    enabled,
  });
}

export function useUnitDetails(unitId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.unit(unitId),
    queryFn: () => repository.getUnitDetails(unitId),
    enabled: Boolean(unitId),
  });
}

export function useLessonSession(lessonId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.lesson(lessonId),
    queryFn: () => repository.getLessonSession(lessonId),
    enabled: Boolean(lessonId),
  });
}

export function useAttemptResult(attemptId: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.attempt(attemptId ?? 'none'),
    queryFn: () => repository.getLessonAttemptResult(attemptId!),
    enabled: Boolean(attemptId),
  });
}

export function useInvalidateLearning() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: QUERY_KEYS.currentUser });
    qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboard });
    qc.invalidateQueries({ queryKey: QUERY_KEYS.leaderboard });
    qc.invalidateQueries({ queryKey: QUERY_KEYS.achievements });
  };
}

export function useSwitchCourseMutation() {
  const invalidate = useInvalidateLearning();
  return useMutation({
    mutationFn: (courseId: string) => repository.switchActiveCourse(courseId),
    onSuccess: () => invalidate(),
  });
}

export function useCompleteLessonMutation() {
  const qc = useQueryClient();
  const invalidate = useInvalidateLearning();
  return useMutation({
    mutationFn: (payload: CompleteLessonPayload) => repository.completeLesson(payload),
    onSuccess: (result) => {
      qc.setQueryData(QUERY_KEYS.attempt(result.attemptId), result);
      invalidate();
    },
  });
}

export function useClaimQuestMutation() {
  const invalidate = useInvalidateLearning();
  return useMutation({
    mutationFn: (questId: string) => repository.claimQuestReward(questId),
    onSuccess: () => invalidate(),
  });
}

export function useRefillHeartsMutation() {
  const invalidate = useInvalidateLearning();
  return useMutation({
    mutationFn: () => repository.refillHeartsWithGems(),
    onSuccess: () => invalidate(),
  });
}

export function useBuyStreakFreezeMutation() {
  const invalidate = useInvalidateLearning();
  return useMutation({
    mutationFn: () => repository.buyStreakFreeze(),
    onSuccess: () => invalidate(),
  });
}

export function useUpdateSettingsMutation() {
  const invalidate = useInvalidateLearning();
  return useMutation({
    mutationFn: (input: Parameters<typeof repository.updateSettings>[0]) =>
      repository.updateSettings(input),
    onSuccess: () => invalidate(),
  });
}
