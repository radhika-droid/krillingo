import { describe, expect, it } from 'vitest';
import { getLessonExercises } from '../../src/data/curriculum';
import { normalizeAnswerText, validateExerciseAnswer } from '../../src/utils/answerValidation';

describe('answerValidation', () => {
  it('normalizes punctuation, smart quotes, casing, and extra whitespace', () => {
    expect(normalizeAnswerText('  ¡Buenos   días! ')).toBe('buenos días');
    expect(normalizeAnswerText('It’s  delicious.')).toBe("it's delicious");
  });

  it('validates all exercise types in Spanish Unit 1 Lesson 1', () => {
    const exercises = getLessonExercises('es-u1-l1');
    expect(exercises).toHaveLength(5);

    // 1. multiple_choice
    expect(validateExerciseAnswer(exercises[0], { selectedOption: 'Hola' })).toBe(true);
    expect(validateExerciseAnswer(exercises[0], { selectedOption: 'Adiós' })).toBe(false);

    // 2. word_bank
    expect(validateExerciseAnswer(exercises[1], { wordBankTokens: ['Good', 'morning'] })).toBe(true);
    expect(validateExerciseAnswer(exercises[1], { wordBankTokens: ['morning', 'Good'] })).toBe(false);

    // 3. listening
    expect(validateExerciseAnswer(exercises[2], { selectedOption: 'Buenas noches' })).toBe(true);

    // 4. matching_pairs
    expect(validateExerciseAnswer(exercises[3], { matchedPairsCount: 4 })).toBe(true);
    expect(validateExerciseAnswer(exercises[3], { matchedPairsCount: 3 })).toBe(false);

    // 5. translation (accepts variants)
    expect(validateExerciseAnswer(exercises[4], { typedText: 'bye see you tomorrow!' })).toBe(true);
    expect(validateExerciseAnswer(exercises[4], { typedText: 'wrong answer' })).toBe(false);
  });
});
