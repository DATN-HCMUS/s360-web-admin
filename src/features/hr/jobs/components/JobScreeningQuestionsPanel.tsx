import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  Typography
} from '@mui/material';
import { Add, DeleteOutline, SaveOutlined } from '@mui/icons-material';
import { parseApiError } from 'shared/api/error';
import { useJobQuestions, useUpsertJobQuestions } from 'features/hr/jobs';
import type { HrJobQuestionsUpsertInput, HrScreeningQuestion, HrScreeningQuestionType } from '../model/types';

interface JobScreeningQuestionsPanelProps {
  jobId: string;
}

type NoticeState = {
  severity: 'success' | 'error';
  message: string;
} | null;

const MAX_QUESTIONS = 10;

const QUESTION_TYPE_OPTIONS: Array<{ value: HrScreeningQuestionType; label: string }> = [
  { value: 'text', label: 'Văn bản tự do' },
  { value: 'single_choice', label: 'Một lựa chọn' },
  { value: 'multiple_choice', label: 'Nhiều lựa chọn' }
];

const createEmptyQuestion = (displayOrder: number): HrScreeningQuestion => ({
  content: '',
  type: 'text',
  isRequired: true,
  displayOrder,
  options: []
});

const normalizeQuestionType = (type: HrScreeningQuestionType): HrScreeningQuestionType => {
  if (type === 'multi_choice') return 'multiple_choice';
  return type;
};

const normalizeQuestion = (question: HrScreeningQuestion, index: number): HrScreeningQuestion => {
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

const validateQuestions = (questions: HrScreeningQuestion[]): string | null => {
  if (questions.length > MAX_QUESTIONS) {
    return `Tối đa ${MAX_QUESTIONS} câu hỏi sàng lọc cho mỗi job.`;
  }

  for (let index = 0; index < questions.length; index += 1) {
    const question = questions[index];
    const label = `Câu hỏi #${index + 1}`;

    if (!question.content.trim()) {
      return `${label} chưa có nội dung.`;
    }

    if (question.type === 'text') {
      continue;
    }

    const normalizedOptions = question.options.map((option) => option.content.trim());
    if (normalizedOptions.length === 0) {
      return `${label} cần ít nhất một lựa chọn.`;
    }

    if (normalizedOptions.some((content) => content.length === 0)) {
      return `${label} có lựa chọn đang để trống.`;
    }

    const uniqueOptions = new Set(normalizedOptions.map((content) => content.toLowerCase()));
    if (uniqueOptions.size !== normalizedOptions.length) {
      return `${label} có lựa chọn trùng lặp.`;
    }
  }

  return null;
};

const toUpsertPayload = (questions: HrScreeningQuestion[]): HrJobQuestionsUpsertInput => ({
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

const JobScreeningQuestionsPanel = ({ jobId }: JobScreeningQuestionsPanelProps) => {
  const { data, isLoading, isError } = useJobQuestions(jobId);
  const upsertQuestionsMutation = useUpsertJobQuestions(jobId);

  const [questions, setQuestions] = useState<HrScreeningQuestion[]>([]);
  const [isDirty, setIsDirty] = useState(false);
  const [notice, setNotice] = useState<NoticeState>(null);

  useEffect(() => {
    if (!data || isDirty) return;
    setQuestions((data.questions ?? []).map((question, index) => normalizeQuestion(question, index)));
  }, [data, isDirty]);

  const canAddQuestion = useMemo(() => questions.length < MAX_QUESTIONS, [questions.length]);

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
        setNotice({ severity: 'success', message: 'Đã cập nhật bộ câu hỏi sàng lọc.' });
      },
      onError: (error) => {
        const parsed = parseApiError(error, 'Không thể lưu bộ câu hỏi sàng lọc.');
        setNotice({ severity: 'error', message: parsed.message });
      }
    });
  };

  if (isLoading) {
    return (
      <Stack alignItems="center" justifyContent="center" sx={{ py: 8 }} spacing={1.5}>
        <CircularProgress size={28} />
        <Typography variant="body2" color="text.secondary">
          Đang tải bộ câu hỏi...
        </Typography>
      </Stack>
    );
  }

  if (isError) {
    return <Alert severity="error">Không thể tải bộ câu hỏi sàng lọc của job này.</Alert>;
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
            Câu hỏi sàng lọc
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Thiết lập tối đa {MAX_QUESTIONS} câu hỏi. Câu bắt buộc phải được ứng viên trả lời trước khi nộp hồ sơ.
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
            Thêm câu hỏi
          </Button>
          <Button
            variant="contained"
            startIcon={upsertQuestionsMutation.isPending ? <CircularProgress size={16} color="inherit" /> : <SaveOutlined />}
            onClick={handleSave}
            disabled={upsertQuestionsMutation.isPending || !isDirty}
          >
            {upsertQuestionsMutation.isPending ? 'Đang lưu...' : 'Lưu bộ câu hỏi'}
          </Button>
        </Stack>
      </Stack>

      {notice && <Alert severity={notice.severity}>{notice.message}</Alert>}

      {questions.length === 0 ? (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 2.5, border: '1px dashed', borderColor: 'divider' }}>
          <Typography variant="body2" color="text.secondary">
            Chưa có câu hỏi sàng lọc. Bạn có thể thêm câu hỏi để đánh giá ứng viên tốt hơn.
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={2}>
          {questions.map((question, questionIndex) => {
            const usesOptions = question.type !== 'text';

            return (
              <Paper
                key={question.id ?? `question-${questionIndex}`}
                elevation={0}
                sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}
              >
                <Stack spacing={2}>
                  <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    spacing={1.5}
                    alignItems={{ xs: 'flex-start', md: 'center' }}
                    justifyContent="space-between"
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip size="small" color="primary" label={`Câu ${questionIndex + 1}`} />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={question.isRequired}
                            onChange={(event) => handleQuestionRequiredChange(questionIndex, event.target.checked)}
                          />
                        }
                        label="Bắt buộc"
                        sx={{ ml: 0.25 }}
                      />
                    </Stack>

                    <IconButton color="error" onClick={() => handleRemoveQuestion(questionIndex)}>
                      <DeleteOutline />
                    </IconButton>
                  </Stack>

                  <TextField
                    label="Nội dung câu hỏi"
                    value={question.content}
                    onChange={(event) => handleQuestionContentChange(questionIndex, event.target.value)}
                    fullWidth
                  />

                  <FormControl size="small" sx={{ width: { xs: '100%', md: 260 } }}>
                    <InputLabel id={`question-type-${questionIndex}`}>Loại câu hỏi</InputLabel>
                    <Select
                      labelId={`question-type-${questionIndex}`}
                      label="Loại câu hỏi"
                      value={question.type}
                      onChange={(event) => handleQuestionTypeChange(questionIndex, event.target.value as HrScreeningQuestionType)}
                    >
                      {QUESTION_TYPE_OPTIONS.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  {usesOptions && (
                    <Stack spacing={1.25}>
                      <Divider />
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Typography variant="subtitle2">Danh sách lựa chọn</Typography>
                        <Button size="small" startIcon={<Add />} onClick={() => handleAddOption(questionIndex)}>
                          Thêm lựa chọn
                        </Button>
                      </Stack>

                      {question.options.map((option, optionIndex) => (
                        <Stack key={option.id ?? `option-${optionIndex}`} direction="row" spacing={1} alignItems="center">
                          <TextField
                            fullWidth
                            size="small"
                            label={`Lựa chọn ${optionIndex + 1}`}
                            value={option.content}
                            onChange={(event) => handleOptionContentChange(questionIndex, optionIndex, event.target.value)}
                          />
                          <IconButton color="error" onClick={() => handleRemoveOption(questionIndex, optionIndex)}>
                            <DeleteOutline fontSize="small" />
                          </IconButton>
                        </Stack>
                      ))}
                    </Stack>
                  )}
                </Stack>
              </Paper>
            );
          })}
        </Stack>
      )}
    </Stack>
  );
};

export default JobScreeningQuestionsPanel;
