import React, { useState } from 'react';
import { Gem, Heart, ShieldCheck, ShoppingBag } from 'lucide-react';
import { RightStatsRail } from '../components/dashboard/RightStatsRail';
import { AppShell } from '../components/layout/AppShell';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import {
  useBuyStreakFreezeMutation,
  useDashboardSnapshot,
  useRefillHeartsMutation,
} from '../hooks/useLearningData';

export const ShopPage: React.FC = () => {
  const { data: snapshot, isLoading } = useDashboardSnapshot(true);
  const refillMutation = useRefillHeartsMutation();
  const freezeMutation = useBuyStreakFreezeMutation();
  const [notice, setNotice] = useState<{ tone: 'green' | 'red'; text: string } | null>(null);

  if (isLoading || !snapshot) {
    return (
      <AppShell>
        <div className="h-64 rounded-3xl bg-slate-100 animate-pulse" />
      </AppShell>
    );
  }

  const handleRefill = async () => {
    setNotice(null);
    try {
      await refillMutation.mutateAsync();
      setNotice({ tone: 'green', text: 'Hearts refilled to 5/5!' });
    } catch (err) {
      setNotice({ tone: 'red', text: err instanceof Error ? err.message : 'Purchase failed.' });
    }
  };

  const handleBuyFreeze = async () => {
    setNotice(null);
    try {
      await freezeMutation.mutateAsync();
      setNotice({ tone: 'green', text: 'Streak Freeze equipped! Your streak is protected.' });
    } catch (err) {
      setNotice({ tone: 'red', text: err instanceof Error ? err.message : 'Purchase failed.' });
    }
  };

  return (
    <AppShell rightRail={<RightStatsRail snapshot={snapshot} />}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <Badge tone="blue" className="mb-2">
              <ShoppingBag className="h-3.5 w-3.5" />
              Krill Shop
            </Badge>
            <h1 className="font-display text-3xl font-black text-slate-900">Power-Ups & Rewards</h1>
            <p className="mt-1 text-slate-600">
              Spend Gems earned from lessons and quests to protect your streak or restore hearts.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-2xl border-2 border-[#84D8FF] bg-[#E6F7FF] px-4 py-2.5 font-display text-lg font-black text-[#0B69A3] shrink-0">
            <Gem className="h-5 w-5 fill-current" />
            <span>{snapshot.stats.gems} Gems</span>
          </div>
        </div>

        {notice && (
          <div
            role="status"
            className={`rounded-2xl border-2 px-4 py-3 text-sm font-bold ${
              notice.tone === 'green'
                ? 'border-[#B8EC8E] bg-[#E8F9D9] text-[#2E7D00]'
                : 'border-rose-200 bg-rose-50 text-rose-700'
            }`}
          >
            {notice.text}
          </div>
        )}

        <div className="space-y-4">
          <Card elevated className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-rose-50 border-2 border-rose-200 text-[#FF4B4B]">
                <Heart className="h-7 w-7 fill-current" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  Heart Refill
                </h2>
                <p className="text-sm text-slate-600">
                  Restore all {snapshot.stats.maxHearts} hearts immediately. Currently:{' '}
                  <strong>
                    {snapshot.stats.hearts} / {snapshot.stats.maxHearts}
                  </strong>
                </p>
              </div>
            </div>

            <Button
              variant="secondary"
              size="md"
              loading={refillMutation.isPending}
              disabled={
                snapshot.stats.hearts >= snapshot.stats.maxHearts || snapshot.stats.gems < 25
              }
              onClick={handleRefill}
              className="shrink-0"
            >
              {snapshot.stats.hearts >= snapshot.stats.maxHearts ? 'Full Hearts' : '25 Gems'}
            </Button>
          </Card>

          <Card elevated className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#E6F7FF] border-2 border-[#84D8FF] text-[#1CB0F6]">
                <ShieldCheck className="h-7 w-7" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold text-slate-900">
                  Streak Freeze
                </h2>
                <p className="text-sm text-slate-600">
                  Protects your daily streak automatically if you miss one day. Equipped:{' '}
                  <strong>{snapshot.streak.streakFreezes} / 2</strong>
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              size="md"
              loading={freezeMutation.isPending}
              disabled={snapshot.streak.streakFreezes >= 2 || snapshot.stats.gems < 40}
              onClick={handleBuyFreeze}
              className="shrink-0"
            >
              {snapshot.streak.streakFreezes >= 2 ? 'Max Equipped' : '40 Gems'}
            </Button>
          </Card>
        </div>
      </div>
    </AppShell>
  );
};
