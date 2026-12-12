import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const SCREENSHOT_DIR = path.resolve('docs/screenshots');

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
});

test('full Krillingo journey: landing, registration, onboarding, lesson, idempotency, persistence & screenshots', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  // 1. Landing Page
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /actually speak/i })).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'landing.png') });

  // 2. Login Page screenshot
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: /Welcome back/i })).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'login.png') });

  // 3. Register new learner
  await page.goto('/register');
  await page.getByLabel('Full Name').fill('Arjun Mehta');
  await page.getByLabel('Email').fill(`arjun_${Date.now()}@krillingo.app`);
  await page.getByLabel('Password').fill('password123');
  await page.getByRole('button', { name: /Continue to Onboarding/i }).click();

  // 4. Onboarding 3-step wizard
  await expect(page).toHaveURL(/\/onboarding/);
  await page.getByRole('button', { name: /Spanish/i }).click();
  await page.getByRole('button', { name: /^Continue$/i }).click();
  await page.getByRole('button', { name: /Travel & culture/i }).click();
  await page.getByRole('button', { name: /^Continue$/i }).click();
  await page.getByRole('button', { name: /Regular/i }).click();
  await page.getByRole('button', { name: /Start Learning Path/i }).click();

  // 5. Learning Dashboard
  await expect(page).toHaveURL(/\/learn/);
  await expect(page.getByRole('heading', { name: /Spanish Foundations/i })).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'dashboard.png') });

  // Verify Lesson 2 is locked before Lesson 1 is completed
  await page.getByRole('button', { name: /Polite Expressions — Locked/i }).click();
  await expect(page.getByRole('button', { name: /Complete previous lesson/i })).toBeVisible();

  // Check Unit Guidebook route
  await page.goto('/learn/unit/es-u1');
  await expect(page.getByRole('heading', { name: /Greetings & First Words/i })).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'unit-detail.png') });

  // 6. Start Lesson 1
  await page.goto('/lesson/es-u1-l1');
  await expect(page.getByText(/How do you say "Hello" in Spanish\?/i)).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'lesson.png') });

  // Q1: Multiple choice (Correct)
  await page.getByRole('button', { name: /1\s*Hola/i }).click();
  await page.getByRole('button', { name: /^Check$/i }).click();
  await expect(page.getByText('Nice job!')).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'correct-answer.png') });
  await page.getByRole('button', { name: /^Continue$/i }).click();

  // Q2: Word bank (Correct)
  await expect(page.getByText(/Buenos días/i)).toBeVisible();
  await page.getByRole('button', { name: 'Good', exact: true }).click();
  await page.getByRole('button', { name: 'morning', exact: true }).click();
  await page.getByRole('button', { name: /^Check$/i }).click();
  await expect(page.getByText('Nice job!')).toBeVisible();
  await page.getByRole('button', { name: /^Continue$/i }).click();

  // Q3: Listening (Intentionally pick wrong answer to verify error feedback & heart deduction)
  await expect(page.getByText(/Listen carefully and choose what you hear/i)).toBeVisible();
  await page.getByRole('button', { name: /Buenos días/i }).click();
  await page.getByRole('button', { name: /^Check$/i }).click();
  await expect(page.getByText(/Correct solution:/i)).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'incorrect-answer.png') });
  await page.getByRole('button', { name: /Got it/i }).click();

  // Q4: Matching Pairs
  await expect(page.getByText(/Tap the matching Spanish and English pairs/i)).toBeVisible();
  const pairs: [string, string][] = [
    ['Hola', 'Hello'],
    ['Adiós', 'Goodbye'],
    ['Buenas tardes', 'Good afternoon'],
    ['Hasta luego', 'See you later'],
  ];
  for (const [es, en] of pairs) {
    await page.getByRole('button', { name: es, exact: true }).click();
    await page.getByRole('button', { name: en, exact: true }).click();
  }
  await page.getByRole('button', { name: /^Check$/i }).click();
  await expect(page.getByText('Nice job!')).toBeVisible();
  await page.getByRole('button', { name: /^Continue$/i }).click();

  // Q5: Typed Translation
  await expect(page.getByText(/Adiós, hasta mañana/i)).toBeVisible();
  await page.getByLabel('Your translation').fill('Goodbye, see you tomorrow');
  await page.getByRole('button', { name: /^Check$/i }).click();
  await expect(page.getByText('Nice job!')).toBeVisible();
  await page.getByRole('button', { name: /Finish Lesson/i }).click();

  // 7. Result Page & Idempotency on Refresh
  await expect(page).toHaveURL(/\/lesson\/es-u1-l1\/result\?attemptId=/);
  await expect(page.getByRole('heading', { name: /Lesson Complete!/i })).toBeVisible();
  await expect(page.getByText('+15')).toBeVisible();
  await expect(page.getByText('80%')).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'results.png') });

  // Refresh result page: ensure no duplicate rewards
  await page.reload();
  await expect(page.getByText(/already recorded/i)).toBeVisible();

  // 8. Return to /learn, reload browser, verify persistence & Lesson 2 unlocked
  await page.getByRole('link', { name: /Continue Path/i }).click();
  await expect(page).toHaveURL(/\/learn/);
  await page.reload();
  await expect(page.getByText(/1 of 12 lessons completed · 15 Total XP/i)).toBeVisible();
  await expect(page.getByRole('button', { name: /Polite Expressions — Ready to start/i })).toBeVisible();

  // 9. Secondary pages & screenshots
  await page.goto('/leaderboard');
  await expect(page.getByRole('heading', { name: /Bronze League Standings/i })).toBeVisible();
  await expect(page.getByText('Arjun Mehta')).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'leaderboard.png') });

  await page.goto('/quests');
  await expect(page.getByRole('heading', { name: /Daily & Weekly Quests/i })).toBeVisible();

  await page.goto('/achievements');
  await expect(page.getByRole('heading', { name: /Achievements/i })).toBeVisible();

  await page.goto('/shop');
  await expect(page.getByRole('heading', { name: /Power-Ups & Rewards/i })).toBeVisible();

  await page.goto('/profile');
  await expect(page.getByRole('heading', { name: 'Arjun Mehta' })).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'profile.png') });

  await page.goto('/settings');
  await expect(page.getByRole('heading', { name: 'Settings' })).toBeVisible();

  // 10. Mobile responsiveness check (390x844)
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn');
  await expect(page.getByRole('navigation', { name: /Mobile navigation/i })).toBeVisible();
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, 'mobile-dashboard.png') });

  expect(errors).toEqual([]);
});
