import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Heart, Lock, X, XCircle } from 'lucide-react';
import { ExerciseRenderer } from '../components/lesson/ExerciseRenderer';
import { KrikoMascot } from '../components/mascot/KrikoMascot';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { ProgressBar } from '../components/ui/ProgressBar';
import {
  useCompleteLessonMutation,
  useCurrentUser,
  useLessonSession,
  useRefillHeartsMutation,
} from '../hooks/useLearningData';
import { useSpeech } from '../hooks/useSpeech';
import { repository } from '../services';
import { useLessonStore } from '../stores/lessonStore';
import { validateExerciseAnswer } from '../utils/answerValidation';

export const LessonPage: React.FC = () => {
  const { lessonId = '' } = useParams();
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const { data: session, isLoading, error } = useLessonSession(lessonId);
  const completeMutation = useCompleteLessonMutation();
  const refillMutation = useRefillHeartsMutation();
  const [refillError, setRefillError] = useState('');

  const {
    currentIndex,
    selectedOption,
    typedText,
    wordBankTokens,
    matchedPairsCount,
    checkStatus,
    correctCount,
    heartsLocal,
    exitModalOpen,
    outOfHeartsModalOpen,
    attemptId,
    initSession,
    setSelectedOption,
    setTypedText,
    setWordBankTokens,
    setMatchedPairsCount,
    setCheckResult,
    nextQuestion,
    setExitModalOpen,
    setOutOfHeartsModalOpen,
    restoreHeartsLocal,
  } = useLessonStore();

  const { speak, playChime } = useSpeech(
    user?.ttsEnabled ?? true,
    user?.soundEffectsEnabled ?? true
  );

  const initializedRef = useRef<string | null>(null);

  useEffect(() => {
    if (session && initializedRef.current !== session.lesson.id) {
      initializedRef.current = session.lesson.id;
      initSession(session.stats.hearts);
    }
  }, [session, initSession]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="text-center space-y-3">
          <KrikoMascot mood="thinking" size={88} className="mx-auto animate-krill-float" />
          <p className="font-display text-lg font-extrabold text-slate-600">
            Loading your lesson...
          </p>
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F9FB] px-4">
        <Card className="max-w-md w-full text-center space-y-4">
          <h1 className="font-display text-xl font-extrabold">Lesson not found</h1>
          <Link to="/learn" className="block">
            <Button fullWidth>Back to Learning Path</Button>
          </Link>
        </Card>
      </div>
    );
  }

  if (session.isLocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F9FB] px-4">
        <Card elevated className="max-w-md w-full text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-black text-slate-900">
            Lesson Locked
          </h1>
          <p className="text-sm text-slate-600">
            Complete the previous lesson in {session.course.languageName} to unlock{' '}
            <strong>{session.lesson.title}</strong>.
          </p>
          <Link to="/learn" className="block">
            <Button fullWidth>Return to Learning Path</Button>
          </Link>
        </Card>
      </div>
    );
  }

  const exercises = session.exercises;
  const currentExercise = exercises[currentIndex];
  const isPracticeMode = session.alreadyCompleted;

  const requiredPairs =
    currentExercise?.type === 'matching_pairs'
      ? new Set(currentExercise.options.map((o) => o.matchPairKey).filter(Boolean)).size
      : 0;

  const canCheck = Boolean(
    currentExercise &&
      (currentExercise.type === 'matching_pairs'
        ? matchedPairsCount >= requiredPairs
        : currentExercise.type === 'word_bank'
          ? wordBankTokens.length > 0
          : currentExercise.type === 'translation'
            ? typedText.trim().length > 0
            : selectedOption.length > 0)
  );

  const handleCheck = async () => {
    if (!currentExercise || checkStatus !== 'idle') return;
    if (!isPracticeMode && heartsLocal <= 0) {
      setOutOfHeartsModalOpen(true);
      return;
    }

    const isCorrect = validateExerciseAnswer(currentExercise, {
      selectedOption,
      typedText,
      wordBankTokens,
      matchedPairsCount,
    });

    setCheckResult(isCorrect, isPracticeMode);
    playChime(isCorrect ? 'correct' : 'wrong');

    if (!isCorrect && !isPracticeMode) {
      await repository.deductHeart().catch(() => undefined);
    }
  };

  const handleContinue = async () => {
    if (currentIndex + 1 < exercises.length) {
      nextQuestion();
      return;
    }

    // Complete lesson atomically and route to idempotent result page
    playChime('complete');
    const result = await completeMutation.mutateAsync({
      lessonId: session.lesson.id,
      attemptId,
      correctCount,
      totalCount: exercises.length,
    });
    navigate(`/lesson/${session.lesson.id}/result?attemptId=${result.attemptId}`, {
      replace: true,
    });
  };

  const handleSkip = async () => {
    if (!currentExercise || checkStatus !== 'idle') return;
    setCheckResult(false, isPracticeMode);
    playChime('wrong');
    if (!isPracticeMode) {
      await repository.deductHeart().catch(() => undefined);
    }
  };

  const handleRefillHearts = async () => {
    setRefillError('');
    try {
      const updated = await refillMutation.mutateAsync();
      restoreHeartsLocal(updated.hearts);
    } catch (err) {
      setRefillError(err instanceof Error ? err.message : 'Unable to refill hearts.');
    }
  };

  const mascotMood =
    checkStatus === 'correct' ? 'cheering' : checkStatus === 'incorrect' ? 'sad' : 'thinking';

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Top Lesson Header */}
      <header className="mx-auto flex w-full max-w-4xl items-center gap-4 px-4 py-6">
        <button
          type="button"
          onClick={() => setExitModalOpen(true)}
          aria-label="Exit lesson"
          className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
        >
          <X className="h-6 w-6" />
        </button>

        <ProgressBar
          value={currentIndex + (checkStatus !== 'idle' ? 1 : 0)}
          max={exercises.length}
          label={`Question ${currentIndex + 1} of ${exercises.length}`}
        />

        {isPracticeMode ? (
          <span className="shrink-0 rounded-full bg-[#E6F7FF] px-3 py-1 text-xs font-black uppercase text-[#1188C4]">
            Practice
          </span>
        ) : (
          <div
            className="flex shrink-0 items-center gap-1.5 font-display text-base font-black text-[#FF4B4B]"
            aria-label={`${heartsLocal} hearts remaining`}
          >
            <Heart className="h-5 w-5 fill-current" />
            <span>{heartsLocal}</span>
          </div>
        )}
      </header>

      {/* Main Challenge Stage */}
      <main className="mx-auto flex-1 w-full max-w-2xl px-4 pt-2 pb-40">
        {currentExercise && (
          <div className="space-y-6 animate-krill-pop" key={currentExercise.id}>
            <div className="flex items-center gap-4">
              <KrikoMascot mood={mascotMood} size={68} className="shrink-0" />
              <div>
                <p className="text-xs font-black uppercase tracking-wider text-slate-400">
                  {session.lesson.title} · Question {currentIndex + 1} of {exercises.length}
                </p>
                <h1 className="font-display text-xl sm:text-2xl font-black text-slate-900 mt-0.5">
                  {currentExercise.prompt}
                </h1>
              </div>
            </div>

            <ExerciseRenderer
              exercise={currentExercise}
              checkStatus={checkStatus}
              selectedOption={selectedOption}
              typedText={typedText}
              wordBankTokens={wordBankTokens}
              onSelectOption={setSelectedOption}
              onTypeText={setTypedText}
              onWordBankChange={setWordBankTokens}
              onMatchedPairsChange={setMatchedPairsCount}
              onSpeak={speak}
            />
          </div>
        )}
      </main>

      {/* Sticky Bottom Action & Feedback Footer */}
      <footer
        aria-live="polite"
        className={[
          'fixed inset-x-0 bottom-0 z-20 border-t-2',
          checkStatus === 'correct'
            ? 'border-[#B8EC8E] bg-[#D7FFB8]'
            : checkStatus === 'incorrect'
              ? 'border-[#FFB8B8] bg-[#FFDFE0]'
              : 'border-[#E5E7EB] bg-white',
        ].join(' ')}
      >
        <div className="mx-auto flex max-w-4xl flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 px-4 py-4 sm:py-5">
          {checkStatus === 'idle' ? (
            <>
              <Button key="skip-btn" variant="outline" size="md" onClick={handleSkip}>
                Skip
              </Button>
              <Button
                key="check-btn"
                size="lg"
                disabled={!canCheck}
                onClick={handleCheck}
                className="sm:min-w-[180px]"
              >
                Check
              </Button>
            </>
          ) : checkStatus === 'correct' ? (
            <>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="h-8 w-8 shrink-0 text-[#46A302] mt-0.5" />
                <div>
                  <p className="font-display text-lg font-black text-[#2E7D00]">Nice job!</p>
                  <p className="text-sm font-semibold text-[#2E7D00]/90">
                    {currentExercise?.explanation}
                  </p>
                </div>
              </div>
              <Button
                key="continue-correct-btn"
                size="lg"
                loading={completeMutation.isPending}
                onClick={handleContinue}
                className="sm:min-w-[180px]"
              >
                {currentIndex + 1 < exercises.length ? 'Continue' : 'Finish Lesson'}
              </Button>
            </>
          ) : (
            <>
              <div className="flex items-start gap-3">
                <XCircle className="h-8 w-8 shrink-0 text-[#D32F2F] mt-0.5" />
                <div>
                  <p className="font-display text-lg font-black text-[#B91C1C]">
                    Correct solution:{' '}
                    <span className="underline decoration-2">
                      {currentExercise?.correctAnswer}
                    </span>
                  </p>
                  <p className="text-sm font-semibold text-[#B91C1C]/90">
                    {currentExercise?.explanation}
                  </p>
                </div>
              </div>
              <Button
                key="continue-wrong-btn"
                variant="danger"
                size="lg"
                loading={completeMutation.isPending}
                onClick={handleContinue}
                className="sm:min-w-[180px]"
              >
                {currentIndex + 1 < exercises.length ? 'Got it' : 'See Results'}
              </Button>
            </>
          )}
        </div>
      </footer>

      {/* Exit Confirmation Modal */}
      <Modal
        open={exitModalOpen}
        onClose={() => setExitModalOpen(false)}
        title="Wait, don’t go!"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <KrikoMascot mood="sad" size={68} className="shrink-0" />
            <p className="text-sm font-medium text-slate-600">
              You’re making great progress. If you quit now, you’ll lose your progress for this
              lesson.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              fullWidth
              autoFocus
              onClick={() => setExitModalOpen(false)}
            >
              Keep Learning
            </Button>
            <Button
              fullWidth
              variant="danger"
              onClick={() => {
                setExitModalOpen(false);
                navigate('/learn');
              }}
            >
              End Session
            </Button>
          </div>
        </div>
      </Modal>

      {/* Out of Hearts Modal */}
      <Modal
        open={outOfHeartsModalOpen}
        onClose={() => navigate('/learn')}
        title="You’re out of hearts!"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <KrikoMascot mood="sad" size={72} className="shrink-0" />
            <p className="text-sm font-medium text-slate-600">
              Refill 5 hearts for <strong>25 Gems</strong> to keep going, or replay completed
              lessons in Practice Mode for free!
            </p>
          </div>
          {refillError && (
            <p className="text-xs font-bold text-rose-600 bg-rose-50 rounded-xl p-2.5">
              {refillError}
            </p>
          )}
          <div className="flex flex-col gap-2.5 pt-2">
            <Button
              fullWidth
              variant="secondary"
              loading={refillMutation.isPending}
              onClick={handleRefillHearts}
            >
              Refill Hearts (25 Gems)
            </Button>
            <Button fullWidth variant="outline" onClick={() => navigate('/learn')}>
              Back to Learning Path
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
