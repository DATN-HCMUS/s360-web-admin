import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Button,
  ButtonGroup,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  FormGroup,
  FormLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import {
  Add,
  ArrowDownward,
  ArrowUpward,
  AttachFile,
  CheckBox,
  Close,
  CloudUpload,
  Delete,
  DragIndicator,
  Groups,
  Publish,
  Save,
  Subject,
  TextFields,
  Visibility
} from '@mui/icons-material';
import { alpha } from '@mui/material/styles';
import { useParams } from 'react-router-dom';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useManagedClubs, useClubFormQuestions, useUpdateFormQuestions } from '../index';
import type { AdminFormQuestion, QuestionType } from '../model/types';

// ── Types ──────────────────────────────────────────────────────────────────
type DraftQuestion = Omit<AdminFormQuestion, 'id' | 'clubId'> & {
  id?: string;
  tempId: string;
  allowMultiple: boolean;
};

const createDraft = (order: number): DraftQuestion => ({
  tempId: `new-${Date.now()}-${order}`,
  order,
  label: '',
  type: 'short_text',
  required: false,
  options: null,
  allowMultiple: false
});

// ── Preview dialog ─────────────────────────────────────────────────────────
function FormPreviewDialog({
  open,
  onClose,
  questions,
  clubName
}: {
  open: boolean;
  onClose: () => void;
  questions: DraftQuestion[];
  clubName: string;
}) {
  const { t } = useTranslation();
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({});

  const setAnswer = (tempId: string, value: string | string[]) => {
    setAnswers((prev) => ({ ...prev, [tempId]: value }));
  };

  const toggleCheckbox = (tempId: string, option: string) => {
    const current = (answers[tempId] as string[]) ?? [];
    const next = current.includes(option) ? current.filter((o) => o !== option) : [...current, option];
    setAnswer(tempId, next);
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth slotProps={{ paper: { sx: { borderRadius: 4, maxHeight: '90vh' } } }}>
      <DialogTitle sx={{ pb: 0 }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Stack direction="row" alignItems="center" spacing={1.5}>
            <Box
              sx={(theme) => ({
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: alpha(theme.palette.primary.main, 0.12),
                color: 'primary.main',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              })}
            >
              <Visibility fontSize="small" />
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>
                {t('clubManager.form.previewDialog.title')}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {t('clubManager.form.previewDialog.subtitle')}
              </Typography>
            </Box>
          </Stack>
          <IconButton size="small" onClick={onClose}>
            <Close fontSize="small" />
          </IconButton>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        {/* Club header */}
        <Box
          sx={(theme) => ({
            p: 3,
            mb: 3,
            borderRadius: 3,
            bgcolor: alpha(theme.palette.primary.main, 0.05),
            border: '1px solid',
            borderColor: alpha(theme.palette.primary.main, 0.15),
            textAlign: 'center'
          })}
        >
          <Box
            sx={(theme) => ({
              width: 52,
              height: 52,
              borderRadius: 2.5,
              bgcolor: alpha(theme.palette.primary.main, 0.15),
              color: 'primary.main',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mx: 'auto',
              mb: 1.5
            })}
          >
            <Groups sx={{ fontSize: 28 }} />
          </Box>
          <Typography variant="h6" fontWeight={800}>
            {clubName || t('clubManager.form.previewDialog.clubFallback')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            {t('clubManager.form.previewDialog.registrationForm')}
          </Typography>
        </Box>

        {/* Empty state */}
        {questions.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 6 }}>
            <Typography color="text.secondary">{t('clubManager.form.previewDialog.noQuestions')}</Typography>
          </Box>
        )}

        {/* Questions */}
        <Stack spacing={3} sx={{ pb: 1 }}>
          {questions.map((q, idx) => (
            <Box key={q.tempId}>
              {/* Question label */}
              <Stack direction="row" alignItems="flex-start" spacing={0.5} sx={{ mb: 1.5 }}>
                <Typography variant="body1" fontWeight={600} sx={{ lineHeight: 1.4 }}>
                  {idx + 1}. {q.label || <em style={{ color: '#aaa' }}>{t('clubManager.form.previewDialog.noContent')}</em>}
                </Typography>
                {q.required && (
                  <Typography variant="body2" color="error" fontWeight={700} sx={{ lineHeight: 1.4 }}>
                    *
                  </Typography>
                )}
              </Stack>

              {/* short_text */}
              {q.type === 'short_text' && (
                <TextField
                  fullWidth
                  size="small"
                  placeholder={t('clubManager.form.previewDialog.shortAnswerPlaceholder')}
                  value={(answers[q.tempId] as string) ?? ''}
                  onChange={(e) => setAnswer(q.tempId, e.target.value)}
                  variant="outlined"
                />
              )}

              {/* paragraph */}
              {q.type === 'paragraph' && (
                <TextField
                  fullWidth
                  size="small"
                  multiline
                  minRows={3}
                  placeholder={t('clubManager.form.previewDialog.shortAnswerPlaceholder')}
                  value={(answers[q.tempId] as string) ?? ''}
                  onChange={(e) => setAnswer(q.tempId, e.target.value)}
                  variant="outlined"
                />
              )}

              {/* multiple_choice — radio (single) */}
              {q.type === 'multiple_choice' && !q.allowMultiple && (
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                    {t('clubManager.form.previewDialog.chooseOne')}
                  </Typography>
                  <RadioGroup value={(answers[q.tempId] as string) ?? ''} onChange={(e) => setAnswer(q.tempId, e.target.value)}>
                    {(q.options ?? []).map((opt, i) => (
                      <FormControlLabel
                        key={i}
                        value={opt}
                        control={<Radio size="small" />}
                        label={
                          <Typography variant="body2">{opt || `${t('clubManager.form.multipleChoice.addOption')} ${i + 1}`}</Typography>
                        }
                        sx={{
                          mx: 0,
                          px: 1.5,
                          py: 0.5,
                          borderRadius: 2,
                          border: '1px solid',
                          borderColor: answers[q.tempId] === opt ? 'primary.main' : 'divider',
                          bgcolor: answers[q.tempId] === opt ? 'primary.50' : 'transparent',
                          mb: 1,
                          transition: 'all 0.15s'
                        }}
                      />
                    ))}
                  </RadioGroup>
                </Box>
              )}

              {/* multiple_choice — checkbox (multiple) */}
              {q.type === 'multiple_choice' && q.allowMultiple && (
                <Box>
                  <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: 'block' }}>
                    {t('clubManager.form.previewDialog.chooseMany')}
                  </Typography>
                  <FormControl component="fieldset" fullWidth>
                    <FormLabel component="legend" sx={{ display: 'none' }}>
                      {q.label}
                    </FormLabel>
                    <FormGroup>
                      {(q.options ?? []).map((opt, i) => {
                        const checked = ((answers[q.tempId] as string[]) ?? []).includes(opt);
                        return (
                          <FormControlLabel
                            key={i}
                            control={<Checkbox size="small" checked={checked} onChange={() => toggleCheckbox(q.tempId, opt)} />}
                            label={
                              <Typography variant="body2">{opt || `${t('clubManager.form.multipleChoice.addOption')} ${i + 1}`}</Typography>
                            }
                            sx={{
                              mx: 0,
                              px: 1.5,
                              py: 0.5,
                              borderRadius: 2,
                              border: '1px solid',
                              borderColor: checked ? 'primary.main' : 'divider',
                              bgcolor: checked ? 'primary.50' : 'transparent',
                              mb: 1,
                              transition: 'all 0.15s'
                            }}
                          />
                        );
                      })}
                    </FormGroup>
                  </FormControl>
                </Box>
              )}

              {/* file_attachment */}
              {q.type === 'file_attachment' && (
                <Box
                  sx={(theme) => ({
                    border: '2px dashed',
                    borderColor: alpha(theme.palette.primary.main, 0.3),
                    borderRadius: 2,
                    p: 2.5,
                    textAlign: 'center',
                    cursor: 'pointer',
                    '&:hover': {
                      borderColor: 'primary.main',
                      bgcolor: alpha(theme.palette.primary.main, 0.04)
                    }
                  })}
                >
                  <CloudUpload sx={{ fontSize: 32, color: 'primary.light', mb: 1 }} />
                  <Typography variant="body2" fontWeight={600}>
                    {t('clubManager.form.previewDialog.uploadHint')}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {t('clubManager.form.previewDialog.uploadTypes')}
                  </Typography>
                </Box>
              )}
            </Box>
          ))}
        </Stack>

        {/* Fake submit */}
        {questions.length > 0 && (
          <Box sx={{ mt: 4, pt: 3, borderTop: '1px solid', borderColor: 'divider' }}>
            <Button
              fullWidth
              variant="contained"
              size="large"
              sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 700 }}
              onClick={() => notifySuccess(t('clubManager.form.previewDialog.previewSubmitToast'))}
            >
              {t('clubManager.form.previewDialog.submitBtn')}
            </Button>
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 1 }}>
              {t('clubManager.form.previewDialog.previewNote')}
            </Typography>
          </Box>
        )}
      </DialogContent>
    </Dialog>
  );
}

// ── Main page ──────────────────────────────────────────────────────────────
export default function ClubFormPage({ clubId: clubIdProp }: { clubId?: string } = {}) {
  const { t } = useTranslation();
  const { clubId: clubIdParam } = useParams<{ clubId?: string }>();
  const { data: clubs = [] } = useManagedClubs();
  const activeClubId = clubIdProp || clubIdParam || clubs[0]?.id || '';
  const activeClub = clubs.find((c) => c.id === activeClubId);

  const { data: questions = [], isLoading, isError } = useClubFormQuestions(activeClubId);
  const updateMutation = useUpdateFormQuestions(activeClubId);

  const [drafts, setDrafts] = useState<DraftQuestion[]>([]);
  const [isDirty, setIsDirty] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  const QUESTION_TYPES: Array<{ value: QuestionType; label: string; icon: React.ReactNode; description: string }> = [
    {
      value: 'short_text',
      label: t('clubManager.form.types.short_text'),
      icon: <TextFields fontSize="small" />,
      description: t('clubManager.form.types.short_textDesc')
    },
    {
      value: 'paragraph',
      label: t('clubManager.form.types.paragraph'),
      icon: <Subject fontSize="small" />,
      description: t('clubManager.form.types.paragraphDesc')
    },
    {
      value: 'multiple_choice',
      label: t('clubManager.form.types.multiple_choice'),
      icon: <CheckBox fontSize="small" />,
      description: t('clubManager.form.types.multiple_choiceDesc')
    },
    {
      value: 'file_attachment',
      label: t('clubManager.form.types.file_attachment'),
      icon: <AttachFile fontSize="small" />,
      description: t('clubManager.form.types.file_attachmentDesc')
    }
  ];

  const TYPE_LABEL: Record<QuestionType, string> = {
    short_text: t('clubManager.form.types.short_text'),
    paragraph: t('clubManager.form.types.paragraph'),
    multiple_choice: t('clubManager.form.types.multiple_choice'),
    file_attachment: t('clubManager.form.types.file_attachment')
  };

  useEffect(() => {
    if (questions.length > 0) {
      setDrafts(
        questions.map((q) => ({
          id: q.id,
          tempId: q.id,
          order: q.order,
          label: q.label,
          type: q.type,
          required: q.required,
          options: q.options,
          allowMultiple: q.allowMultiple ?? false
        }))
      );
      setIsDirty(false);
    }
  }, [questions]);

  const updateDraft = (tempId: string, updates: Partial<DraftQuestion>) => {
    setDrafts((prev) => prev.map((d) => (d.tempId === tempId ? { ...d, ...updates } : d)));
    setIsDirty(true);
  };

  const addQuestion = () => {
    setDrafts((prev) => [...prev, createDraft(prev.length + 1)]);
    setIsDirty(true);
  };

  const removeQuestion = (tempId: string) => {
    setDrafts((prev) => prev.filter((d) => d.tempId !== tempId).map((d, idx) => ({ ...d, order: idx + 1 })));
    setIsDirty(true);
  };

  const moveQuestion = (tempId: string, direction: 'up' | 'down') => {
    setDrafts((prev) => {
      const idx = prev.findIndex((d) => d.tempId === tempId);
      if (idx === -1) return prev;
      const next = [...prev];
      const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= next.length) return prev;
      [next[idx], next[swapIdx]] = [next[swapIdx], next[idx]];
      return next.map((d, i) => ({ ...d, order: i + 1 }));
    });
    setIsDirty(true);
  };

  const addOption = (tempId: string) => {
    const draft = drafts.find((d) => d.tempId === tempId);
    updateDraft(tempId, { options: [...(draft?.options ?? []), ''] });
  };

  const updateOption = (tempId: string, optIdx: number, value: string) => {
    const draft = drafts.find((d) => d.tempId === tempId);
    if (!draft) return;
    const options = [...(draft.options ?? [])];
    options[optIdx] = value;
    updateDraft(tempId, { options });
  };

  const removeOption = (tempId: string, optIdx: number) => {
    const draft = drafts.find((d) => d.tempId === tempId);
    if (!draft) return;
    updateDraft(tempId, { options: (draft.options ?? []).filter((_, i) => i !== optIdx) });
  };

  const handleSave = async (action: 'save_draft' | 'publish') => {
    const invalid = drafts.find((d) => !d.label.trim());
    if (invalid) {
      notifyError(t('clubManager.form.errors.allRequired'));
      return;
    }
    const choiceInvalid = drafts.find((d) => d.type === 'multiple_choice' && (!d.options || d.options.filter(Boolean).length < 2));
    if (choiceInvalid) {
      notifyError(t('clubManager.form.errors.minOptions'));
      return;
    }

    try {
      await updateMutation.mutateAsync({
        clubId: activeClubId,
        input: {
          action,
          questions: drafts.map((d) => ({
            id: d.id,
            order: d.order,
            label: d.label,
            type: d.type,
            required: d.required,
            options: d.type === 'multiple_choice' ? (d.options?.filter(Boolean) ?? []) : undefined,
            allowMultiple: d.type === 'multiple_choice' ? d.allowMultiple : undefined
          }))
        }
      });
      notifySuccess(action === 'publish' ? t('clubManager.form.success.published') : t('clubManager.form.success.saved'));
      setIsDirty(false);
    } catch (error) {
      notifyError(parseApiError(error, t('clubManager.form.errors.saveFailed')).message);
    }
  };

  return (
    <Stack spacing={3} sx={{ pt: 2 }}>
      {/* ── Header ── */}
      <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" spacing={2}>
        <Box>
          <Typography variant="h5" fontWeight={800}>
            {t('clubManager.form.title')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('clubManager.form.subtitle')}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1.5} flexWrap="wrap">
          <Button
            variant="outlined"
            startIcon={<Visibility />}
            onClick={() => setPreviewOpen(true)}
            sx={{ borderRadius: 2.5, textTransform: 'none', fontWeight: 600 }}
          >
            {t('clubManager.form.previewBtn')}
          </Button>
          <ButtonGroup
            variant="contained"
            disabled={!isDirty || updateMutation.isPending}
            sx={{ '& .MuiButton-root': { textTransform: 'none', fontWeight: 600 } }}
          >
            <Button startIcon={<Save />} onClick={() => handleSave('save_draft')}>
              {updateMutation.isPending ? t('clubManager.form.saving') : t('clubManager.form.saveDraft')}
            </Button>
            <Button startIcon={<Publish />} onClick={() => handleSave('publish')} color="success">
              {t('clubManager.form.publish')}
            </Button>
          </ButtonGroup>
        </Stack>
      </Stack>

      {isLoading && (
        <Stack alignItems="center" sx={{ py: 6 }}>
          <CircularProgress />
        </Stack>
      )}
      {isError && <Alert severity="error">{t('clubManager.form.errors.loadFailed')}</Alert>}

      {!isLoading && (
        <Stack spacing={2}>
          {drafts.length === 0 && <Alert severity="info">{t('clubManager.form.noQuestions')}</Alert>}

          {drafts.map((draft, idx) => (
            <Card key={draft.tempId} variant="outlined" sx={{ borderRadius: 3, borderColor: 'divider', overflow: 'hidden' }}>
              {/* Card header */}
              <Box
                sx={(theme) => ({
                  px: 2.5,
                  py: 1.5,
                  bgcolor: alpha(theme.palette.grey[500], 0.05),
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                })}
              >
                <DragIndicator sx={{ color: 'text.disabled', cursor: 'grab' }} fontSize="small" />
                <Chip label={`Q${idx + 1}`} size="small" variant="outlined" color="primary" sx={{ fontWeight: 700 }} />
                <Chip
                  label={TYPE_LABEL[draft.type]}
                  size="small"
                  variant="filled"
                  sx={{ fontSize: '0.7rem', bgcolor: 'action.selected' }}
                />
                {draft.required && (
                  <Chip label={t('clubManager.form.required')} size="small" color="error" variant="outlined" sx={{ fontSize: '0.7rem' }} />
                )}
                <Box sx={{ flex: 1 }} />
                <Tooltip title={t('clubManager.form.moveUp')}>
                  <span>
                    <IconButton size="small" onClick={() => moveQuestion(draft.tempId, 'up')} disabled={idx === 0}>
                      <ArrowUpward fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title={t('clubManager.form.moveDown')}>
                  <span>
                    <IconButton size="small" onClick={() => moveQuestion(draft.tempId, 'down')} disabled={idx === drafts.length - 1}>
                      <ArrowDownward fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
                <Tooltip title={t('clubManager.form.deleteQuestion')}>
                  <IconButton size="small" color="error" onClick={() => removeQuestion(draft.tempId)}>
                    <Delete fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>

              <CardContent sx={{ p: 2.5 }}>
                <Stack spacing={2.5}>
                  {/* Question text + type + required */}
                  <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} alignItems={{ md: 'flex-start' }}>
                    <TextField
                      label={t('clubManager.form.questionLabel')}
                      value={draft.label}
                      onChange={(e) => updateDraft(draft.tempId, { label: e.target.value })}
                      fullWidth
                      required
                      placeholder={t('clubManager.form.questionPlaceholder')}
                    />
                    <FormControl sx={{ minWidth: 200, flexShrink: 0 }}>
                      <InputLabel>{t('clubManager.form.questionType')}</InputLabel>
                      <Select
                        label={t('clubManager.form.questionType')}
                        value={draft.type}
                        onChange={(e) => {
                          const newType = e.target.value as QuestionType;
                          updateDraft(draft.tempId, {
                            type: newType,
                            options: newType === 'multiple_choice' ? (draft.options?.length ? draft.options : ['', '']) : null
                          });
                        }}
                      >
                        {QUESTION_TYPES.map((qt) => (
                          <MenuItem key={qt.value} value={qt.value}>
                            <Stack direction="row" alignItems="center" spacing={1}>
                              {qt.icon}
                              <Box>
                                <Typography variant="body2" fontWeight={600}>
                                  {qt.label}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {qt.description}
                                </Typography>
                              </Box>
                            </Stack>
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={draft.required}
                          onChange={(e) => updateDraft(draft.tempId, { required: e.target.checked })}
                          size="small"
                        />
                      }
                      label={
                        <Typography variant="body2" fontWeight={600}>
                          {t('clubManager.form.required')}
                        </Typography>
                      }
                      sx={{ whiteSpace: 'nowrap', alignSelf: 'center', mx: 0 }}
                    />
                  </Stack>

                  {/* Multiple choice options */}
                  {draft.type === 'multiple_choice' && (
                    <Box
                      sx={(theme) => ({
                        p: 2,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.primary.main, 0.03),
                        border: '1px solid',
                        borderColor: alpha(theme.palette.primary.main, 0.12)
                      })}
                    >
                      <Stack spacing={2}>
                        {/* allowMultiple toggle */}
                        <Stack direction="row" alignItems="center" justifyContent="space-between">
                          <Box>
                            <Typography variant="body2" fontWeight={700}>
                              {t('clubManager.form.multipleChoice.answerType')}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {draft.allowMultiple
                                ? t('clubManager.form.multipleChoice.multipleDesc')
                                : t('clubManager.form.multipleChoice.singleDesc')}
                            </Typography>
                          </Box>
                          <Stack direction="row" alignItems="center" spacing={1}>
                            <Typography variant="caption" color={!draft.allowMultiple ? 'primary.main' : 'text.secondary'} fontWeight={600}>
                              {t('clubManager.form.multipleChoice.oneAnswer')}
                            </Typography>
                            <Switch
                              size="small"
                              checked={draft.allowMultiple}
                              onChange={(e) => updateDraft(draft.tempId, { allowMultiple: e.target.checked })}
                            />
                            <Typography variant="caption" color={draft.allowMultiple ? 'primary.main' : 'text.secondary'} fontWeight={600}>
                              {t('clubManager.form.multipleChoice.manyAnswers')}
                            </Typography>
                          </Stack>
                        </Stack>

                        {/* Options list */}
                        <Stack spacing={1}>
                          <Typography variant="body2" fontWeight={600} color="text.secondary">
                            {t('clubManager.form.multipleChoice.optionList')}
                          </Typography>
                          {(draft.options ?? []).map((opt, optIdx) => (
                            <Stack key={optIdx} direction="row" spacing={1} alignItems="center">
                              <Box sx={{ color: 'text.disabled', flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                                {draft.allowMultiple ? (
                                  <Checkbox size="small" disabled sx={{ p: 0.5 }} />
                                ) : (
                                  <Radio size="small" disabled sx={{ p: 0.5 }} />
                                )}
                              </Box>
                              <TextField
                                size="small"
                                value={opt}
                                onChange={(e) => updateOption(draft.tempId, optIdx, e.target.value)}
                                placeholder={`${t('clubManager.form.multipleChoice.addOption')} ${optIdx + 1}`}
                                fullWidth
                              />
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => removeOption(draft.tempId, optIdx)}
                                disabled={(draft.options ?? []).length <= 2}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Stack>
                          ))}
                          <Button
                            size="small"
                            startIcon={<Add />}
                            onClick={() => addOption(draft.tempId)}
                            sx={{ alignSelf: 'flex-start', textTransform: 'none' }}
                          >
                            {t('clubManager.form.multipleChoice.addOption')}
                          </Button>
                        </Stack>
                      </Stack>
                    </Box>
                  )}

                  {/* Inline preview hint for other types */}
                  {draft.type === 'short_text' && (
                    <TextField
                      size="small"
                      disabled
                      placeholder={t('clubManager.form.previewDialog.shortAnswerPlaceholder')}
                      fullWidth
                      sx={{ bgcolor: 'action.hover', '& fieldset': { borderStyle: 'dashed' } }}
                    />
                  )}
                  {draft.type === 'paragraph' && (
                    <TextField
                      size="small"
                      disabled
                      placeholder={t('clubManager.form.previewDialog.shortAnswerPlaceholder')}
                      fullWidth
                      multiline
                      rows={2}
                      sx={{ bgcolor: 'action.hover', '& fieldset': { borderStyle: 'dashed' } }}
                    />
                  )}
                  {draft.type === 'file_attachment' && (
                    <Box
                      sx={(theme) => ({
                        border: '2px dashed',
                        borderColor: alpha(theme.palette.primary.main, 0.25),
                        borderRadius: 2,
                        p: 2,
                        textAlign: 'center'
                      })}
                    >
                      <AttachFile sx={{ color: 'text.disabled', mb: 0.5 }} />
                      <Typography variant="caption" color="text.secondary" display="block">
                        {t('clubManager.form.previewDialog.uploadTypes')}
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </CardContent>
            </Card>
          ))}

          <Button
            variant="outlined"
            startIcon={<Add />}
            onClick={addQuestion}
            sx={{ alignSelf: 'flex-start', borderRadius: 2.5, textTransform: 'none', fontWeight: 600 }}
          >
            {t('clubManager.form.addQuestion')}
          </Button>
        </Stack>
      )}

      {/* ── Preview dialog ── */}
      <FormPreviewDialog open={previewOpen} onClose={() => setPreviewOpen(false)} questions={drafts} clubName={activeClub?.name ?? ''} />
    </Stack>
  );
}
