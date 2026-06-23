export const FALLBACK_QUESTIONS = [
  'Câu hỏi nào HR nên hỏi khi phỏng vấn?',
  'Điểm rủi ro lớn nhất nếu hire ứng viên này?',
  'Ứng viên có phù hợp với role senior level không?'
];

export function extractSuggestedQuestions(explanation: string): { body: string; questions: string[] } {
  if (!explanation) return { body: '', questions: [] };
  const headerRegex = /\*\*\s*(Đề xuất câu hỏi|Câu hỏi đề xuất|Câu hỏi gợi ý)[:\s]*\*\*/i;
  const match = explanation.match(headerRegex);

  if (!match || match.index === undefined) {
    return { body: explanation, questions: [] };
  }

  const body = explanation.slice(0, match.index).trimEnd();
  const tail = explanation.slice(match.index + match[0].length).trim();
  const questions = tail
    .split(/\n+/)
    .map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, '').trim())
    .filter((q) => q.length > 0 && q.length < 200);

  return { body, questions };
}
