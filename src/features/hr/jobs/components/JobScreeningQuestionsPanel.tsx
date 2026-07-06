import { useEffect, useState } from 'react';
import { Alert, Box, Button, Chip, CircularProgress, Paper, Stack, Typography } from '@mui/material';
import { Add, SaveOutlined } from '@mui/icons-material';
import { parseApiError } from 'shared/api/error';
import { useJobQuestions, useUpsertJobQuestions } from 'features/hr/jobs';
import type { HrScreeningQuestion, HrScreeningQuestionType } from '../model/types';
import { DataErrorState } from 'shared/ui/components/DataStates';
import JobScreeningQuestionItem from './JobScreeningQuestionItem';
import { useTranslation } from 'react-i18next';
import {
  MAX_QUESTIONS,
  createEmptyQuestion,
  normalizeQuestion,
  normalizeQuestionType,
  toUpsertPayload,
  validateQuestions
} from '../utils/screeningQuestions';

interface JobScreeningQuestionsPanelProps {
  jobId: string;
}

type NoticeState = { severity: 'success' | 'error'; message: string } | null;

const JobScreeningQuestionsPanel = ({ jobId }: JobScreeningQuestionsPanelProps) => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useJobQuestions(jobId);
  const upsertQuestionsMutation = useUpsertJobQuestions(jobId);

  const [questions, setQuestions] = useState<HrScreeningQuestion[]>([]);
  const [isDirty, setIsDirty] = useState(false);
  const [notice, setNotice] = useState<NoticeState>(null);

  useEffect(() => {
    if (!data || isDirty) return;
    setQuestions((data.questions ?? []).map((question, index) => normalizeQuestion(question, index)));
  }, [data, isDirty]);

  const canAddQuestion = questions.length < MAX_QUESTIONS;

  const mutateQuestions = (nextQuestions: HrScreeningQuestion[]) => {
    setQuestions(nextQuestions.map((question, index) => ({ ...question, displayOrder: index + 1 })));
    setIsDirty(true);
    setNotice(null);
  };

  const handleAddQuestion = () => {
    if (!canAddQuestion) return;
    mutateQuestions([...questions, createEmptyQuestion(questions.length + 1)]);
  };

  const handleRemoveQuestion = (questionIndex: number) => {
    mutateQuestions(questions.filter((_, index) => index !== questionIndex));
  };

  const handleQuestionContentChange = (questionIndex: number, content: string) => {
    mutateQuestions(questions.map((question, index) => (index === questionIndex ? { ...question, content } : question)));
  };

  const handleQuestionTypeChange = (questionIndex: number, type: HrScreeningQuestionType) => {
    mutateQuestions(
      questions.map((question, index) => {
        if (index !== questionIndex) return question;

        const normalizedType = normalizeQuestionType(type);
        if (normalizedType === 'text') {
          return {
            ...question,
            type: normalizedType,
            options: []
          };
        }

        return {
          ...question,
          type: normalizedType,
          options: question.options.length > 0 ? question.options : [{ content: '', displayOrder: 1 }]
        };
      })
    );
  };

  const handleQuestionRequiredChange = (questionIndex: number, isRequired: boolean) => {
    mutateQuestions(questions.map((question, index) => (index === questionIndex ? { ...question, isRequired } : question)));
  };

  const handleAddOption = (questionIndex: number) => {
    mutateQuestions(
      questions.map((question, index) => {
        if (index !== questionIndex) return question;
        return {
          ...question,
          options: [...question.options, { content: '', displayOrder: question.options.length + 1 }]
        };
      })
    );
  };

  const handleRemoveOption = (questionIndex: number, optionIndex: number) => {
    mutateQuestions(
      questions.map((question, index) => {
        if (index !== questionIndex) return question;
        return {
          ...question,
          options: question.options.filter((_, currentOptionIndex) => currentOptionIndex !== optionIndex)
        };
      })
    );
  };

  const handleOptionContentChange = (questionIndex: number, optionIndex: number, content: string) => {
    mutateQuestions(
      questions.map((question, index) => {
        if (index !== questionIndex) return question;
        return {
          ...question,
          options: question.options.map((option, currentOptionIndex) =>
            currentOptionIndex === optionIndex ? { ...option, content } : option
          )
        };
      })
    );
  };

  const handleSave = () => {
    const validationMessage = validateQuestions(questions);
    if (validationMessage) {
      setNotice({ severity: 'error', message: validationMessage });
      return;
    }

    const payload = toUpsertPayload(questions);

    upsertQuestionsMutation.mutate(payload, {
      onSuccess: (response) => {
        setQuestions((response.questions ?? []).map((question, index) => normalizeQuestion(question, index)));
        setIsDirty(false);
        setNotice({ severity: 'success', message: t('jobDetail.questions.saveSuccess', 'Đã cập nhật bộ câu hỏi sàng lọc.') });
      },
      onError: (error) => {
        const parsed = parseApiError(error, t('jobDetail.questions.saveError', 'Không thể lưu bộ câu hỏi sàng lọc.'));
        setNotice({ severity: 'error', message: parsed.message });
      }
    });
  };

  if (isLoading) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ py: 8 }} spacing={1.5}>
        <CircularProgress size={28} />
        <Typography variant="body2" color="text.secondary">
          {t('jobDetail.questions.loading', 'Đang tải bộ câu hỏi...')}
        </Typography>
      </Stack>
    );
  }

  if (isError) {
    return <DataErrorState message={t('hr.jobDetail.questionsLoadError', 'Không thể tải bộ câu hỏi sàng lọc.')} sx={{ p: 0 }} />;
  }

  return (
    <Stack spacing={2.5}>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={1.5}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
      >
        <Box>
          <Typography variant="h6" fontWeight={700}>
            {t('hr.jobDetail.tabQuestions', 'Câu hỏi sàng lọc')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('jobDetail.questions.limitHint', 'Thiết lập tối đa {{count}} câu hỏi. Câu bắt buộc phải được ứng viên trả lời trước khi nộp hồ sơ.', { count: MAX_QUESTIONS })}
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Chip label={`${questions.length}/${MAX_QUESTIONS}`} color={questions.length >= MAX_QUESTIONS ? 'warning' : 'default'} />
          <Button
            variant="outlined"
            startIcon={<Add />}
            onClick={handleAddQuestion}
            disabled={!canAddQuestion || upsertQuestionsMutation.isPending}
          >
            {t('jobDetail.questions.addBtn', 'Thêm câu hỏi')}
          </Button>
          <Button
            variant="contained"
            startIcon={upsertQuestionsMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <SaveOutlined />}
            onClick={handleSave}
            disabled={upsertQuestionsMutation.isPending || !isDirty}
          >
            {upsertQuestionsMutation.isPending 
              ? t('jobDetail.questions.savingBtn', 'Đang lưu...') 
              : t('jobDetail.questions.saveBtn', 'Lưu bộ câu hỏi')}
          </Button>
        </Stack>
      </Stack>

      {notice && <Alert severity={notice.severity}>{notice.message}</Alert>}

      {questions.length === 0 ? (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 2.5, border: '1px dashed', borderColor: 'divider' }}>
          <Typography variant="body2" color="text.secondary">
            {t('jobDetail.questions.emptyHint', 'Chưa có câu hỏi sàng lọc. Bạn có thể thêm câu hỏi để đánh giá ứng viên tốt hơn.')}
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={2}>
          {questions.map((question, questionIndex) => (
            <JobScreeningQuestionItem
              key={question.id ?? `question-${questionIndex}`}
              question={question}
              questionIndex={questionIndex}
              onQuestionRequiredChange={handleQuestionRequiredChange}
              onRemoveQuestion={handleRemoveQuestion}
              onQuestionContentChange={handleQuestionContentChange}
              onQuestionTypeChange={handleQuestionTypeChange}
              onAddOption={handleAddOption}
              onOptionContentChange={handleOptionContentChange}
              onRemoveOption={handleRemoveOption}
            />
          ))}
        </Stack>
      )}
    </Stack>
  );
};

export default JobScreeningQuestionsPanel;
