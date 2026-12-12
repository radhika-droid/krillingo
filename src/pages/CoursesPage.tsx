import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Layers } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { PublicHeader } from '../components/layout/PublicHeader';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { COURSES } from '../data/curriculum';
import { useCurrentUser, useSwitchCourseMutation } from '../hooks/useLearningData';

export const CoursesPage: React.FC = () => {
  const { data: user } = useCurrentUser();
  const switchMutation = useSwitchCourseMutation();
  const navigate = useNavigate();

  const handleSelectCourse = async (courseId: string) => {
    if (!user) {
      navigate('/register');
      return;
    }
    await switchMutation.mutateAsync(courseId);
    navigate('/learn');
  };

  const content = (
    <div className="space-y-6">
      <div>
        <Badge tone="green" className="mb-2">
          Course Directory
        </Badge>
        <h1 className="font-display text-3xl font-black text-slate-900">
          Choose your language adventure
        </h1>
        <p className="mt-2 text-slate-600">
          Switch languages anytime — your XP, streaks, and progress stay safely saved per course.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {COURSES.map((course) => {
          const isActive = user?.activeCourseId === course.id;
          return (
            <Card
              key={course.id}
              elevated
              className={`flex flex-col justify-between transition-all ${
                isActive ? 'border-[#58CC02] bg-[#E8F9D9]/25' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="text-4xl">{course.flagEmoji}</span>
                  {isActive ? (
                    <Badge tone="green">
                      <Check className="h-3.5 w-3.5" /> Active
                    </Badge>
                  ) : (
                    <Badge tone="slate">{course.difficultyLabel}</Badge>
                  )}
                </div>

                <h2 className="mt-4 font-display text-xl font-extrabold text-slate-900">
                  {course.title}
                </h2>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {course.description}
                </p>

                <div className="mt-4 flex items-center gap-2 text-xs font-bold text-slate-500">
                  <Layers className="h-4 w-4 text-slate-400" />
                  <span>
                    {course.totalUnits} Units · {course.totalLessons} Lessons
                  </span>
                </div>
              </div>

              <div className="mt-6">
                <Button
                  fullWidth
                  variant={isActive ? 'secondary' : 'primary'}
                  loading={switchMutation.isPending && switchMutation.variables === course.id}
                  onClick={() => handleSelectCourse(course.id)}
                >
                  {user ? (isActive ? 'Continue Course' : 'Switch to Course') : 'Start Free'}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );

  if (user) {
    return <AppShell>{content}</AppShell>;
  }

  return (
    <div className="min-h-screen bg-[#F7F9FB]">
      <PublicHeader />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">{content}</main>
    </div>
  );
};
