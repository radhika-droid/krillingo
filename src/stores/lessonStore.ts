import { create } from 'zustand';

export type CheckStatus = 'idle' | 'correct' | 'incorrect';

interface LessonUIState {
  currentIndex: number;
  selectedOption: string;
  typedText: string;
  wordBankTokens: string[];
  matchedPairsCount: number;
  checkStatus: CheckStatus;
  correctCount: number;
  heartsLocal: number;
  exitModalOpen: boolean;
  outOfHeartsModalOpen: boolean;
  attemptId: string;

  initSession: (hearts: number) => void;
  setSelectedOption: (opt: string) => void;
  setTypedText: (val: string) => void;
  setWordBankTokens: (tokens: string[]) => void;
  setMatchedPairsCount: (count: number) => void;
  setCheckResult: (isCorrect: boolean, isPracticeMode: boolean) => void;
  nextQuestion: () => void;
  setExitModalOpen: (open: boolean) => void;
  setOutOfHeartsModalOpen: (open: boolean) => void;
  restoreHeartsLocal: (hearts: number) => void;
}

export const useLessonStore = create<LessonUIState>((set) => ({
  currentIndex: 0,
  selectedOption: '',
  typedText: '',
  wordBankTokens: [],
  matchedPairsCount: 0,
  checkStatus: 'idle',
  correctCount: 0,
  heartsLocal: 5,
  exitModalOpen: false,
  outOfHeartsModalOpen: false,
  attemptId: crypto.randomUUID(),

  initSession: (hearts) =>
    set({
      currentIndex: 0,
      selectedOption: '',
      typedText: '',
      wordBankTokens: [],
      matchedPairsCount: 0,
      checkStatus: 'idle',
      correctCount: 0,
      heartsLocal: hearts,
      exitModalOpen: false,
      outOfHeartsModalOpen: false,
      attemptId: crypto.randomUUID(),
    }),

  setSelectedOption: (selectedOption) => set({ selectedOption }),
  setTypedText: (typedText) => set({ typedText }),
  setWordBankTokens: (wordBankTokens) => set({ wordBankTokens }),
  setMatchedPairsCount: (matchedPairsCount) => set({ matchedPairsCount }),

  setCheckResult: (isCorrect, isPracticeMode) =>
    set((state) => {
      const nextHearts = isCorrect || isPracticeMode ? state.heartsLocal : Math.max(0, state.heartsLocal - 1);
      return {
        checkStatus: isCorrect ? 'correct' : 'incorrect',
        correctCount: isCorrect ? state.correctCount + 1 : state.correctCount,
        heartsLocal: nextHearts,
        outOfHeartsModalOpen: !isCorrect && !isPracticeMode && nextHearts === 0,
      };
    }),

  nextQuestion: () =>
    set((state) => ({
      currentIndex: state.currentIndex + 1,
      selectedOption: '',
      typedText: '',
      wordBankTokens: [],
      matchedPairsCount: 0,
      checkStatus: 'idle',
    })),

  setExitModalOpen: (exitModalOpen) => set({ exitModalOpen }),
  setOutOfHeartsModalOpen: (outOfHeartsModalOpen) => set({ outOfHeartsModalOpen }),
  restoreHeartsLocal: (heartsLocal) => set({ heartsLocal, outOfHeartsModalOpen: false }),
}));
