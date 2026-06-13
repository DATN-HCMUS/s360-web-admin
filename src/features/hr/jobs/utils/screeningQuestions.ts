import type { HrJobQuestionsUpsertInput, HrScreeningQuestion, HrScreeningQuestionType } from '../model/types';

export const MAX_QUESTIONS = 10;

export const createEmptyQuestion = (displayOrder: number): HrScreeningQuestion => ({
  content: '',
  type: 'text',
  isRequired: true,
  displayOrder,
  options: []
});

export const normalizeQuestionType = (type: HrScreeningQuestionType): HrScreeningQuestionType => {
  if (type === 'multi_choice') return 'multiple_choice';
  return type;
};

export const normalizeQuestion = (question: HrScreeningQuestion, index: number): HrScreeningQuestion => {
  const normalizedType = normalizeQuestionType(question.type);
  const normalizedOptions =
    normalizedType === 'text'
      ? []
      : (question.options ?? []).map((option, optionIndex) => ({
          id: option.id,
          content: option.content ?? '',
          displayOrder: option.displayOrder ?? optionIndex + 1
        }));

  return {
    ...question,
    type: normalizedType,
    isRequired: question.isRequired ?? true,
    displayOrder: question.displayOrder ?? index + 1,
    options: normalizedOptions
  };
};

export const validateQuestions = (questions: HrScreeningQuestion[]): string | null => {
  if (questions.length > MAX_QUESTIONS) {
    return `Tối đa ${MAX_QUESTIONS} câu hỏi sàng lọc cho mỗi job.`;
  }

  for (let index = 0; index < questions.length; index += 1) {
    const question = questions[index];
    const label = `Câu hỏi #${index + 1}`;

    if (!question.content.trim()) return `${label} chưa có nội dung.`;
    if (question.type === 'text') continue;

    const normalizedOptions = question.options.map((option) => option.content.trim());
    if (normalizedOptions.length === 0) return `${label} cần ít nhất một lựa chọn.`;
    if (normalizedOptions.some((content) => content.length === 0)) return `${label} có lựa chọn đang để trống.`;

    const uniqueOptions = new Set(normalizedOptions.map((content) => content.toLowerCase()));
    if (uniqueOptions.size !== normalizedOptions.length) return `${label} có lựa chọn trùng lặp.`;
  }

  return null;
};

export const toUpsertPayload = (questions: HrScreeningQuestion[]): HrJobQuestionsUpsertInput => ({
  questions: questions.map((question, questionIndex) => {
    const normalizedType = normalizeQuestionType(question.type);
    const normalizedOptions =
      normalizedType === 'text'
        ? []
        : question.options
            .map((option, optionIndex) => ({
              id: option.id,
              content: option.content.trim(),
              displayOrder: optionIndex + 1
            }))
            .filter((option) => option.content.length > 0);

    return {
      id: question.id,
      content: question.content.trim(),
      type: normalizedType,
      isRequired: question.isRequired,
      displayOrder: questionIndex + 1,
      options: normalizedOptions
    };
  })
});
