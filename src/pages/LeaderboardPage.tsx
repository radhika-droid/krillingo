import React from 'react';
import { Crown, Flame, Medal, Trophy } from 'lucide-react';
import { RightStatsRail } from '../components/dashboard/RightStatsRail';
import { AppShell } from '../components/layout/AppShell';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { useDashboardSnapshot } from '../hooks/useLearningData';

export const LeaderboardPage: React.FC = () => {
  const { data: snapshot, isLoading } = useDashboardSnapshot(true);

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
        <Card className="rounded-3xl bg-gradient-to-r from-amber-50 via-yellow-50 to-white border-[#FFC800]">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFC800] text-amber-950 shadow-[0_3px_0_#D99B00]">
              <Trophy className="h-7 w-7" />
            </div>
            <div>
              <Badge tone="gold" className="mb-1">
                Weekly League
              </Badge>
              <h1 className="font-display text-2xl font-black text-slate-900">
                {snapshot.stats.leagueTier} League Standings
              </h1>
              <p className="text-sm font-medium text-slate-600">
                Top 3 learners advance to the next league tier each week. Keep earning XP!
              </p>
            </div>
          </div>
        </Card>

        <Card padding="none" className="overflow-hidden rounded-3xl">
          <div className="divide-y-2 divide-[#E5E7EB]">
            {snapshot.leaderboard.map((entry) => {
              const isPromo = entry.rank <= 3;
              return (
                <div
                  key={entry.userId}
                  className={`flex items-center justify-between gap-4 px-5 py-4 ${
                    entry.isCurrentUser ? 'bg-[#E6F7FF]' : 'bg-white'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-7 text-center font-display text-base font-black">
                      {entry.rank === 1 ? (
                        <Crown className="h-5 w-5 text-[#FFC800] mx-auto fill-current" />
                      ) : entry.rank <= 3 ? (
                        <Medal className="h-5 w-5 text-[#58CC02] mx-auto" />
                      ) : (
                        <span className="text-slate-400">{entry.rank}</span>
                      )}
                    </div>

                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-base font-black text-white"
                      style={{ backgroundColor: entry.avatarColor }}
                    >
                      {entry.displayName.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-display text-base font-extrabold text-slate-900">
                          {entry.displayName}
                        </p>
                        {entry.isCurrentUser && <Badge tone="blue">You</Badge>}
                        {isPromo && (
                          <span className="hidden sm:inline text-[11px] font-black uppercase text-[#46A302]">
                            Promotion Zone
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-slate-500">
                        @{entry.username} ·{' '}
                        <span className="inline-flex items-center gap-0.5 text-[#FF9600]">
                          <Flame className="h-3 w-3 fill-current" /> {entry.currentStreak}d
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-display text-base font-black text-slate-900">
                      {entry.weeklyXp} XP
                    </p>
                    <p className="text-[11px] font-bold text-slate-400">
                      {entry.totalXp} lifetime
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </AppShell>
  );
};
