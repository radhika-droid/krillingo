import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
import { PublicHeader } from '../components/layout/PublicHeader';
import { KrikoMascot } from '../components/mascot/KrikoMascot';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { QUERY_KEYS } from '../hooks/useLearningData';
import { isDemoMode, repository } from '../services';
import { loginSchema, type LoginFormValues } from '../utils/validationSchemas';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const qc = useQueryClient();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [demoLoading, setDemoLoading] = useState(false);

  const from = (location.state as { from?: string } | null)?.from || '/learn';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setServerError('');
    try {
      const user = await repository.signIn(values);
      await qc.invalidateQueries({ queryKey: QUERY_KEYS.currentUser });
      navigate(user.onboardingCompleted ? from : '/onboarding', { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to sign in.');
    }
  };

  const handleDemoQuickSignIn = async () => {
    setServerError('');
    setDemoLoading(true);
    try {
      await repository.signInDemoQuick();
      await qc.invalidateQueries({ queryKey: QUERY_KEYS.currentUser });
      navigate('/learn', { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to start demo session.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FB] flex flex-col">
      <PublicHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <Card elevated padding="lg" className="w-full max-w-md rounded-3xl">
          <div className="flex flex-col items-center text-center mb-6">
            <KrikoMascot mood="happy" size={76} />
            <h1 className="mt-3 font-display text-2xl font-black text-slate-900">
              Welcome back!
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Pick up right where you left off on your streak.
            </p>
          </div>

          {serverError && (
            <div
              role="alert"
              className="mb-4 rounded-2xl border-2 border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="block text-sm font-bold text-slate-700 mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register('email')}
                className="w-full rounded-2xl border-2 border-[#E5E7EB] bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 focus:border-[#1CB0F6] focus:bg-white focus:outline-none"
              />
              {errors.email && (
                <p className="mt-1 text-xs font-bold text-rose-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-bold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="••••••••"
                  {...register('password')}
                  className="w-full rounded-2xl border-2 border-[#E5E7EB] bg-slate-50 px-4 py-3 pr-11 text-sm font-medium text-slate-900 focus:border-[#1CB0F6] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs font-bold text-rose-600">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
              Sign In
            </Button>
          </form>

          {isDemoMode && (
            <div className="mt-5 border-t-2 border-[#E5E7EB] pt-5">
              <Button
                variant="secondary"
                fullWidth
                size="md"
                loading={demoLoading}
                onClick={handleDemoQuickSignIn}
              >
                <Sparkles className="h-4 w-4" />
                Quick Demo Login (Maya)
              </Button>
              <p className="mt-2 text-center text-xs text-slate-500">
                Local Demo Mode: pre-seeded with 3-day streak & Spanish Unit 1 progress, or create
                your own account below.
              </p>
            </div>
          )}

          <p className="mt-6 text-center text-sm font-semibold text-slate-600">
            New to Krillingo?{' '}
            <Link to="/register" className="font-extrabold text-[#1CB0F6] hover:underline">
              Create an account
            </Link>
          </p>
        </Card>
      </main>
    </div>
  );
};
