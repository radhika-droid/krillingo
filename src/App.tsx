import React from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { KrikoMascot } from './components/mascot/KrikoMascot';
import { Button } from './components/ui/Button';
import { useCurrentUser } from './hooks/useLearningData';
import { AchievementsPage } from './pages/AchievementsPage';
import { CoursesPage } from './pages/CoursesPage';
import { LandingPage } from './pages/LandingPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { LearnDashboardPage } from './pages/LearnDashboardPage';
import { LessonPage } from './pages/LessonPage';
import { LessonResultPage } from './pages/LessonResultPage';
import { LoginPage } from './pages/LoginPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { ProfilePage } from './pages/ProfilePage';
import { QuestsPage } from './pages/QuestsPage';
import { RegisterPage } from './pages/RegisterPage';
import { SettingsPage } from './pages/SettingsPage';
import { ShopPage } from './pages/ShopPage';
import { UnitDetailPage } from './pages/UnitDetailPage';

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F9FB] px-4 text-center">
          <div className="max-w-md rounded-3xl border-2 border-[#E5E7EB] bg-white p-8 space-y-4">
            <KrikoMascot mood="sad" size={88} className="mx-auto" />
            <h1 className="font-display text-2xl font-black text-slate-900">
              Something went sideways
            </h1>
            <p className="text-sm text-slate-600">{this.state.message}</p>
            <Button onClick={() => window.location.assign('/learn')}>Reload Krillingo</Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  allowIncompleteOnboarding?: boolean;
}> = ({ children, allowIncompleteOnboarding = false }) => {
  const { data: user, isLoading } = useCurrentUser();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <KrikoMascot mood="happy" size={80} className="animate-krill-float" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (!allowIncompleteOnboarding && !user.onboardingCompleted) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
};

export function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/courses" element={<CoursesPage />} />

          {/* Onboarding */}
          <Route
            path="/onboarding"
            element={
              <ProtectedRoute allowIncompleteOnboarding>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />

          {/* Main Application Routes */}
          <Route
            path="/learn"
            element={
              <ProtectedRoute>
                <LearnDashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/learn/unit/:unitId"
            element={
              <ProtectedRoute>
                <UnitDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lesson/:lessonId"
            element={
              <ProtectedRoute>
                <LessonPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/lesson/:lessonId/result"
            element={
              <ProtectedRoute>
                <LessonResultPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leaderboard"
            element={
              <ProtectedRoute>
                <LeaderboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quests"
            element={
              <ProtectedRoute>
                <QuestsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/achievements"
            element={
              <ProtectedRoute>
                <AchievementsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/shop"
            element={
              <ProtectedRoute>
                <ShopPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
