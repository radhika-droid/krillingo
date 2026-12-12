# Testing Strategy & Quality Assurance — Krillingo

## 1. Testing Pyramid

| Layer | Tooling | Scope |
|---|---|---|
| **Static Checks** | TypeScript (`tsc --noEmit`), ESLint | Strict typing, unused locals, React Hooks rules, zero warnings |
| **Unit Tests** | Vitest | Answer normalization/validation across 6 exercise types, timezone-aware streak math, idempotency & repository transactions |
| **Component Tests** | Vitest + React Testing Library | `Button`, `LandingPage`, `LearningPath` (locked vs unlocked nodes), `ExerciseRenderer` interactions |
| **End-to-End & Visual QA** | Playwright (Chromium) | Full browser flows: Registration → Onboarding → Dashboard → Lesson execution → Result idempotency → Refresh persistence → Leaderboard/Profile + Screenshots |

---

## 2. Covered Scenarios
1. **Registration & Login:** Form validation (Zod), account creation, login error handling, quick demo login, sign out.
2. **Onboarding & Course Selection:** 3-step preference selection persisted to profile; course switching updates `/learn`.
3. **Dashboard & Learning Path:** Sequential unlocking (`Lesson 1` unlocked, `Lesson 2` unlocked after completion, subsequent lessons locked).
4. **Interactive Lesson Engine:** Correct answer green banner + explanation, incorrect answer red banner + solution + heart deduction, all 6 exercise formats (`multiple_choice`, `word_bank`, `translation`, `fill_blank`, `matching_pairs`, `listening`), Exit modal.
5. **Completion & Idempotency:** XP + accuracy bonus + Gems + Streak increment awarded once per `attemptId`; refreshing `/lesson/:lessonId/result` never double-credits XP.
6. **Persistence Across Refresh:** Reloading `/learn`, `/leaderboard`, `/quests`, `/achievements`, and `/profile` preserves all earned progress.
7. **Responsive Viewports:** Verified across Desktop (`1280x800`) and Mobile (`390x844`).

---

## 3. Running Checks
```bash
npm run typecheck
npm run lint
npm test
npm run build
```
