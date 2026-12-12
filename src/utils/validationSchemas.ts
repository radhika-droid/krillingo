import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, 'Display name must be at least 2 characters')
    .max(40, 'Display name is too long'),
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const onboardingSchema = z.object({
  courseId: z.string().min(1, 'Please select a language course'),
  learningReason: z.string().min(1, 'Please select a motivation'),
  dailyGoalXp: z.number().min(10).max(200),
});

export const settingsSchema = z.object({
  displayName: z.string().trim().min(2, 'Name must be at least 2 characters').max(40),
  bio: z.string().max(160, 'Bio cannot exceed 160 characters'),
  dailyGoalXp: z.number().min(10).max(200),
  timezone: z.string().min(1),
  soundEffectsEnabled: z.boolean(),
  ttsEnabled: z.boolean(),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type OnboardingFormValues = z.infer<typeof onboardingSchema>;
export type SettingsFormValues = z.infer<typeof settingsSchema>;
