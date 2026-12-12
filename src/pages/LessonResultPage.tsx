import React, { useEffect, useRef } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { Award, Flame, Gem, Sparkles, Target, Zap } from 'lucide-react';
import { KrikoMascot } from '../components/mascot/KrikoMascot';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { LESSONS } from '../data/curriculum';
import { useAttemptResult } from '../hooks/useLearningData';

export const LessonResultPage: React.FC = () => {
  const { lessonId = '' } = useParams();
  const [searchParams] = useSearchParams();
  const attemptId = searchParams.get('attemptId');
  const { data: result, isLoading } = useAttemptResult(attemptId);

  const lesson = LESSONS.find((l) => l.id === lessonId);

  const confettiRef = useRef<string | null>(null);

  useEffect(() => {
    if (result && !result.alreadyClaimed && confettiRef.current !== result.attemptId) {
      confettiRef.current = result.attemptId;
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  }, [result]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <p className="font-display text-lg font-extrabold text-slate-500">
          Tallying your rewards...
        </p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F9FB] px-4">
        <Card className="max-w-md w-full text-center space-y-4">
          <h1 className="font-display text-2xl font-black text-slate-900">
            Session summary unavailable
          </h1>
          <p className="text-sm text-slate-600">
            Start or continue a lesson from your learning path to view fresh results.
          </p>
          <Link to="/learn" className="block">
            <Button fullWidth>Go to Learning Path</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F9FB] flex items-center justify-center px-4 py-10">
      <Card elevated padding="lg" className="w-full max-w-lg rounded-3xl text-center space-y-6">
        <div className="flex flex-col items-center">
          <KrikoMascot mood="crowned" size={112} className="animate-krill-float" />
          <Badge tone="gold" className="mt-3">
            <Sparkles className="h-3.5 w-3.5" />
            Lesson Complete
          </Badge>
          <h1 className="mt-3 font-display text-3xl font-black text-slate-900">
            {result.accuracyPercent === 100 ? 'Flawless Finish!' : 'Lesson Complete!'}
          </h1>
          <p className="mt-1 text-sm font-semibold text-slate-500">
            {lesson?.title ?? 'Completed Session'} · {result.correctCount} of {result.totalCount}{' '}
            correct
          </p>
        </div>

        {/* Stat Tiles */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-2xl border-2 border-[#FFC800] bg-yellow-50 p-3.5">
            <div className="flex items-center justify-center gap-1 text-amber-700 text-xs font-black uppercase">
              <Zap className="h-4 w-4 fill-current" />
              Total XP
            </div>
            <p className="mt-1 font-display text-2xl font-black text-amber-950">
              +{result.xpEarned}
            </p>
            {result.accuracyBonusXp > 0 && (
              <p className="text-[11px] font-bold text-amber-700">
                incl. +{result.accuracyBonusXp} bonus
              </p>
            )}
          </div>

          <div className="rounded-2xl border-2 border-[#58CC02] bg-[#E8F9D9] p-3.5">
            <div className="flex items-center justify-center gap-1 text-[#2E7D00] text-xs font-black uppercase">
              <Target className="h-4 w-4" />
              Accuracy
            </div>
            <p className="mt-1 font-display text-2xl font-black text-[#2E7D00]">
              {result.accuracyPercent}%
            </p>
          </div>

          <div className="rounded-2xl border-2 border-[#1CB0F6] bg-[#E6F7FF] p-3.5">
            <div className="flex items-center justify-center gap-1 text-[#0B69A3] text-xs font-black uppercase">
              <Gem className="h-4 w-4 fill-current" />
              Gems
            </div>
            <p className="mt-1 font-display text-2xl font-black text-[#0B69A3]">
              +{result.gemsEarned}
            </p>
          </div>
        </div>

        {/* Streak Highlight */}
        <div className="flex items-center justify-center gap-3 rounded-2xl border-2 border-amber-200 bg-amber-50 px-4 py-3 text-amber-900">
          <Flame className="h-6 w-6 text-[#FF9600] fill-current" />
          <span className="font-display text-base font-extrabold">
            {result.streakAfter}-day streak
            {result.streakIncremented ? ' — Extended today!' : ' — Active today!'}
          </span>
        </div>

        {/* Newly Unlocked Badges */}
        {result.unlockedAchievements.length > 0 && (
          <div className="rounded-2xl border-2 border-purple-200 bg-purple-50 p-4 text-left space-y-2">
            <p className="flex items-center gap-1.5 font-display text-sm font-black uppercase text-purple-800">
              <Award className="h-4 w-4" />
              New Achievements Unlocked!
            </p>
            {result.unlockedAchievements.map((ach) => (
              <div key={ach.id} className="flex items-center justify-between text-sm font-bold text-purple-900">
                <span>{ach.title}</span>
                <span>+{ach.rewardGems} Gems</span>
              </div>
            ))}
          </div>
        )}

        {result.alreadyClaimed && (
          <p className="text-xs font-semibold text-slate-400">
            Session reward already recorded — refreshing will not duplicate XP.
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link to="/learn" className="flex-1">
            <Button fullWidth size="lg">
              Continue Path
            </Button>
          </Link>
          <Link to="/leaderboard" className="flex-1">
            <Button fullWidth variant="outline" size="lg">
              View Leaderboard
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
};
