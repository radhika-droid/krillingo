import React from 'react';
import { Check, Gem, Target } from 'lucide-react';
import { RightStatsRail } from '../components/dashboard/RightStatsRail';
import { AppShell } from '../components/layout/AppShell';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { useClaimQuestMutation, useDashboardSnapshot } from '../hooks/useLearningData';

export const QuestsPage: React.FC = () => {
  const { data: snapshot, isLoading } = useDashboardSnapshot(true);
  const claimMutation = useClaimQuestMutation();

  if (isLoading || !snapshot) {
    return (
      <AppShell>
        <div className="h-64 rounded-3xl bg-slate-100 animate-pulse" />
      </AppShell>
    );
  }

  return (
    <AppShell rightRail={<RightStatsRail snapshot={snapshot} />}>
      <div className="space-y-6">
        <div>
          <Badge tone="orange" className="mb-2">
            <Target className="h-3.5 w-3.5" />
            Quests & Milestones
          </Badge>
          <h1 className="font-display text-3xl font-black text-slate-900">
            Daily & Weekly Quests
          </h1>
          <p className="mt-1 text-slate-600">
            Complete quests as you learn to earn extra Gems for Streak Freezes and Heart Refills.
          </p>
        </div>

        <div className="space-y-4">
          {snapshot.quests.map((quest) => (
            <Card key={quest.id} elevated>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge tone={quest.cadence === 'daily' ? 'orange' : 'purple'}>
                      {quest.cadence === 'daily' ? 'Daily' : 'Weekly'}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-black text-[#1CB0F6]">
                      <Gem className="h-3.5 w-3.5 fill-current" />+{quest.rewardGems} Gems
                    </span>
                  </div>

                  <h2 className="font-display text-lg font-extrabold text-slate-900">
                    {quest.title}
                  </h2>
                  <p className="text-sm text-slate-600">{quest.description}</p>

                  <div className="pt-1 space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-500">
                      <span>Progress</span>
                      <span>
                        {quest.currentValue} / {quest.targetValue}
                      </span>
                    </div>
                    <ProgressBar
                      value={quest.currentValue}
                      max={quest.targetValue}
                      color={quest.completed ? '#58CC02' : '#FF9600'}
                      heightClass="h-3"
                      label={quest.title}
                    />
                  </div>
                </div>

                <div className="shrink-0">
                  {quest.claimed ? (
                    <Button variant="outline" size="sm" disabled>
                      <Check className="h-4 w-4" />
                      Claimed
                    </Button>
                  ) : quest.completed ? (
                    <Button
                      size="sm"
                      variant="gold"
                      loading={claimMutation.isPending && claimMutation.variables === quest.id}
                      onClick={() => claimMutation.mutate(quest.id)}
                    >
                      Claim +{quest.rewardGems} Gems
                    </Button>
                  ) : (
                    <Button size="sm" variant="outline" disabled>
                      In Progress
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
};
