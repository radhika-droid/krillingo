import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { PublicHeader } from '../components/layout/PublicHeader';
import { KrikoMascot } from '../components/mascot/KrikoMascot';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { QUERY_KEYS } from '../hooks/useLearningData';
import { repository } from '../services';
import { registerSchema, type RegisterFormValues } from '../utils/validationSchemas';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setServerError('');
    try {
      await repository.signUp(values);
      await qc.invalidateQueries({ queryKey: QUERY_KEYS.currentUser });
      navigate('/onboarding', { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to create account.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FB] flex flex-col">
      <PublicHeader />
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <Card elevated padding="lg" className="w-full max-w-md rounded-3xl">
          <div className="flex flex-col items-center text-center mb-6">
            <KrikoMascot mood="cheering" size={76} />
            <h1 className="mt-3 font-display text-2xl font-black text-slate-900">
              Create your profile
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Save your XP, daily streak, and unlocked lessons across devices.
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
              <label htmlFor="displayName" className="block text-sm font-bold text-slate-700 mb-1.5">
                Full Name
              </label>
              <input
                id="displayName"
                type="text"
                autoComplete="name"
                placeholder="Maya Rivera"
                {...register('displayName')}
                className="w-full rounded-2xl border-2 border-[#E5E7EB] bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 focus:border-[#1CB0F6] focus:bg-white focus:outline-none"
              />
              {errors.displayName && (
                <p className="mt-1 text-xs font-bold text-rose-600">{errors.displayName.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-bold text-slate-700 mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                placeholder="maya@example.com"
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
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 6 characters"
                {...register('password')}
                className="w-full rounded-2xl border-2 border-[#E5E7EB] bg-slate-50 px-4 py-3 text-sm font-medium text-slate-900 focus:border-[#1CB0F6] focus:bg-white focus:outline-none"
              />
              {errors.password && (
                <p className="mt-1 text-xs font-bold text-rose-600">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" fullWidth size="lg" loading={isSubmitting}>
              Continue to Onboarding
            </Button>
          </form>

          <p className="mt-6 text-center text-sm font-semibold text-slate-600">
            Already have an account?{' '}
            <Link to="/login" className="font-extrabold text-[#1CB0F6] hover:underline">
              Sign In
            </Link>
          </p>
        </Card>
      </main>
    </div>
  );
};
