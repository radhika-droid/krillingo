import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LearningPath } from '../../src/components/dashboard/LearningPath';
import { ExerciseRenderer } from '../../src/components/lesson/ExerciseRenderer';
import { getCourseLessons, getCourseUnits, getLessonExercises } from '../../src/data/curriculum';
import { LandingPage } from '../../src/pages/LandingPage';

function renderWithProviders(ui: React.ReactElement) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <MemoryRouter>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Krillingo UI components', () => {
  it('renders LandingPage CTAs and available courses', () => {
    renderWithProviders(<LandingPage />);
    expect(screen.getByText(/actually speak/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Get Started Free/i })).toHaveAttribute(
      'href',
      '/register'
    );
    expect(screen.getByText('Spanish')).toBeInTheDocument();
  });

  it('renders LearningPath with completed, unlocked, and locked nodes', () => {
    const units = getCourseUnits('es-en').slice(0, 1);
    const lessons = getCourseLessons('es-en').filter((l) => l.unitId === 'es-u1');
    renderWithProviders(
      <LearningPath
        units={units}
        lessons={lessons}
        progress={[
          {
            id: 'p1',
            userId: 'u1',
            lessonId: 'es-u1-l1',
            courseId: 'es-en',
            completed: true,
            bestAccuracy: 100,
            attemptsCount: 1,
            lastCompletedAt: null,
          },
        ]}
        activeLessonId="es-u1-l2"
      />
    );

    expect(screen.getByRole('button', { name: /Hello & Goodbye — Completed/i })).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Polite Expressions — Ready to start/i })
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Introductions — Locked/i })).toBeInTheDocument();
  });

  it('selects an option in ExerciseRenderer', () => {
    const ex = getLessonExercises('es-u1-l1')[0];
    const onSelect = vi.fn();
    render(
      <ExerciseRenderer
        exercise={ex}
        checkStatus="idle"
        selectedOption=""
        typedText=""
        wordBankTokens={[]}
        onSelectOption={onSelect}
        onTypeText={vi.fn()}
        onWordBankChange={vi.fn()}
        onMatchedPairsChange={vi.fn()}
        onSpeak={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Hola/i }));
    expect(onSelect).toHaveBeenCalledWith('Hola');
  });
});
