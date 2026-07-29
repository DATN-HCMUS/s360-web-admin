/**
 * Unit tests for src/features/hr/jobs/utils/screeningQuestions.ts
 *
 * Tests the pure-function helpers that power the HR job screening-question
 * editor on the Web Admin portal.
 *
 * Run with:
 *   yarn test:coverage --reporter=verbose
 */
import { describe, it, expect, vi } from 'vitest';
import {
  MAX_QUESTIONS,
  createEmptyQuestion,
  normalizeQuestionType,
  normalizeQuestion,
  validateQuestions,
  toUpsertPayload,
} from '../screeningQuestions';
import type { HrScreeningQuestion } from '../../model/types';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const makeTextQuestion = (overrides: Partial<HrScreeningQuestion> = {}): HrScreeningQuestion => ({
  content: 'Why do you want this role?',
  type: 'text',
  isRequired: true,
  displayOrder: 1,
  options: [],
  ...overrides,
});

const makeChoiceQuestion = (
  overrides: Partial<HrScreeningQuestion> = {},
): HrScreeningQuestion => ({
  content: 'Which framework do you prefer?',
  type: 'single_choice',
  isRequired: true,
  displayOrder: 1,
  options: [
    { content: 'React', displayOrder: 1 },
    { content: 'Vue', displayOrder: 2 },
  ],
  ...overrides,
});

// ---------------------------------------------------------------------------
// MAX_QUESTIONS constant
// ---------------------------------------------------------------------------

describe('MAX_QUESTIONS', () => {
  it('is a positive integer', () => {
    expect(typeof MAX_QUESTIONS).toBe('number');
    expect(MAX_QUESTIONS).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// createEmptyQuestion
// ---------------------------------------------------------------------------

describe('createEmptyQuestion', () => {
  it('returns a question with empty content', () => {
    const q = createEmptyQuestion(1);
    expect(q.content).toBe('');
  });

  it('sets type to text by default', () => {
    const q = createEmptyQuestion(1);
    expect(q.type).toBe('text');
  });

  it('sets isRequired to true by default', () => {
    const q = createEmptyQuestion(1);
    expect(q.isRequired).toBe(true);
  });

  it('sets displayOrder to the provided value', () => {
    const q = createEmptyQuestion(5);
    expect(q.displayOrder).toBe(5);
  });

  it('returns empty options array', () => {
    const q = createEmptyQuestion(1);
    expect(q.options).toEqual([]);
  });
});

// ---------------------------------------------------------------------------
// normalizeQuestionType
// ---------------------------------------------------------------------------

describe('normalizeQuestionType', () => {
  it('maps multi_choice → multiple_choice', () => {
    expect(normalizeQuestionType('multi_choice')).toBe('multiple_choice');
  });

  it('leaves text unchanged', () => {
    expect(normalizeQuestionType('text')).toBe('text');
  });

  it('leaves single_choice unchanged', () => {
    expect(normalizeQuestionType('single_choice')).toBe('single_choice');
  });

  it('leaves multiple_choice unchanged', () => {
    expect(normalizeQuestionType('multiple_choice')).toBe('multiple_choice');
  });
});

// ---------------------------------------------------------------------------
// normalizeQuestion
// ---------------------------------------------------------------------------

describe('normalizeQuestion', () => {
  it('normalizes multi_choice type to multiple_choice', () => {
    const q = makeTextQuestion({ type: 'multi_choice' });
    const result = normalizeQuestion(q, 0);
    expect(result.type).toBe('multiple_choice');
  });

  it('sets displayOrder from index + 1 when not provided', () => {
    const q = makeTextQuestion({ displayOrder: undefined });
    const result = normalizeQuestion(q, 2);
    expect(result.displayOrder).toBe(3);
  });

  it('preserves existing displayOrder when provided', () => {
    const q = makeTextQuestion({ displayOrder: 7 });
    const result = normalizeQuestion(q, 0);
    expect(result.displayOrder).toBe(7);
  });

  it('clears options for text questions', () => {
    const q = makeTextQuestion({ options: [{ content: 'Should be removed', displayOrder: 1 }] });
    const result = normalizeQuestion(q, 0);
    expect(result.options).toEqual([]);
  });

  it('preserves options for choice questions', () => {
    const q = makeChoiceQuestion();
    const result = normalizeQuestion(q, 0);
    expect(result.options).toHaveLength(2);
  });

  it('defaults isRequired to true when not provided', () => {
    const q = makeTextQuestion({ isRequired: undefined });
    const result = normalizeQuestion(q, 0);
    expect(result.isRequired).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// validateQuestions
// ---------------------------------------------------------------------------

describe('validateQuestions', () => {
  it('returns null for a single valid text question', () => {
    expect(validateQuestions([makeTextQuestion()])).toBeNull();
  });

  it('returns null for multiple valid questions', () => {
    const questions = [
      makeTextQuestion({ displayOrder: 1 }),
      makeChoiceQuestion({ displayOrder: 2 }),
    ];
    expect(validateQuestions(questions)).toBeNull();
  });

  it('returns error when content is empty string', () => {
    const q = makeTextQuestion({ content: '' });
    const result = validateQuestions([q]);
    expect(result).toContain('chưa có nội dung');
  });

  it('returns error when content is only whitespace', () => {
    const q = makeTextQuestion({ content: '   ' });
    const result = validateQuestions([q]);
    expect(result).toContain('chưa có nội dung');
  });

  it('returns error when list exceeds MAX_QUESTIONS', () => {
    const questions = Array.from({ length: MAX_QUESTIONS + 1 }, (_, i) =>
      makeTextQuestion({ content: `Question ${i + 1}`, displayOrder: i + 1 }),
    );
    const result = validateQuestions(questions);
    expect(result).toContain('Tối đa');
    expect(result).toContain(String(MAX_QUESTIONS));
  });

  it('returns error for choice question with no options', () => {
    const q = makeChoiceQuestion({ options: [] });
    const result = validateQuestions([q]);
    expect(result).toContain('ít nhất một lựa chọn');
  });

  it('returns error for choice question with an empty option', () => {
    const q = makeChoiceQuestion({
      options: [{ content: 'Valid', displayOrder: 1 }, { content: '', displayOrder: 2 }],
    });
    const result = validateQuestions([q]);
    expect(result).toContain('đang để trống');
  });

  it('returns error for choice question with whitespace-only option', () => {
    const q = makeChoiceQuestion({
      options: [{ content: 'Valid', displayOrder: 1 }, { content: '  ', displayOrder: 2 }],
    });
    const result = validateQuestions([q]);
    expect(result).toContain('đang để trống');
  });

  it('returns error for duplicate option values (case-insensitive)', () => {
    const q = makeChoiceQuestion({
      options: [
        { content: 'React', displayOrder: 1 },
        { content: 'react', displayOrder: 2 },
      ],
    });
    const result = validateQuestions([q]);
    expect(result).toContain('trùng lặp');
  });

  it('returns null for choice question with unique case-insensitive options', () => {
    const q = makeChoiceQuestion({
      options: [
        { content: 'React', displayOrder: 1 },
        { content: 'Vue', displayOrder: 2 },
      ],
    });
    expect(validateQuestions([q])).toBeNull();
  });

  it('returns null for an empty questions list', () => {
    expect(validateQuestions([])).toBeNull();
  });

  it('error message identifies the failing question by its 1-indexed label', () => {
    const questions = [
      makeTextQuestion({ content: 'Valid question', displayOrder: 1 }),
      makeTextQuestion({ content: '', displayOrder: 2 }),
    ];
    const result = validateQuestions(questions);
    expect(result).toContain('Câu hỏi #2');
  });
});

// ---------------------------------------------------------------------------
// toUpsertPayload
// ---------------------------------------------------------------------------

describe('toUpsertPayload', () => {
  it('resets displayOrder sequentially from 1', () => {
    const questions = [
      makeTextQuestion({ displayOrder: 5, content: 'Q1' }),
      makeTextQuestion({ displayOrder: 3, content: 'Q2' }),
    ];
    const result = toUpsertPayload(questions);
    expect(result.questions[0].displayOrder).toBe(1);
    expect(result.questions[1].displayOrder).toBe(2);
  });

  it('strips empty options from choice questions', () => {
    const q = makeChoiceQuestion({
      options: [
        { content: 'Valid', displayOrder: 1 },
        { content: '  ', displayOrder: 2 },
      ],
    });
    const result = toUpsertPayload([q]);
    expect(result.questions[0].options).toHaveLength(1);
    expect(result.questions[0].options[0].content).toBe('Valid');
  });

  it('trims option content before saving', () => {
    const q = makeChoiceQuestion({
      options: [{ content: '  React  ', displayOrder: 1 }],
    });
    const result = toUpsertPayload([q]);
    expect(result.questions[0].options[0].content).toBe('React');
  });

  it('trims question content before saving', () => {
    const q = makeTextQuestion({ content: '  Why this role?  ' });
    const result = toUpsertPayload([q]);
    expect(result.questions[0].content).toBe('Why this role?');
  });

  it('normalizes multi_choice to multiple_choice in payload', () => {
    const q = makeTextQuestion({ type: 'multi_choice', content: 'Multi choice Q' });
    const result = toUpsertPayload([q]);
    expect(result.questions[0].type).toBe('multiple_choice');
  });

  it('clears options for text questions in payload', () => {
    const q = makeTextQuestion({
      options: [{ content: 'Should not appear', displayOrder: 1 }],
    });
    const result = toUpsertPayload([q]);
    expect(result.questions[0].options).toHaveLength(0);
  });

  it('resets option displayOrder sequentially', () => {
    const q = makeChoiceQuestion({
      options: [
        { content: 'A', displayOrder: 10 },
        { content: 'B', displayOrder: 5 },
      ],
    });
    const result = toUpsertPayload([q]);
    expect(result.questions[0].options[0].displayOrder).toBe(1);
    expect(result.questions[0].options[1].displayOrder).toBe(2);
  });

  it('returns empty questions array for empty input', () => {
    const result = toUpsertPayload([]);
    expect(result.questions).toHaveLength(0);
  });
});
