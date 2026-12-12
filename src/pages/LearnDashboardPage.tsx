import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { LearningPath } from '../components/dashboard/LearningPath';
import { RightStatsRail } from '../components/dashboard/RightStatsRail';
import { AppShell } from '../components/layout/AppShell';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useDashboardSnapshot } from '../hooks/useLearningData';

export const LearnDashboardPage: React.FC = () => {
  const { data: snapshot, isLoading, error } = useDashboardSnapshot(true);

  if (isLoading) {
    return (
      <AppShell>
        <div className="space-y-6 animate-pulse">
          <div className="h-28 rounded-3xl bg-slate-100" />
          <div className="h-36 rounded-3xl bg-slate-100" />
          <div className="mx-auto h-20 w-20 rounded-full bg-slate-100" />
        </div>
      </AppShell>
    );
  }

  if (error || !snapshot) {
    return (
      <AppShell>
        <Card className="text-center py-10">
          <h1 className="font-display text-xl font-extrabold text-slate-900">
            Could not load your learning path
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            {error instanceof Error ? error.message : 'Please try refreshing the page.'}
          </p>
        </Card>
      </AppShell>
    );
  }

  const completedSet = new Set(
    snapshot.progress.filter((p) => p.completed).map((p) => p.lessonId)
  );
  const nextLesson =
    snapshot.lessons.find((l) => !completedSet.has(l.id)) ?? snapshot.lessons[0] ?? null;
  const completedCount = snapshot.lessons.filter((l) => completedSet.has(l.id)).length;

  return (
    <AppShell rightRail={<RightStatsRail snapshot={snapshot} />}>
      <div className="space-y-8">
        {/* Course Progress Summary Header */}
        <Card elevated className="rounded-3xl bg-gradient-to-r from-[#F7F9FB] to-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="text-4xl">{snapshot.activeCourse.flagEmoji}</span>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-xl sm:text-2xl font-black text-slate-900">
                    {snapshot.activeCourse.title}
                  </h1>
                </div>
                <p className="text-xs font-bold text-slate-500 mt-0.5">
                  {completedCount} of {snapshot.lessons.length} lessons completed ·{' '}
                  {snapshot.stats.totalXp} Total XP
                </p>
              </div>
            </div>

            {nextLesson && (
              <Link to={`/lesson/${nextLesson.id}`} className="shrink-0">
                <Button size="md">
                  <Sparkles className="h-4 w-4" />
                  Continue Lesson
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
          </div>

          <div className="mt-4">
            <ProgressBar
              value={completedCount}
              max={snapshot.lessons.length}
              heightClass="h-3"
              label="Course completion"
            />
          </div>
        </Card>

        {/* Winding Learning Path */}
        <LearningPath
          units={snapshot.units}
          lessons={snapshot.lessons}
          progress={snapshot.progress}
          activeLessonId={nextLesson?.id ?? null}
        />
      </div>
    </AppShell>
  );
};
