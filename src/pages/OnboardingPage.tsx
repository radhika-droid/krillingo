import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Briefcase, Compass, Flame, GraduationCap, HeartHandshake } from 'lucide-react';
import { KrikoMascot } from '../components/mascot/KrikoMascot';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { COURSES } from '../data/curriculum';
import { QUERY_KEYS } from '../hooks/useLearningData';
import { repository } from '../services';

const REASONS = [
  { id: 'Travel & culture', label: 'Travel & culture', icon: Compass },
  { id: 'Career & growth', label: 'Career & professional growth', icon: Briefcase },
  { id: 'School & study', label: 'Academic study', icon: GraduationCap },
  { id: 'Family & friends', label: 'Connect with people', icon: HeartHandshake },
];

const DAILY_GOALS = [
  { xp: 15, title: 'Casual', subtitle: '5 min / day · 15 XP' },
  { xp: 30, title: 'Regular', subtitle: '10 min / day · 30 XP' },
  { xp: 50, title: 'Serious', subtitle: '15 min / day · 50 XP' },
  { xp: 75, title: 'Intense', subtitle: '20 min / day · 75 XP' },
];

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [courseId, setCourseId] = useState('es-en');
  const [learningReason, setLearningReason] = useState('Travel & culture');
  const [dailyGoalXp, setDailyGoalXp] = useState(30);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleFinish = async () => {
    setSubmitting(true);
    setError('');
    try {
      await repository.completeOnboarding({ courseId, learningReason, dailyGoalXp });
      await qc.invalidateQueries({ queryKey: QUERY_KEYS.currentUser });
      await qc.invalidateQueries({ queryKey: QUERY_KEYS.dashboard });
      navigate('/learn', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save onboarding choices.');
    } finally {
      setSubmitting(false);
    }
  };

  const mascotPrompt =
    step === 1
      ? 'Which language would you like to explore first?'
      : step === 2
        ? 'Awesome choice! What brings you to Krillingo?'
        : 'Pick a daily XP target so we can keep your streak glowing!';

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top Progress Header */}
      <header className="mx-auto flex w-full max-w-3xl items-center gap-4 px-4 py-6">
        {step > 1 ? (
          <button
            type="button"
            aria-label="Previous step"
            onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        ) : (
          <div className="w-9" />
        )}
        <ProgressBar value={step} max={3} label="Onboarding progress" />
        <span className="text-xs font-extrabold text-slate-400 shrink-0">{step} / 3</span>
      </header>

      <main className="mx-auto flex-1 w-full max-w-2xl px-4 pb-28 pt-2">
        <div className="flex items-center gap-4 mb-8">
          <KrikoMascot mood="happy" size={74} className="shrink-0" />
          <div className="rounded-2xl border-2 border-[#E5E7EB] bg-slate-50 px-4 py-3 font-display text-lg font-extrabold text-slate-900">
            {mascotPrompt}
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-2xl bg-rose-50 border-2 border-rose-200 p-3 text-sm font-bold text-rose-700">
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="grid gap-3.5 sm:grid-cols-2">
            {COURSES.map((course) => {
              const selected = course.id === courseId;
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => setCourseId(course.id)}
                  className={[
                    'flex items-center gap-4 rounded-2xl border-2 p-4 text-left transition-all cursor-pointer',
                    selected
                      ? 'border-[#1CB0F6] bg-[#E6F7FF] shadow-[0_3px_0_#1CB0F6]'
                      : 'border-[#E5E7EB] bg-white shadow-[0_3px_0_#E5E7EB] hover:bg-slate-50',
                  ].join(' ')}
                >
                  <span className="text-4xl">{course.flagEmoji}</span>
                  <div>
                    <p className="font-display text-lg font-extrabold text-slate-900">
                      {course.languageName}
                    </p>
                    <p className="text-xs font-semibold text-slate-500">
                      {course.totalUnits} Units · {course.totalLessons} Lessons
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            {REASONS.map((reason) => {
              const Icon = reason.icon;
              const selected = learningReason === reason.id;
              return (
                <button
                  key={reason.id}
                  type="button"
                  onClick={() => setLearningReason(reason.id)}
                  className={[
                    'flex w-full items-center gap-4 rounded-2xl border-2 p-4 text-left transition-all cursor-pointer',
                    selected
                      ? 'border-[#1CB0F6] bg-[#E6F7FF] shadow-[0_3px_0_#1CB0F6]'
                      : 'border-[#E5E7EB] bg-white shadow-[0_3px_0_#E5E7EB] hover:bg-slate-50',
                  ].join(' ')}
                >
                  <div className="rounded-xl bg-white p-2.5 border border-slate-200 text-[#1CB0F6]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <span className="font-display text-base font-extrabold text-slate-900">
                    {reason.label}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            {DAILY_GOALS.map((goal) => {
              const selected = dailyGoalXp === goal.xp;
              return (
                <button
                  key={goal.xp}
                  type="button"
                  onClick={() => setDailyGoalXp(goal.xp)}
                  className={[
                    'flex w-full items-center justify-between rounded-2xl border-2 p-4 text-left transition-all cursor-pointer',
                    selected
                      ? 'border-[#58CC02] bg-[#E8F9D9] shadow-[0_3px_0_#58CC02]'
                      : 'border-[#E5E7EB] bg-white shadow-[0_3px_0_#E5E7EB] hover:bg-slate-50',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-3">
                    <Flame className="h-5 w-5 text-[#FF9600]" />
                    <span className="font-display text-base font-extrabold text-slate-900">
                      {goal.title}
                    </span>
                  </div>
                  <span className="text-sm font-bold text-slate-600">{goal.subtitle}</span>
                </button>
              );
            })}
          </div>
        )}
      </main>

      {/* Bottom Bar */}
      <footer className="fixed inset-x-0 bottom-0 border-t-2 border-[#E5E7EB] bg-white py-4">
        <div className="mx-auto flex max-w-2xl justify-end px-4">
          {step < 3 ? (
            <Button size="lg" onClick={() => setStep((s) => (s === 1 ? 2 : 3))}>
              Continue
            </Button>
          ) : (
            <Button size="lg" loading={submitting} onClick={handleFinish}>
              Start Learning Path
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
};
