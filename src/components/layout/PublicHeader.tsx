import React from 'react';
import { Link } from 'react-router-dom';
import { useCurrentUser } from '../../hooks/useLearningData';
import { isDemoMode } from '../../services';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { KrillingoLogo } from '../ui/KrillingoLogo';

export const PublicHeader: React.FC = () => {
  const { data: user } = useCurrentUser();

  return (
    <header className="sticky top-0 z-30 border-b-2 border-[#E5E7EB] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <KrillingoLogo to="/" />
          {isDemoMode && (
            <Badge tone="blue" className="hidden sm:inline-flex">
              Demo Mode
            </Badge>
          )}
        </div>

        <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/courses"
            className="hidden sm:inline-flex rounded-xl px-3 py-2 text-sm font-bold text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            Courses
          </Link>
          {user ? (
            <Link to="/learn">
              <Button size="sm">Continue Learning</Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button variant="outline" size="sm">
                  Log In
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Get Started</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
};
