import React, { useEffect, useMemo, useState } from 'react';
import { Eye, HelpCircle, Turtle, Volume2 } from 'lucide-react';
import type { Exercise, ExerciseOption } from '../../types/domain';
import type { CheckStatus } from '../../stores/lessonStore';

interface ExerciseRendererProps {
  exercise: Exercise;
  checkStatus: CheckStatus;
  selectedOption: string;
  typedText: string;
  wordBankTokens: string[];
  onSelectOption: (val: string) => void;
  onTypeText: (val: string) => void;
  onWordBankChange: (tokens: string[]) => void;
  onMatchedPairsChange: (count: number) => void;
  onSpeak: (text: string, lang?: string, rate?: number) => void;
}

export const ExerciseRenderer: React.FC<ExerciseRendererProps> = ({
  exercise,
  checkStatus,
  selectedOption,
  typedText,
  wordBankTokens,
  onSelectOption,
  onTypeText,
  onWordBankChange,
  onMatchedPairsChange,
  onSpeak,
}) => {
  const locked = checkStatus !== 'idle';
  const [showHint, setShowHint] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  // Word-bank selected option IDs in order
  const [pickedChipIds, setPickedChipIds] = useState<string[]>([]);

  // Matching-pairs local state
  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedKeys, setMatchedKeys] = useState<string[]>([]);
  const [wrongPairIds, setWrongPairIds] = useState<string[]>([]);

  // Reset local widget state when exercise changes
  useEffect(() => {
    setShowHint(false);
    setShowTranscript(false);
    setPickedChipIds([]);
    setSelectedLeftId(null);
    setMatchedKeys([]);
    setWrongPairIds([]);
  }, [exercise.id]);

  // Auto-play listening audio once when a listening challenge loads
  useEffect(() => {
    if (exercise.type === 'listening' && exercise.sourceText) {
      onSpeak(exercise.sourceText, exercise.targetLang ?? 'es-ES', 0.95);
    }
  }, [exercise.id, exercise.type, exercise.sourceText, exercise.targetLang, onSpeak]);

  // Deterministic shuffle for word bank & matching pairs per exercise id
  const shuffledOptions = useMemo(() => {
    const arr = [...exercise.options];
    if (exercise.type === 'word_bank' || exercise.type === 'matching_pairs') {
      arr.sort((a, b) => a.text.localeCompare(b.text));
    }
    return arr;
  }, [exercise]);

  // Keyboard shortcuts 1-4 for choice exercises
  useEffect(() => {
    if (
      locked ||
      (exercise.type !== 'multiple_choice' &&
        exercise.type !== 'fill_blank' &&
        exercise.type !== 'listening')
    ) {
      return;
    }
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const num = Number(e.key);
      if (num >= 1 && num <= exercise.options.length) {
        onSelectOption(exercise.options[num - 1].text);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [exercise, locked, onSelectOption]);

  const handleToggleChip = (opt: ExerciseOption) => {
    if (locked) return;
    let nextIds: string[];
    if (pickedChipIds.includes(opt.id)) {
      nextIds = pickedChipIds.filter((id) => id !== opt.id);
    } else {
      nextIds = [...pickedChipIds, opt.id];
    }
    setPickedChipIds(nextIds);
    const tokens = nextIds
      .map((id) => exercise.options.find((o) => o.id === id)?.text ?? '')
      .filter(Boolean);
    onWordBankChange(tokens);
  };

  // Matching pairs split into left (even indices in original options) and right (odd indices)
  const leftCards = useMemo(
    () => exercise.options.filter((_, idx) => idx % 2 === 0),
    [exercise.options]
  );
  const rightCards = useMemo(
    () => [...exercise.options.filter((_, idx) => idx % 2 === 1)].sort((a, b) => a.text.localeCompare(b.text)),
    [exercise.options]
  );

  const handleRightMatchTap = (rightOpt: ExerciseOption) => {
    if (locked || !selectedLeftId) return;
    const leftOpt = leftCards.find((l) => l.id === selectedLeftId);
    if (!leftOpt) return;

    if (leftOpt.matchPairKey && leftOpt.matchPairKey === rightOpt.matchPairKey) {
      const nextMatched = [...matchedKeys, leftOpt.matchPairKey];
      setMatchedKeys(nextMatched);
      setSelectedLeftId(null);
      onMatchedPairsChange(nextMatched.length);
    } else {
      setWrongPairIds([leftOpt.id, rightOpt.id]);
      setSelectedLeftId(null);
      setTimeout(() => setWrongPairIds([]), 450);
    }
  };

  return (
    <div className="space-y-6">
      {/* Source Prompt / Audio Banner */}
      {exercise.sourceText && exercise.type !== 'fill_blank' && exercise.type !== 'listening' && (
        <div className="flex items-center gap-3 rounded-2xl border-2 border-[#E5E7EB] bg-slate-50 px-4 py-3.5">
          <button
            type="button"
            onClick={() => onSpeak(exercise.sourceText!, exercise.targetLang ?? 'es-ES', 0.95)}
            aria-label="Listen to phrase"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1CB0F6] text-white border-2 border-[#1188C4] shadow-[0_3px_0_#1188C4] active:translate-y-[2px] active:shadow-none cursor-pointer"
          >
            <Volume2 className="h-5 w-5" />
          </button>
          <span
            className="font-display text-lg sm:text-xl font-extrabold text-slate-900"
            lang={exercise.targetLang?.slice(0, 2)}
          >
            {exercise.sourceText}
          </span>
        </div>
      )}

      {/* Hint toggle if available */}
      {exercise.hint && (
        <div>
          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1CB0F6] hover:underline cursor-pointer"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            {showHint ? 'Hide hint' : 'Need a hint?'}
          </button>
          {showHint && (
            <p className="mt-1.5 rounded-xl bg-[#E6F7FF] px-3 py-2 text-xs font-semibold text-[#0B69A3]">
              {exercise.hint}
            </p>
          )}
        </div>
      )}

      {/* 1. MULTIPLE CHOICE */}
      {exercise.type === 'multiple_choice' && (
        <div className="grid gap-3 sm:grid-cols-2">
          {exercise.options.map((opt, idx) => {
            const isSelected = selectedOption === opt.text;
            const showCorrectHighlight = locked && opt.isCorrect;
            const showWrongHighlight = locked && isSelected && !opt.isCorrect;

            return (
              <button
                key={opt.id}
                type="button"
                disabled={locked}
                onClick={() => {
                  onSelectOption(opt.text);
                  if (opt.audioText) {
                    onSpeak(opt.audioText, exercise.targetLang ?? 'es-ES');
                  }
                }}
                className={[
                  'flex items-center gap-3 rounded-2xl border-2 p-4 text-left transition-all cursor-pointer',
                  showCorrectHighlight
                    ? 'border-[#58CC02] bg-[#E8F9D9] text-[#2E7D00]'
                    : showWrongHighlight
                      ? 'border-[#FF4B4B] bg-[#FFE5E5] text-[#B91C1C]'
                      : isSelected
                        ? 'border-[#1CB0F6] bg-[#E6F7FF] text-[#0B69A3] shadow-[0_3px_0_#1CB0F6]'
                        : 'border-[#E5E7EB] bg-white text-slate-800 shadow-[0_3px_0_#E5E7EB] hover:bg-slate-50',
                ].join(' ')}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-current/25 text-xs font-black">
                  {idx + 1}
                </span>
                <span className="font-display text-base font-bold">{opt.text}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* 2. LISTENING */}
      {exercise.type === 'listening' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-center gap-3 rounded-3xl border-2 border-[#E5E7EB] bg-[#F7F9FB] p-6">
            <button
              type="button"
              onClick={() =>
                onSpeak(exercise.sourceText ?? exercise.correctAnswer, exercise.targetLang ?? 'es-ES', 0.95)
              }
              className="flex h-16 w-24 items-center justify-center rounded-2xl bg-[#1CB0F6] text-white border-2 border-[#1188C4] shadow-[0_4px_0_#1188C4] active:translate-y-1 active:shadow-none cursor-pointer"
              aria-label="Play audio"
            >
              <Volume2 className="h-8 w-8" />
            </button>
            <button
              type="button"
              onClick={() =>
                onSpeak(exercise.sourceText ?? exercise.correctAnswer, exercise.targetLang ?? 'es-ES', 0.62)
              }
              className="flex h-16 px-4 items-center gap-2 rounded-2xl bg-white text-[#1CB0F6] border-2 border-[#E5E7EB] shadow-[0_4px_0_#E5E7EB] active:translate-y-1 active:shadow-none font-display text-sm font-extrabold cursor-pointer"
              aria-label="Play slowly"
            >
              <Turtle className="h-5 w-5" />
              Slow
            </button>
            <button
              type="button"
              onClick={() => setShowTranscript((v) => !v)}
              className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-700 inline-flex items-center justify-center gap-1 mt-1 cursor-pointer"
            >
              <Eye className="h-3.5 w-3.5" />
              {showTranscript ? `Audio text: "${exercise.sourceText}"` : "Can't listen? Show transcript"}
            </button>
          </div>

          <div className="grid gap-3">
            {exercise.options.map((opt, idx) => {
              const isSelected = selectedOption === opt.text;
              const showCorrectHighlight = locked && opt.isCorrect;
              const showWrongHighlight = locked && isSelected && !opt.isCorrect;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={locked}
                  onClick={() => onSelectOption(opt.text)}
                  className={[
                    'flex items-center justify-between gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all cursor-pointer',
                    showCorrectHighlight
                      ? 'border-[#58CC02] bg-[#E8F9D9] text-[#2E7D00]'
                      : showWrongHighlight
                        ? 'border-[#FF4B4B] bg-[#FFE5E5] text-[#B91C1C]'
                        : isSelected
                          ? 'border-[#1CB0F6] bg-[#E6F7FF] text-[#0B69A3] shadow-[0_3px_0_#1CB0F6]'
                          : 'border-[#E5E7EB] bg-white text-slate-800 shadow-[0_3px_0_#E5E7EB] hover:bg-slate-50',
                  ].join(' ')}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-current/25 text-xs font-black">
                      {idx + 1}
                    </span>
                    <span className="font-display text-base font-bold">{opt.text}</span>
                  </div>
                  {locked && opt.translation && (
                    <span className="text-xs font-semibold opacity-75">{opt.translation}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. FILL IN THE BLANK */}
      {exercise.type === 'fill_blank' && (
        <div className="space-y-5">
          <div className="rounded-2xl border-2 border-[#E5E7EB] bg-[#F7F9FB] px-5 py-6 text-center font-display text-xl font-extrabold text-slate-900">
            {(exercise.sourceText ?? '').split('______').map((part, i, arr) => (
              <React.Fragment key={i}>
                <span>{part}</span>
                {i < arr.length - 1 && (
                  <span
                    className={`mx-1.5 inline-block min-w-[90px] rounded-xl border-b-4 px-3 py-0.5 ${
                      selectedOption
                        ? 'border-[#1CB0F6] bg-[#E6F7FF] text-[#0B69A3]'
                        : 'border-slate-300 bg-white text-slate-400'
                    }`}
                  >
                    {selectedOption || '______'}
                  </span>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {exercise.options.map((opt, idx) => {
              const isSelected = selectedOption === opt.text;
              const showCorrectHighlight = locked && opt.isCorrect;
              const showWrongHighlight = locked && isSelected && !opt.isCorrect;
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={locked}
                  onClick={() => onSelectOption(opt.text)}
                  className={[
                    'flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition-all cursor-pointer',
                    showCorrectHighlight
                      ? 'border-[#58CC02] bg-[#E8F9D9] text-[#2E7D00]'
                      : showWrongHighlight
                        ? 'border-[#FF4B4B] bg-[#FFE5E5] text-[#B91C1C]'
                        : isSelected
                          ? 'border-[#1CB0F6] bg-[#E6F7FF] text-[#0B69A3] shadow-[0_3px_0_#1CB0F6]'
                          : 'border-[#E5E7EB] bg-white text-slate-800 shadow-[0_3px_0_#E5E7EB] hover:bg-slate-50',
                  ].join(' ')}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current/25 text-xs font-black">
                    {idx + 1}
                  </span>
                  <span className="font-display text-base font-bold">{opt.text}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. WORD BANK */}
      {exercise.type === 'word_bank' && (
        <div className="space-y-6">
          {/* Answer Tray */}
          <div
            aria-label="Constructed sentence"
            className="min-h-[76px] rounded-2xl border-2 border-dashed border-slate-300 bg-[#F7F9FB] p-3 flex flex-wrap items-center gap-2"
          >
            {wordBankTokens.length === 0 ? (
              <span className="text-sm font-semibold text-slate-400 px-2">
                Tap words below in the correct order...
              </span>
            ) : (
              pickedChipIds.map((chipId) => {
                const chip = exercise.options.find((o) => o.id === chipId);
                if (!chip) return null;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    disabled={locked}
                    onClick={() => handleToggleChip(chip)}
                    className="rounded-xl border-2 border-[#E5E7EB] bg-white px-3.5 py-2 font-display text-sm font-extrabold text-slate-800 shadow-[0_2px_0_#E5E7EB] hover:border-[#1CB0F6] cursor-pointer"
                  >
                    {chip.text}
                  </button>
                );
              })
            )}
          </div>

          {/* Available Word Chips */}
          <div className="flex flex-wrap justify-center gap-2.5">
            {shuffledOptions.map((opt) => {
              const used = pickedChipIds.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={locked || used}
                  onClick={() => handleToggleChip(opt)}
                  className={[
                    'rounded-xl border-2 px-4 py-2.5 font-display text-sm font-extrabold transition-all',
                    used
                      ? 'border-slate-200 bg-slate-100 text-transparent shadow-none select-none cursor-default'
                      : 'border-[#E5E7EB] bg-white text-slate-800 shadow-[0_3px_0_#E5E7EB] hover:bg-slate-50 active:translate-y-0.5 active:shadow-none cursor-pointer',
                  ].join(' ')}
                >
                  {opt.text}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. TYPED TRANSLATION */}
      {exercise.type === 'translation' && (
        <div>
          <label htmlFor="translation-input" className="sr-only">
            Your translation
          </label>
          <textarea
            id="translation-input"
            rows={3}
            disabled={locked}
            value={typedText}
            onChange={(e) => onTypeText(e.target.value)}
            placeholder="Type your translation in English or target language..."
            className="w-full rounded-2xl border-2 border-[#E5E7EB] bg-[#F7F9FB] p-4 font-medium text-base text-slate-900 placeholder:text-slate-400 focus:border-[#1CB0F6] focus:bg-white focus:outline-none resize-none"
          />
        </div>
      )}

      {/* 6. MATCHING PAIRS */}
      {exercise.type === 'matching_pairs' && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-3">
            {leftCards.map((opt) => {
              const matched = Boolean(opt.matchPairKey && matchedKeys.includes(opt.matchPairKey));
              const selected = selectedLeftId === opt.id;
              const wrong = wrongPairIds.includes(opt.id);

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={locked || matched}
                  onClick={() => setSelectedLeftId(selected ? null : opt.id)}
                  className={[
                    'w-full rounded-2xl border-2 px-4 py-3.5 font-display text-sm sm:text-base font-extrabold transition-all cursor-pointer',
                    matched
                      ? 'border-[#58CC02]/40 bg-[#E8F9D9]/50 text-[#2E7D00] opacity-60 cursor-default'
                      : wrong
                        ? 'border-[#FF4B4B] bg-[#FFE5E5] text-[#B91C1C] animate-krill-shake'
                        : selected
                          ? 'border-[#1CB0F6] bg-[#E6F7FF] text-[#0B69A3] shadow-[0_3px_0_#1CB0F6]'
                          : 'border-[#E5E7EB] bg-white text-slate-800 shadow-[0_3px_0_#E5E7EB] hover:bg-slate-50',
                  ].join(' ')}
                >
                  {opt.text}
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            {rightCards.map((opt) => {
              const matched = Boolean(opt.matchPairKey && matchedKeys.includes(opt.matchPairKey));
              const wrong = wrongPairIds.includes(opt.id);

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={locked || matched || !selectedLeftId}
                  onClick={() => handleRightMatchTap(opt)}
                  className={[
                    'w-full rounded-2xl border-2 px-4 py-3.5 font-display text-sm sm:text-base font-extrabold transition-all',
                    matched
                      ? 'border-[#58CC02]/40 bg-[#E8F9D9]/50 text-[#2E7D00] opacity-60 cursor-default'
                      : wrong
                        ? 'border-[#FF4B4B] bg-[#FFE5E5] text-[#B91C1C] animate-krill-shake'
                        : selectedLeftId
                          ? 'border-[#E5E7EB] bg-white text-slate-800 shadow-[0_3px_0_#E5E7EB] hover:border-[#1CB0F6] cursor-pointer'
                          : 'border-[#E5E7EB] bg-slate-50 text-slate-600 cursor-default',
                  ].join(' ')}
                >
                  {opt.text}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
