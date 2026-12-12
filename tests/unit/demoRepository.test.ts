import { beforeEach, describe, expect, it } from 'vitest';
import { DemoRepository } from '../../src/services/demoRepository';

describe('DemoRepository persistence and idempotency', () => {
  let repo: DemoRepository;

  beforeEach(() => {
    localStorage.clear();
    repo = new DemoRepository();
  });

  it('registers, onboards, enforces locks, completes lesson, and prevents duplicate XP', async () => {
    const user = await repo.signUp({
      displayName: 'Test Learner',
      email: 'test@krillingo.app',
      password: 'password123',
    });
    expect(user.onboardingCompleted).toBe(false);

    const onboarded = await repo.completeOnboarding({
      courseId: 'es-en',
      learningReason: 'Travel & culture',
      dailyGoalXp: 30,
    });
    expect(onboarded.onboardingCompleted).toBe(true);

    // Lesson 2 should be locked before Lesson 1 is completed
    const l2Before = await repo.getLessonSession('es-u1-l2');
    expect(l2Before.isLocked).toBe(true);

    // Complete Lesson 1 with 100% accuracy
    const attemptId = crypto.randomUUID();
    const firstResult = await repo.completeLesson({
      lessonId: 'es-u1-l1',
      attemptId,
      correctCount: 5,
      totalCount: 5,
    });
    expect(firstResult.alreadyClaimed).toBe(false);
    expect(firstResult.xpEarned).toBe(25); // 15 base + 10 perfect bonus
    expect(firstResult.streakAfter).toBe(1);

    // Re-submitting the same attemptId returns alreadyClaimed=true and does NOT add XP again
    const dupResult = await repo.completeLesson({
      lessonId: 'es-u1-l1',
      attemptId,
      correctCount: 5,
      totalCount: 5,
    });
    expect(dupResult.alreadyClaimed).toBe(true);

    const snap = await repo.getDashboardSnapshot();
    expect(snap.stats.totalXp).toBe(25);
    expect(snap.stats.lessonsCompleted).toBe(1);

    // Lesson 2 is now unlocked
    const l2After = await repo.getLessonSession('es-u1-l2');
    expect(l2After.isLocked).toBe(false);
  });

  it('handles heart deduction, shop purchases, and course switching', async () => {
    await repo.signInDemoQuick();
    const afterDeduct = await repo.deductHeart();
    expect(afterDeduct.hearts).toBe(4);

    const afterRefill = await repo.refillHeartsWithGems();
    expect(afterRefill.hearts).toBe(5);
    expect(afterRefill.gems).toBe(55);

    const switched = await repo.switchActiveCourse('fr-en');
    expect(switched.activeCourseId).toBe('fr-en');
  });
});
