import React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Flame,
  Gem,
  Heart,
  LogOut,
  Settings,
  ShoppingBag,
  Target,
  Trophy,
  User as UserIcon,
} from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useDashboardSnapshot } from '../../hooks/useLearningData';
import { isDemoMode, repository } from '../../services';
import { Badge } from '../ui/Badge';
import { KrillingoLogo } from '../ui/KrillingoLogo';

interface AppShellProps {
  children: React.ReactNode;
  rightRail?: React.ReactNode;
}

const NAV_ITEMS = [
  { to: '/learn', label: 'Learn', icon: BookOpen, color: 'text-[#58CC02]' },
  { to: '/quests', label: 'Quests', icon: Target, color: 'text-[#FF9600]' },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy, color: 'text-[#FFC800]' },
  { to: '/achievements', label: 'Badges', icon: Award, color: 'text-[#CE82FF]' },
  { to: '/shop', label: 'Shop', icon: ShoppingBag, color: 'text-[#1CB0F6]' },
  { to: '/profile', label: 'Profile', icon: UserIcon, color: 'text-rose-500' },
  { to: '/settings', label: 'Settings', icon: Settings, color: 'text-slate-500' },
];

export const AppShell: React.FC<AppShellProps> = ({ children, rightRail }) => {
  const { data: snapshot } = useDashboardSnapshot(true);
  const qc = useQueryClient();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await repository.signOut();
    qc.clear();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-white text-slate-800">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-64 lg:flex-col lg:border-r-2 lg:border-[#E5E7EB] lg:bg-white lg:px-4 lg:py-6">
        <div className="mb-6 px-2 flex items-center justify-between">
          <KrillingoLogo to="/learn" size="sm" />
        </div>

        {isDemoMode && (
          <div className="mb-4 px-2">
            <Badge tone="blue" className="w-full justify-center">
              Demo Persistence Active
            </Badge>
          </div>
        )}

        <nav aria-label="Main application" className="flex-1 space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  [
                    'flex items-center gap-3.5 rounded-2xl px-4 py-3 font-display text-sm font-extrabold uppercase tracking-wide transition-colors',
                    isActive
                      ? 'bg-[#E6F7FF] text-[#1188C4] border-2 border-[#84D8FF]'
                      : 'text-slate-600 border-2 border-transparent hover:bg-slate-100',
                  ].join(' ')
                }
              >
                <Icon className={`h-5 w-5 ${item.color}`} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-4 border-t-2 border-[#E5E7EB] pt-4 space-y-2">
          <Link
            to="/courses"
            className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100"
          >
            <span>Switch Course</span>
            <span>{snapshot?.activeCourse.flagEmoji ?? '🌍'}</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-bold text-slate-500 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile & Tablet Top Stats Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b-2 border-[#E5E7EB] bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <KrillingoLogo to="/learn" size="sm" />
        {snapshot && (
          <div className="flex items-center gap-3 text-sm font-extrabold">
            <Link
              to="/courses"
              aria-label={`Active course: ${snapshot.activeCourse.languageName}`}
              className="rounded-lg border border-slate-200 px-2 py-1 text-base"
            >
              {snapshot.activeCourse.flagEmoji}
            </Link>
            <span className="flex items-center gap-1 text-[#FF9600]" title="Daily Streak">
              <Flame className="h-4 w-4 fill-current" />
              {snapshot.streak.currentStreak}
            </span>
            <span className="flex items-center gap-1 text-[#1CB0F6]" title="Gems">
              <Gem className="h-4 w-4 fill-current" />
              {snapshot.stats.gems}
            </span>
            <span className="flex items-center gap-1 text-[#FF4B4B]" title="Hearts">
              <Heart className="h-4 w-4 fill-current" />
              {snapshot.stats.hearts}
            </span>
          </div>
        )}
      </header>

      {/* Main Content + Optional Right Rail */}
      <div className="lg:pl-64">
        <div className="mx-auto flex max-w-6xl justify-center gap-8 px-4 pt-6 pb-24 sm:px-6 lg:pb-12">
          <main className="w-full max-w-[680px] min-w-0">{children}</main>
          {rightRail && (
            <aside className="hidden xl:block w-[336px] shrink-0 space-y-5">{rightRail}</aside>
          )}
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t-2 border-[#E5E7EB] bg-white py-2 lg:hidden"
      >
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                [
                  'flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[11px] font-extrabold',
                  isActive ? 'text-[#1188C4] bg-[#E6F7FF]' : 'text-slate-500',
                ].join(' ')
              }
            >
              <Icon className={`h-5 w-5 ${item.color}`} aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            [
              'flex flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[11px] font-extrabold',
              isActive ? 'text-[#1188C4] bg-[#E6F7FF]' : 'text-slate-500',
            ].join(' ')
          }
        >
          <UserIcon className="h-5 w-5 text-rose-500" aria-hidden="true" />
          <span>Profile</span>
        </NavLink>
      </nav>
    </div>
  );
};
