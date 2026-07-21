import { useTranslation } from 'react-i18next';
import { Box, Button, Chip, Dialog, DialogActions, DialogContent, Divider, Stack, Typography } from '@mui/material';
import DOMPurify from 'dompurify';
import DialogHeader from 'shared/ui/components/DialogHeader';
import { DataErrorState, DataLoadingState } from 'shared/ui/components/DataStates';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import { getJobModerationStatusColor, getJobModerationStatusLabel } from 'shared/status/jobModerationStatus';
import { useModerationJobDetailQuery } from '../hooks/useModerationJobDetailQuery';

const DetailRow = ({ label, value }: { label: string; value: React.ReactNode }) =>
  value ? (
    <Stack direction="row" spacing={1} sx={{ py: 0.75 }}>
      <Typography variant="caption" color="text.secondary" sx={{ minWidth: 160, fontWeight: 600 }}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ flex: 1, wordBreak: 'break-word' }}>
        {value}
      </Typography>
    </Stack>
  ) : null;

const HtmlSection = ({ title, html }: { title: string; html: string }) => (
  <Box>
    <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
      {title}
    </Typography>
    <Divider sx={{ mb: 1.5 }} />
    <Box
      className="job-html-content"
      sx={{ typography: 'body2', color: 'text.secondary', '& *': { maxWidth: '100%' } }}
      dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }}
    />
  </Box>
);

interface ModerationJobDetailDialogProps {
  jobId: string | null;
  onClose: () => void;
}

const ModerationJobDetailDialog = ({ jobId, onClose }: ModerationJobDetailDialogProps) => {
  const { t } = useTranslation();
  const jobDetailQuery = useModerationJobDetailQuery(jobId);

  const JOB_TYPE_LABELS: Record<string, string> = {
    full_time: t('hr.interviews.detail.jobTypeFull', 'Toàn thời gian'),
    part_time: t('hr.interviews.detail.jobTypePart', 'Bán thời gian'),
    internship: t('hr.interviews.detail.jobTypeIntern', 'Thực tập'),
    contract: t('hr.interviews.detail.jobTypeContract', 'Hợp đồng')
  };
  const APP_METHOD_LABELS: Record<string, string> = {
    internal: t('hr.interviews.detail.appMethodInternal', 'Nộp qua hệ thống'),
    external: t('hr.interviews.detail.appMethodExternal', 'Nộp qua link ngoài'),
    email: t('hr.interviews.detail.appMethodEmail', 'Nộp qua email')
  };

  return (
    <Dialog open={Boolean(jobId)} onClose={onClose} fullWidth maxWidth="md" scroll="paper">
      <DialogHeader
        title={t('hr.interviews.detail.dialogTitle', 'Chi tiết tin tuyển dụng')}
        subtitle={jobDetailQuery.data?.title ?? jobId ?? ''}
        onClose={onClose}
        tone="default"
      />
      <DialogContent dividers sx={{ pt: 2 }}>
        {jobDetailQuery.isLoading && (
          <DataLoadingState message={t('hr.interviews.detail.loading', 'Đang tải chi tiết...')} sx={{ py: 4 }} />
        )}
        {jobDetailQuery.isError && (
          <DataErrorState message={t('hr.interviews.detail.loadError', 'Không thể tải chi tiết tin tuyển dụng.')} />
        )}
        {jobDetailQuery.data &&
          (() => {
            const d = jobDetailQuery.data;
            const formatSalary = () => {
              if (!d.salaryMin && !d.salaryMax) return null;
              const min = d.salaryMin ? d.salaryMin.toLocaleString('vi-VN') : '?';
              const max = d.salaryMax ? d.salaryMax.toLocaleString('vi-VN') : '?';
              return `${min} – ${max}${d.currency ? ` ${d.currency}` : ''}`;
            };
            return (
              <Stack spacing={2}>
                <Box>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                    {t('hr.interviews.detail.sectionGeneral', 'Thông tin chung')}
                  </Typography>
                  <Divider sx={{ mb: 1.5 }} />
                  <DetailRow label={t('hr.interviews.detail.fieldCompany', 'Công ty')} value={d.companyName} />
                  <DetailRow
                    label={t('hr.interviews.detail.fieldStatus', 'Trạng thái')}
                    value={
                      <Chip
                        size="small"
                        label={getJobModerationStatusLabel(d.status, t)}
                        color={getJobModerationStatusColor(d.status)}
                        variant="outlined"
                      />
                    }
                  />
                  <DetailRow label={t('hr.interviews.detail.fieldIndustry', 'Ngành nghề')} value={d.industry} />
                  <DetailRow label={t('hr.interviews.detail.fieldJobFunction', 'Chức năng')} value={d.jobFunction} />
                  <DetailRow label={t('hr.interviews.detail.fieldExpLevel', 'Kinh nghiệm')} value={d.experienceLevel} />
                  <DetailRow
                    label={t('hr.interviews.detail.fieldJobType', 'Loại công việc')}
                    value={d.jobType ? (JOB_TYPE_LABELS[d.jobType] ?? d.jobType) : null}
                  />
                  <DetailRow label={t('hr.interviews.detail.fieldProvince', 'Tỉnh / Thành phố')} value={d.province} />
                  <DetailRow label={t('hr.interviews.detail.fieldAddress', 'Địa chỉ')} value={d.address} />
                  <DetailRow label={t('hr.interviews.detail.fieldSalary', 'Mức lương')} value={formatSalary()} />
                  <DetailRow
                    label={t('hr.interviews.detail.fieldDeadline', 'Hạn nộp')}
                    value={
                      d.deadline ? formatDateTimeSafe(d.deadline, { fallback: t('hr.interviews.detail.fallbackNone', 'Không có') }) : null
                    }
                  />
                  <DetailRow
                    label={t('hr.interviews.detail.fieldPublishDate', 'Ngày đăng')}
                    value={
                      d.publishDate
                        ? formatDateTimeSafe(d.publishDate, { fallback: t('hr.interviews.detail.fallbackNone', 'Không có') })
                        : null
                    }
                  />
                  <DetailRow
                    label={t('hr.interviews.detail.fieldCreatedAt', 'Ngày tạo')}
                    value={formatDateTimeSafe(d.createdAt, { fallback: t('hr.interviews.detail.fallbackNone', 'Không có') })}
                  />
                  <DetailRow label={t('hr.interviews.detail.fieldApplyCount', 'Số ứng tuyển')} value={String(d.applyCount)} />
                  {d.submittedReportCount > 0 && (
                    <DetailRow
                      label={t('hr.interviews.detail.fieldReportCount', 'Báo cáo chưa xử lý')}
                      value={
                        <Typography variant="body2" color="warning.main" fontWeight={600}>
                          {d.submittedReportCount}
                        </Typography>
                      }
                    />
                  )}
                </Box>
                {d.skills.length > 0 && (
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                      {t('hr.interviews.detail.sectionSkills', 'Kỹ năng yêu cầu')}
                    </Typography>
                    <Divider sx={{ mb: 1.5 }} />
                    <Stack direction="row" flexWrap="wrap" gap={0.75}>
                      {d.skills.map((skill) => (
                        <Chip key={skill} label={skill} size="small" variant="outlined" />
                      ))}
                    </Stack>
                  </Box>
                )}
                {d.applicationMethod && (
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                      {t('hr.interviews.detail.sectionAppMethod', 'Hình thức ứng tuyển')}
                    </Typography>
                    <Divider sx={{ mb: 1.5 }} />
                    <DetailRow
                      label={t('hr.interviews.detail.fieldAppMethod', 'Phương thức')}
                      value={APP_METHOD_LABELS[d.applicationMethod] ?? d.applicationMethod}
                    />
                    <DetailRow label={t('hr.interviews.detail.fieldAppUrl', 'Link nộp')} value={d.applicationUrl} />
                    <DetailRow label={t('hr.interviews.detail.fieldAppEmail', 'Email nhận CV')} value={d.applicationEmail} />
                  </Box>
                )}
                {d.reports && d.reports.length > 0 && (
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700} color="error.main" sx={{ mb: 1 }}>
                      Danh sách báo cáo vi phạm ({d.reports.length})
                    </Typography>
                    <Divider sx={{ mb: 1.5 }} />
                    <Stack spacing={1.25}>
                      {d.reports.map((report) => {
                        const reportTypeLabel: Record<string, string> = {
                          scam: 'Lừa đảo / Scam',
                          fake_info: 'Thông tin giả mạo',
                          abuse: 'Độc hại / Ngôn từ không phù hợp',
                          other: 'Khác',
                        };
                        return (
                          <Box
                            key={report.id}
                            sx={{
                              p: 1.5,
                              borderRadius: 2,
                              bgcolor: 'action.hover',
                              border: '1px solid',
                              borderColor: 'divider',
                            }}
                          >
                            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.5 }}>
                              <Typography variant="subtitle2" fontWeight={700}>
                                {report.reporterName}
                              </Typography>
                              <Chip
                                label={reportTypeLabel[report.reportType] || report.reportType}
                                size="small"
                                color="warning"
                                variant="outlined"
                                sx={{ height: 20, fontSize: '0.72rem' }}
                              />
                            </Stack>
                            <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                              "{report.reportDetails}"
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {formatDateTimeSafe(report.createdAt, { fallback: '' })}
                            </Typography>
                          </Box>
                        );
                      })}
                    </Stack>
                  </Box>
                )}
                {d.description && (
                  <HtmlSection title={t('hr.interviews.detail.sectionDescription', 'Mô tả công việc')} html={d.description} />
                )}
                {d.requirements && (
                  <HtmlSection title={t('hr.interviews.detail.sectionRequirements', 'Yêu cầu ứng viên')} html={d.requirements} />
                )}
                {d.benefits && <HtmlSection title={t('hr.interviews.detail.sectionBenefits', 'Quyền lợi')} html={d.benefits} />}
              </Stack>
            );
          })()}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>{t('hr.interviews.detail.close', 'Đóng')}</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ModerationJobDetailDialog;
