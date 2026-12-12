import React from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, Flame, Gem, Settings, Trophy, Zap } from 'lucide-react';
import { RightStatsRail } from '../components/dashboard/RightStatsRail';
import { AppShell } from '../components/layout/AppShell';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useDashboardSnapshot } from '../hooks/useLearningData';

export const ProfilePage: React.FC = () => {
  const { data: snapshot, isLoading } = useDashboardSnapshot(true);

  if (isLoading || !snapshot) {
    return (
      <AppShell>
        <div className="h-64 rounded-3xl bg-slate-100 animate-pulse" />
      </AppShell>
    );
  }

  const { user, stats, streak, activeCourse, achievements } = snapshot;
  const unlockedBadges = achievements.filter((a) => a.unlocked);

  return (
    <AppShell rightRail={<RightStatsRail snapshot={snapshot} />}>
      <div className="space-y-6">
        {/* Profile Identity Card */}
        <Card elevated className="rounded-3xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div
                className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl font-display text-3xl font-black text-white shadow-[0_4px_0_rgba(0,0,0,0.18)]"
                style={{ backgroundColor: user.avatarColor }}
              >
                {user.displayName.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="font-display text-2xl font-black text-slate-900">
                  {user.displayName}
                </h1>
                <p className="text-sm font-bold text-slate-500">
                  @{user.username} · Learning {activeCourse.flagEmoji} {activeCourse.languageName}
                </p>
                <p className="mt-1.5 text-sm text-slate-600">{user.bio}</p>
              </div>
            </div>

            <Link to="/settings" className="shrink-0">
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4" />
                Edit Profile
              </Button>
            </Link>
          </div>
        </Card>

        {/* Core Statistics */}
        <div>
          <h2 className="font-display text-lg font-extrabold text-slate-900 mb-3">
            Learning Statistics
          </h2>
          <div className="grid grid-cols-2 gap-3.5">
            <Card className="flex items-center gap-3.5">
              <Flame className="h-8 w-8 text-[#FF9600] fill-current shrink-0" />
              <div>
                <p className="font-display text-xl font-black text-slate-900">
                  {streak.currentStreak} {streak.currentStreak === 1 ? 'day' : 'days'}
                </p>
                <p className="text-xs font-bold text-slate-500">
                  Current Streak (Best: {streak.longestStreak})
                </p>
              </div>
            </Card>

            <Card className="flex items-center gap-3.5">
              <Zap className="h-8 w-8 text-[#FFC800] fill-current shrink-0" />
              <div>
                <p className="font-display text-xl font-black text-slate-900">
                  {stats.totalXp} XP
                </p>
                <p className="text-xs font-bold text-slate-500">
                  {stats.weeklyXp} XP this week
                </p>
              </div>
            </Card>

            <Card className="flex items-center gap-3.5">
              <Trophy className="h-8 w-8 text-[#CE82FF] shrink-0" />
              <div>
                <p className="font-display text-xl font-black text-slate-900">
                  {stats.leagueTier}
                </p>
                <p className="text-xs font-bold text-slate-500">Current League</p>
              </div>
            </Card>

            <Card className="flex items-center gap-3.5">
              <CheckCircle2 className="h-8 w-8 text-[#58CC02] shrink-0" />
              <div>
                <p className="font-display text-xl font-black text-slate-900">
                  {stats.lessonsCompleted}
                </p>
                <p className="text-xs font-bold text-slate-500">
                  Lessons ({stats.perfectLessons} perfect)
                </p>
              </div>
            </Card>
          </div>
        </div>

        {/* Unlocked Achievements */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Earned Badges ({unlockedBadges.length})
            </h2>
            <Link to="/achievements" className="text-xs font-extrabold uppercase text-[#1CB0F6] hover:underline">
              View All
            </Link>
          </div>

          {unlockedBadges.length === 0 ? (
            <p className="text-sm text-slate-500">
              Complete your first lesson to unlock your inaugural Krillingo badge!
            </p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {unlockedBadges.map((badge) => (
                <Badge key={badge.id} tone="gold" className="py-1.5 px-3.5">
                  <Award className="h-4 w-4" />
                  {badge.title}
                </Badge>
              ))}
            </div>
          )}
        </Card>

        <Card className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Gem className="h-6 w-6 text-[#1CB0F6] fill-current" />
            <div>
              <p className="font-display text-base font-extrabold text-slate-900">
                {stats.gems} Gems & {streak.streakFreezes} Streak Freeze(s)
              </p>
              <p className="text-xs font-semibold text-slate-500">
                Timezone: {user.timezone}
              </p>
            </div>
          </div>
          <Link to="/shop">
            <Button variant="outline" size="sm">
              Visit Shop
            </Button>
          </Link>
        </Card>
      </div>
    </AppShell>
  );
};
