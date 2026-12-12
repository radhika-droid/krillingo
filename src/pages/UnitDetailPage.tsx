import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, Play, Volume2 } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { getCourseLessons } from '../data/curriculum';
import { useCurrentUser, useUnitDetails } from '../hooks/useLearningData';
import { useSpeech } from '../hooks/useSpeech';

export const UnitDetailPage: React.FC = () => {
  const { unitId = '' } = useParams();
  const { data: user } = useCurrentUser();
  const { data, isLoading, error } = useUnitDetails(unitId);
  const { speak } = useSpeech(user?.ttsEnabled ?? true, user?.soundEffectsEnabled ?? true);

  if (isLoading) {
    return (
      <AppShell>
        <div className="space-y-4 animate-pulse">
          <div className="h-32 rounded-3xl bg-slate-100" />
          <div className="h-48 rounded-3xl bg-slate-100" />
        </div>
      </AppShell>
    );
  }

  if (error || !data) {
    return (
      <AppShell>
        <Card className="text-center py-10">
          <h1 className="font-display text-xl font-extrabold">Unit not found</h1>
          <Link to="/learn" className="mt-4 inline-block">
            <Button variant="outline">Back to Learning Path</Button>
          </Link>
        </Card>
      </AppShell>
    );
  }

  const { unit, course, lessons, progress } = data;
  const completedIds = new Set(progress.filter((p) => p.completed).map((p) => p.lessonId));
  const orderedCourseLessons = getCourseLessons(course.id);

  const isLessonUnlocked = (lessonId: string) => {
    const idx = orderedCourseLessons.findIndex((l) => l.id === lessonId);
    if (idx <= 0) return true;
    return completedIds.has(orderedCourseLessons[idx - 1].id);
  };

  const langCode =
    course.id === 'fr-en'
      ? 'fr-FR'
      : course.id === 'ja-en'
        ? 'ja-JP'
        : course.id === 'de-en'
          ? 'de-DE'
          : 'es-ES';

  return (
    <AppShell>
      <div className="space-y-6">
        <Link
          to="/learn"
          className="inline-flex items-center gap-2 text-sm font-extrabold text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {course.languageName} Path
        </Link>

        {/* Unit Hero */}
        <div
          className="rounded-3xl p-6 text-white shadow-[0_4px_0_rgba(0,0,0,0.14)]"
          style={{ backgroundColor: unit.themeColor }}
        >
          <p className="text-xs font-black uppercase tracking-widest opacity-90">
            {course.flagEmoji} {course.languageName} · Unit {unit.orderIndex} Guidebook
          </p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-black">{unit.title}</h1>
          <p className="mt-2 text-sm sm:text-base opacity-95">{unit.guidebookSummary}</p>
        </div>

        {/* Key Phrases */}
        <Card>
          <h2 className="font-display text-lg font-extrabold text-slate-900 mb-3">
            Key Phrases to Know
          </h2>
          <div className="space-y-3">
            {unit.keyPhrases.map((item) => (
              <div
                key={item.phrase}
                className="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#E5E7EB] bg-slate-50 px-4 py-3"
              >
                <div>
                  <p className="font-display text-base font-extrabold text-slate-900" lang={langCode.slice(0, 2)}>
                    {item.phrase}
                  </p>
                  <p className="text-sm font-medium text-slate-600">{item.translation}</p>
                  {item.note && (
                    <p className="text-xs font-semibold text-slate-400 mt-0.5">{item.note}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => speak(item.phrase, langCode)}
                  aria-label={`Pronounce ${item.phrase}`}
                  className="rounded-xl border-2 border-[#E5E7EB] bg-white p-2.5 text-[#1CB0F6] hover:border-[#1CB0F6] cursor-pointer shrink-0"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </Card>

        {/* Lessons List */}
        <div className="space-y-3">
          <h2 className="font-display text-lg font-extrabold text-slate-900">
            Lessons in this Unit
          </h2>
          {lessons.map((lesson) => {
            const done = completedIds.has(lesson.id);
            const unlocked = isLessonUnlocked(lesson.id);
            const prog = progress.find((p) => p.lessonId === lesson.id);

            return (
              <Card key={lesson.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black uppercase text-slate-400">
                      Lesson {lesson.orderIndex}
                    </span>
                    {done && (
                      <Badge tone="green">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Best: {prog?.bestAccuracy ?? 100}%
                      </Badge>
                    )}
                  </div>
                  <h3 className="mt-1 font-display text-lg font-extrabold text-slate-900">
                    {lesson.title}
                  </h3>
                  <p className="text-sm text-slate-600">
                    {lesson.description} · {lesson.exerciseCount} exercises · +{lesson.xpReward} XP
                  </p>
                </div>

                {unlocked ? (
                  <Link to={`/lesson/${lesson.id}`} className="shrink-0">
                    <Button variant={done ? 'outline' : 'primary'} size="sm">
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {done ? 'Practice' : 'Start'}
                    </Button>
                  </Link>
                ) : (
                  <Button size="sm" disabled>
                    <Lock className="h-3.5 w-3.5" />
                    Locked
                  </Button>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
};
