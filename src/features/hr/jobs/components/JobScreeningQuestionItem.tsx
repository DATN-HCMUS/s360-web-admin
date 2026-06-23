import {
  Button,
  Chip,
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
import { Add, DeleteOutline } from '@mui/icons-material';
import type { HrScreeningQuestion, HrScreeningQuestionType } from '../model/types';
import { useTranslation } from 'react-i18next';

const QUESTION_TYPE_OPTIONS: Array<{ value: HrScreeningQuestionType; label: string }> = [
  { value: 'text', label: 'Văn bản tự do' },
  { value: 'single_choice', label: 'Một lựa chọn' },
  { value: 'multiple_choice', label: 'Nhiều lựa chọn' }
];

interface JobScreeningQuestionItemProps {
  question: HrScreeningQuestion;
  questionIndex: number;
  onQuestionRequiredChange: (questionIndex: number, isRequired: boolean) => void;
  onRemoveQuestion: (questionIndex: number) => void;
  onQuestionContentChange: (questionIndex: number, content: string) => void;
  onQuestionTypeChange: (questionIndex: number, type: HrScreeningQuestionType) => void;
  onAddOption: (questionIndex: number) => void;
  onOptionContentChange: (questionIndex: number, optionIndex: number, content: string) => void;
  onRemoveOption: (questionIndex: number, optionIndex: number) => void;
}

const JobScreeningQuestionItem = ({
  question,
  questionIndex,
  onQuestionRequiredChange,
  onRemoveQuestion,
  onQuestionContentChange,
  onQuestionTypeChange,
  onAddOption,
  onOptionContentChange,
  onRemoveOption
}: JobScreeningQuestionItemProps) => {
  const { t } = useTranslation();
  const usesOptions = question.type !== 'text';

  return (
    <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2.5, border: '1px solid', borderColor: 'divider' }}>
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
                <Switch checked={question.isRequired} onChange={(event) => onQuestionRequiredChange(questionIndex, event.target.checked)} />
              }
              label={t('common.required')}
              sx={{ ml: 0.25 }}
            />
          </Stack>

          <IconButton color="error" onClick={() => onRemoveQuestion(questionIndex)}>
            <DeleteOutline />
          </IconButton>
        </Stack>

        <TextField
          label={t('fields.questionContent')}
          value={question.content}
          onChange={(event) => onQuestionContentChange(questionIndex, event.target.value)}
          fullWidth
        />

        <FormControl size="small" sx={{ width: { xs: '100%', md: 260 } }}>
          <InputLabel id={`question-type-${questionIndex}`}>Loại câu hỏi</InputLabel>
          <Select
            labelId={`question-type-${questionIndex}`}
            label={t('fields.questionType')}
            value={question.type}
            onChange={(event) => onQuestionTypeChange(questionIndex, event.target.value as HrScreeningQuestionType)}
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
              <Button size="small" startIcon={<Add />} onClick={() => onAddOption(questionIndex)}>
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
                  onChange={(event) => onOptionContentChange(questionIndex, optionIndex, event.target.value)}
                />
                <IconButton color="error" onClick={() => onRemoveOption(questionIndex, optionIndex)}>
                  <DeleteOutline fontSize="small" />
                </IconButton>
              </Stack>
            ))}
          </Stack>
        )}
      </Stack>
    </Paper>
  );
};

export default JobScreeningQuestionItem;
