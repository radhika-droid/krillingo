import React from 'react';
import { Award, BookOpen, Compass, Crown, Flame, Gem, Sparkles, Target, Zap } from 'lucide-react';
import { RightStatsRail } from '../components/dashboard/RightStatsRail';
import { AppShell } from '../components/layout/AppShell';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useDashboardSnapshot } from '../hooks/useLearningData';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Sparkles,
  Zap,
  Award,
  Flame,
  Crown,
  Target,
  BookOpen,
  Compass,
};

export const AchievementsPage: React.FC = () => {
  const { data: snapshot, isLoading } = useDashboardSnapshot(true);

  if (isLoading || !snapshot) {
    return (
      <AppShell>
        <div className="h-64 rounded-3xl bg-slate-100 animate-pulse" />
      </AppShell>
    );
  }

  const unlockedCount = snapshot.achievements.filter((a) => a.unlocked).length;

  return (
    <AppShell rightRail={<RightStatsRail snapshot={snapshot} />}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <Badge tone="purple" className="mb-2">
              Trophy Case
            </Badge>
            <h1 className="font-display text-3xl font-black text-slate-900">Achievements</h1>
            <p className="mt-1 text-slate-600">
              Earn bonus Gems automatically as you hit XP, streak, and accuracy milestones.
            </p>
          </div>
          <Badge tone="gold">
            {unlockedCount} / {snapshot.achievements.length} Unlocked
          </Badge>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {snapshot.achievements.map((ach) => {
            const Icon = ICON_MAP[ach.iconName] ?? Award;
            return (
              <Card
                key={ach.id}
                elevated={ach.unlocked}
                className={ach.unlocked ? 'border-[#FFC800] bg-yellow-50/30' : 'opacity-90'}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 ${
                      ach.unlocked
                        ? 'bg-[#FFC800] border-[#D99B00] text-amber-950'
                        : 'bg-slate-100 border-slate-200 text-slate-400'
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="font-display text-base font-extrabold text-slate-900 truncate">
                        {ach.title}
                      </h2>
                      <span className="inline-flex items-center gap-1 text-xs font-black text-[#1CB0F6] shrink-0">
                        <Gem className="h-3.5 w-3.5 fill-current" />+{ach.rewardGems}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-600">{ach.description}</p>
                    <div className="mt-3 space-y-1">
                      <div className="flex justify-between text-[11px] font-bold text-slate-500">
                        <span>{ach.unlocked ? 'Unlocked' : 'Progress'}</span>
                        <span>
                          {ach.currentProgress} / {ach.targetValue}
                        </span>
                      </div>
                      <ProgressBar
                        value={ach.currentProgress}
                        max={ach.targetValue}
                        color={ach.unlocked ? '#58CC02' : '#CE82FF'}
                        heightClass="h-2.5"
                        label={ach.title}
                      />
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
};
