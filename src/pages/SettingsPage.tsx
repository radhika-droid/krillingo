import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, LogOut, Settings as SettingsIcon } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useCurrentUser, useUpdateSettingsMutation } from '../hooks/useLearningData';
import { isDemoMode, repository } from '../services';
import { settingsSchema, type SettingsFormValues } from '../utils/validationSchemas';

const TIMEZONES = [
  'UTC',
  'Asia/Kolkata',
  'America/New_York',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Madrid',
  'Asia/Tokyo',
];

export const SettingsPage: React.FC = () => {
  const { data: user, isLoading } = useCurrentUser();
  const updateMutation = useUpdateSettingsMutation();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [savedBanner, setSavedBanner] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SettingsFormValues>({
    resolver: zodResolver(settingsSchema),
  });

  useEffect(() => {
    if (user) {
      reset({
        displayName: user.displayName,
        bio: user.bio,
        dailyGoalXp: user.dailyGoalXp,
        timezone: user.timezone,
        soundEffectsEnabled: user.soundEffectsEnabled,
        ttsEnabled: user.ttsEnabled,
      });
    }
  }, [user, reset]);

  const onSubmit = async (values: SettingsFormValues) => {
    setSavedBanner(false);
    await updateMutation.mutateAsync(values);
    setSavedBanner(true);
  };

  const handleSignOut = async () => {
    await repository.signOut();
    qc.clear();
    navigate('/login');
  };

  if (isLoading || !user) {
    return (
      <AppShell>
        <div className="h-64 rounded-3xl bg-slate-100 animate-pulse" />
      </AppShell>
    );
  }

  const tzOptions = TIMEZONES.includes(user.timezone)
    ? TIMEZONES
    : [user.timezone, ...TIMEZONES];

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <Badge tone="slate" className="mb-2">
              <SettingsIcon className="h-3.5 w-3.5" />
              Preferences
            </Badge>
            <h1 className="font-display text-3xl font-black text-slate-900">Settings</h1>
          </div>
          {isDemoMode && <Badge tone="blue">Demo Persistence Mode</Badge>}
        </div>

        {savedBanner && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-2xl border-2 border-[#B8EC8E] bg-[#E8F9D9] px-4 py-3 text-sm font-bold text-[#2E7D00]"
          >
            <CheckCircle2 className="h-5 w-5" />
            Settings saved successfully!
          </div>
        )}

        <Card elevated padding="lg">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label htmlFor="displayName" className="block text-sm font-bold text-slate-700 mb-1.5">
                Display Name
              </label>
              <input
                id="displayName"
                type="text"
                {...register('displayName')}
                className="w-full rounded-2xl border-2 border-[#E5E7EB] bg-slate-50 px-4 py-3 text-sm font-medium focus:border-[#1CB0F6] focus:bg-white focus:outline-none"
              />
              {errors.displayName && (
                <p className="mt-1 text-xs font-bold text-rose-600">
                  {errors.displayName.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="bio" className="block text-sm font-bold text-slate-700 mb-1.5">
                Bio
              </label>
              <textarea
                id="bio"
                rows={2}
                {...register('bio')}
                className="w-full rounded-2xl border-2 border-[#E5E7EB] bg-slate-50 px-4 py-3 text-sm font-medium focus:border-[#1CB0F6] focus:bg-white focus:outline-none resize-none"
              />
              {errors.bio && (
                <p className="mt-1 text-xs font-bold text-rose-600">{errors.bio.message}</p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="dailyGoalXp" className="block text-sm font-bold text-slate-700 mb-1.5">
                  Daily XP Goal
                </label>
                <select
                  id="dailyGoalXp"
                  {...register('dailyGoalXp', { valueAsNumber: true })}
                  className="w-full rounded-2xl border-2 border-[#E5E7EB] bg-slate-50 px-4 py-3 text-sm font-bold text-slate-800 focus:border-[#1CB0F6] focus:bg-white focus:outline-none"
                >
                  <option value={15}>15 XP · Casual</option>
                  <option value={30}>30 XP · Regular</option>
                  <option value={50}>50 XP · Serious</option>
                  <option value={75}>75 XP · Intense</option>
                </select>
              </div>

              <div>
                <label htmlFor="timezone" className="block text-sm font-bold text-slate-700 mb-1.5">
                  Streak Timezone
                </label>
                <select
                  id="timezone"
                  {...register('timezone')}
                  className="w-full rounded-2xl border-2 border-[#E5E7EB] bg-slate-50 px-4 py-3 text-sm font-bold text-slate-800 focus:border-[#1CB0F6] focus:bg-white focus:outline-none"
                >
                  {tzOptions.map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-3 pt-2 border-t-2 border-[#E5E7EB]">
              <label className="flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <p className="font-display text-sm font-extrabold text-slate-900">
                    Sound Effects
                  </p>
                  <p className="text-xs text-slate-500">
                    Play subtle chimes on correct answers and lesson completion.
                  </p>
                </div>
                <input
                  type="checkbox"
                  {...register('soundEffectsEnabled')}
                  className="h-5 w-5 accent-[#58CC02] rounded cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between gap-4 cursor-pointer">
                <div>
                  <p className="font-display text-sm font-extrabold text-slate-900">
                    Spoken Audio (Text-to-Speech)
                  </p>
                  <p className="text-xs text-slate-500">
                    Pronounce foreign phrases during exercises and unit guidebooks.
                  </p>
                </div>
                <input
                  type="checkbox"
                  {...register('ttsEnabled')}
                  className="h-5 w-5 accent-[#58CC02] rounded cursor-pointer"
                />
              </label>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Button type="submit" loading={isSubmitting || updateMutation.isPending}>
                Save Changes
              </Button>
              <Button type="button" variant="outline" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </AppShell>
  );
};
