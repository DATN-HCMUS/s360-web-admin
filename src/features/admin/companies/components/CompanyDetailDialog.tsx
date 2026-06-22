/* eslint-disable no-unused-vars, @typescript-eslint/no-unused-vars */
import { Box, Button, Divider, Dialog, DialogActions, DialogContent, Stack, Typography } from '@mui/material';
import DialogHeader from 'shared/ui/components/DialogHeader';
import { formatDateTimeSafe } from 'shared/formatters/dateTime';
import { getCompanyVerificationStatusMeta, normalizeCompanyVerificationStatus } from 'shared/status/companyVerificationStatus';
import type { AdminCompanyItem } from '../model/types';
import { useTranslation } from 'react-i18next';
import {
  extractLegalDocValue,
  formatChangedField,
  formatValueForDisplay,
  getReviewContextMeta,
  getLastAdminActionAt,
  normalizeEmail,
  normalizeHttpUrl,
  shouldShowResubmissionHighlight,
  stripHtmlTags
} from '../model/adminCompanyHelpers';

interface CompanyDetailDialogProps {
  company: AdminCompanyItem | null;
  isDescriptionExpanded: boolean;
  isSocialLinksExpanded: boolean;
  expandedReviewNotes: Record<string, boolean>;
  onClose: () => void;
  onToggleDescription: () => void;
  onToggleSocialLinks: () => void;
  onToggleReviewNote: (label: string) => void;
}

function FieldRow({
  label,
  value,
  isChanged,
  href,
  mailTo
}: {
  label: string;
  value: string;
  isChanged: boolean;
  href?: string | null;
  mailTo?: string | null;
}) {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: '36% 1fr',
        gap: 1,
        py: 0.65,
        px: 0.5,
        borderRadius: 1,
        borderLeft: '3px solid',
        borderColor: isChanged ? 'warning.main' : 'transparent',
        bgcolor: isChanged ? 'warning.lighter' : 'transparent'
      }}
    >
      <Typography variant="body2" color="text.secondary" fontWeight={500}>
        {label}
      </Typography>
      <Typography variant="body2" sx={{ wordBreak: 'break-word', fontWeight: isChanged ? 600 : 400 }}>
        {href ? (
          <Typography
            component="a"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            variant="body2"
            sx={{ color: 'primary.main', textDecoration: 'underline', wordBreak: 'break-word' }}
          >
            {value}
          </Typography>
        ) : mailTo ? (
          <Typography
            component="a"
            href={`mailto:${mailTo}`}
            variant="body2"
            sx={{ color: 'primary.main', textDecoration: 'underline', wordBreak: 'break-word' }}
          >
            {mailTo}
          </Typography>
        ) : (
          value
        )}
      </Typography>
    </Box>
  );
}

export default function CompanyDetailDialog({
  company,
  isDescriptionExpanded,
  isSocialLinksExpanded,
  expandedReviewNotes,
  onClose,
  onToggleDescription,
  onToggleSocialLinks,
  onToggleReviewNote
}: CompanyDetailDialogProps) {
  const { t } = useTranslation();
  if (!company) return null;

  const highlightEnabled = shouldShowResubmissionHighlight(company);
  const descriptionHtml = String(company.description ?? '').trim();
  const descriptionText = stripHtmlTags(company.description);
  const hasDescription = descriptionText !== 'Không có';
  const hasRichDescriptionStructure = /<(p|h[1-6]|ul|ol|li|blockquote|img|br)/i.test(descriptionHtml);
  const shouldTruncateDescription = hasDescription && (descriptionText.length > 280 || hasRichDescriptionStructure);
  const normalizedLogoUrl = normalizeHttpUrl(company.logoUrl);
  const normalizedCoverUrl = normalizeHttpUrl(company.coverUrl);

  const profileRows: Array<{ key: string; label: string; value: string }> = [
    { key: 'company_name', label: 'Tên công ty', value: formatValueForDisplay(company.name) },
    { key: 'verification_status', label: 'Trạng thái', value: getCompanyVerificationStatusMeta(company.verificationStatus).label },
    { key: 'job_industry_id', label: 'Ngành nghề', value: formatValueForDisplay(company.jobIndustry?.name) },
    { key: 'employee_count', label: 'Quy mô công ty', value: formatValueForDisplay(company.employeeCount) },
    { key: 'working_days', label: 'Ngày làm việc', value: formatValueForDisplay(company.workingDays) },
    { key: 'primary_domain', label: 'Tên miền chính', value: formatValueForDisplay(company.primaryDomain) },
    { key: 'contact_email', label: 'Email liên hệ', value: formatValueForDisplay(company.contactEmail) },
    { key: 'contact_phone', label: 'Số điện thoại liên hệ', value: formatValueForDisplay(company.contactPhone) },
    { key: 'website_url', label: 'Website', value: formatValueForDisplay(company.websiteUrl) },
    { key: 'address', label: 'Địa chỉ', value: formatValueForDisplay(company.address) }
  ];

  const contextMeta = getReviewContextMeta(company);
  const timelineRows = [
    { label: 'Loại duyệt', value: contextMeta.label },
    { label: 'Trạng thái nền trước khi gửi', value: formatValueForDisplay(company.reviewContext?.baselineStatusBeforeSubmit) },
    { label: 'Gửi lúc', value: formatDateTimeSafe(company.reviewContext?.submittedAt ?? company.submittedAt, { fallback: 'Không có' }) },
    { label: 'Lần admin xử lý gần nhất', value: formatDateTimeSafe(getLastAdminActionAt(company), { fallback: 'Không có' }) },
    { label: 'Xác minh lúc', value: formatDateTimeSafe(company.verifiedAt, { fallback: 'Không có' }) }
  ];

  const noteRows: Array<{ label: string; value: string | null }> = [];
  const norm = normalizeCompanyVerificationStatus(company.verificationStatus);
  if (norm === 'requires_resubmission' && company.reviewReason) noteRows.push({ label: 'Ghi chú admin', value: company.reviewReason });
  if (norm === 'pending_review' && company.reviewContext?.type === 'admin_requested_resubmission' && company.previousAdminNote)
    noteRows.push({ label: 'Ghi chú admin (yêu cầu trước)', value: company.previousAdminNote });
  if (norm === 'requires_resubmission' && company.reviewEvidenceNote)
    noteRows.push({ label: 'Ghi chú minh chứng', value: company.reviewEvidenceNote });
  if (norm === 'pending_review' && company.reviewContext?.type === 'admin_requested_resubmission' && company.previousAdminEvidenceNote)
    noteRows.push({ label: 'Ghi chú minh chứng (yêu cầu trước)', value: company.previousAdminEvidenceNote });

  return (
    <Dialog open={Boolean(company)} onClose={onClose} fullWidth maxWidth="sm">
      <DialogHeader title={t('admin.companyDetail.title')} onClose={onClose} />
      <DialogContent sx={{ pt: 2.5 }}>
        <Stack spacing={2.9} sx={{ pt: 1, pb: 0.75 }}>
          {/* Profile Info */}
          <Stack spacing={1.15}>
            <Typography variant="subtitle1" fontWeight={700} color="primary.main">
              Thông tin hồ sơ
            </Typography>

            {/* Images */}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.25} sx={{ mb: 0.35 }}>
              <Box sx={{ minWidth: { xs: '100%', sm: 160 }, maxWidth: { xs: '100%', sm: 220 } }}>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.45 }}>
                  Ảnh bìa
                </Typography>
                {normalizedCoverUrl ? (
                  <Box
                    component="a"
                    href={normalizedCoverUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{
                      display: 'block',
                      borderRadius: 1,
                      overflow: 'hidden',
                      border: '1px solid',
                      borderColor: 'divider',
                      lineHeight: 0,
                      '&:hover': { opacity: 0.92 }
                    }}
                  >
                    <Box
                      component="img"
                      src={normalizedCoverUrl}
                      alt="Ảnh bìa công ty"
                      sx={{ width: '100%', height: 76, objectFit: 'cover', display: 'block', bgcolor: 'grey.100' }}
                    />
                  </Box>
                ) : (
                  <Typography variant="body2">Không có</Typography>
                )}
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.45 }}>
                  Logo
                </Typography>
                {normalizedLogoUrl ? (
                  <Box
                    component="a"
                    href={normalizedLogoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{
                      display: 'inline-flex',
                      borderRadius: 1,
                      overflow: 'hidden',
                      border: '1px solid',
                      borderColor: 'divider',
                      lineHeight: 0,
                      '&:hover': { opacity: 0.92 }
                    }}
                  >
                    <Box
                      component="img"
                      src={normalizedLogoUrl}
                      alt="Logo công ty"
                      sx={{ width: 72, height: 72, objectFit: 'cover', display: 'block', bgcolor: 'grey.100' }}
                    />
                  </Box>
                ) : (
                  <Typography variant="body2">Không có</Typography>
                )}
              </Box>
            </Stack>

            {/* Field rows */}
            {profileRows.map((row) => {
              const isChanged = highlightEnabled && company.resubmissionChangedFields.includes(row.key);
              return (
                <FieldRow
                  key={row.key}
                  label={row.label}
                  value={row.value}
                  isChanged={isChanged}
                  href={row.key === 'website_url' ? normalizeHttpUrl(row.value) : null}
                  mailTo={row.key === 'contact_email' ? normalizeEmail(row.value) : null}
                />
              );
            })}

            {/* Description */}
            <Box
              sx={{
                py: 0.65,
                px: 0.5,
                borderRadius: 1,
                borderLeft: '3px solid',
                borderColor: highlightEnabled && company.resubmissionChangedFields.includes('description') ? 'warning.main' : 'transparent',
                bgcolor: highlightEnabled && company.resubmissionChangedFields.includes('description') ? 'warning.lighter' : 'transparent'
              }}
            >
              <Typography variant="body2" color="text.secondary" fontWeight={500} sx={{ mb: 0.6 }}>
                Mô tả
              </Typography>
              {!hasDescription ? (
                <Typography variant="body2">Không có</Typography>
              ) : (
                <Box
                  sx={{
                    position: 'relative',
                    maxHeight: shouldTruncateDescription && !isDescriptionExpanded ? 220 : 'none',
                    overflow: shouldTruncateDescription && !isDescriptionExpanded ? 'hidden' : 'visible',
                    lineHeight: 1.8,
                    color: 'text.secondary',
                    '& p': { mb: 1.25 },
                    '& h1': { fontSize: '1.15rem', fontWeight: 700, mt: 1.5, mb: 0.75, color: 'text.primary' },
                    '& h2': { fontSize: '1.05rem', fontWeight: 700, mt: 1.25, mb: 0.65, color: 'text.primary' },
                    '& h3': { fontSize: '1rem', fontWeight: 600, mt: 1, mb: 0.5, color: 'text.primary' },
                    '& ul, & ol': { pl: 2.5, mb: 1.25 },
                    '& li': { mb: 0.25 },
                    '& a': { color: 'primary.main', textDecoration: 'underline', wordBreak: 'break-word' },
                    '& img': { maxWidth: '100%', borderRadius: 1, my: 0.75, border: '1px solid', borderColor: 'divider' },
                    '& blockquote': {
                      borderLeft: '3px solid',
                      borderColor: 'primary.main',
                      pl: 1.5,
                      ml: 0,
                      fontStyle: 'italic',
                      color: 'text.disabled'
                    },
                    '&::after':
                      shouldTruncateDescription && !isDescriptionExpanded
                        ? {
                            content: '""',
                            position: 'absolute',
                            left: 0,
                            right: 0,
                            bottom: 0,
                            height: 44,
                            background: 'linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0.95) 80%, rgba(255,255,255,1))'
                          }
                        : undefined
                  }}
                  dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                />
              )}
              {shouldTruncateDescription && (
                <Button size="small" sx={{ mt: 0.5, px: 0, minWidth: 0 }} onClick={onToggleDescription}>
                  {isDescriptionExpanded ? 'Thu gọn' : 'Xem thêm'}
                </Button>
              )}
            </Box>
          </Stack>

          {/* Legal Docs */}
          <Stack spacing={1.15}>
            <Typography variant="subtitle1" fontWeight={700} color="primary.main">
              Hồ sơ pháp lý
            </Typography>
            {[
              { key: 'tax_code', label: 'Mã số thuế' },
              { key: 'business_license_url', label: 'Giấy phép kinh doanh' }
            ].map((item) => {
              const value = extractLegalDocValue(company.legalDocs, item.key);
              const isChanged = shouldShowResubmissionHighlight(company) && company.resubmissionChangedFields.includes(item.key);
              return (
                <FieldRow
                  key={item.key}
                  label={item.label}
                  value={value}
                  isChanged={isChanged}
                  href={item.key === 'business_license_url' ? normalizeHttpUrl(value) : null}
                />
              );
            })}
          </Stack>

          {/* Social Links */}
          <Stack spacing={1.15}>
            <Typography variant="subtitle1" fontWeight={700} color="primary.main">
              Liên kết mạng xã hội
            </Typography>
            {company.socialLinks && Object.keys(company.socialLinks).length > 0 ? (
              (() => {
                const socialEntries = Object.entries(company.socialLinks);
                const shouldCollapse = socialEntries.length > 3;
                const visible = shouldCollapse && !isSocialLinksExpanded ? socialEntries.slice(0, 3) : socialEntries;
                return (
                  <>
                    {visible.map(([key, value]) => {
                      const normalizedKey = `${key}_url`;
                      const isChanged =
                        (shouldShowResubmissionHighlight(company) && company.resubmissionChangedFields.includes(normalizedKey)) ||
                        (shouldShowResubmissionHighlight(company) && company.resubmissionChangedFields.includes(key));
                      return (
                        <FieldRow
                          key={key}
                          label={formatChangedField(key)}
                          value={formatValueForDisplay(value)}
                          isChanged={isChanged}
                          href={normalizeHttpUrl(value)}
                        />
                      );
                    })}
                    {shouldCollapse && (
                      <Button size="small" sx={{ alignSelf: 'flex-start', px: 0, minWidth: 0 }} onClick={onToggleSocialLinks}>
                        {isSocialLinksExpanded ? 'Ẩn bớt liên kết' : `Xem tất cả liên kết (${socialEntries.length})`}
                      </Button>
                    )}
                  </>
                );
              })()
            ) : (
              <Typography variant="body2">Không có</Typography>
            )}
          </Stack>

          {/* Timeline */}
          <Stack spacing={1.15}>
            <Typography variant="subtitle1" fontWeight={700} color="primary.main">
              Mốc thời gian duyệt
            </Typography>
            {timelineRows.map((item) => (
              <Box key={item.label} sx={{ display: 'grid', gridTemplateColumns: '42% 1fr', gap: 1, py: 0.5 }}>
                <Typography variant="body2" color="text.secondary" fontWeight={500}>
                  {item.label}
                </Typography>
                <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                  {item.value}
                </Typography>
              </Box>
            ))}
          </Stack>

          {/* Review Notes */}
          {noteRows.length > 0 && (
            <Stack spacing={1.15}>
              <Typography variant="subtitle1" fontWeight={700} color="primary.main">
                Ghi chú duyệt
              </Typography>
              {noteRows.map((item) => {
                const value = formatValueForDisplay(item.value);
                const canCollapse = value !== 'Không có' && value.length > 220;
                const isExpanded = expandedReviewNotes[item.label] ?? false;
                const displayed = canCollapse && !isExpanded ? `${value.slice(0, 220).trim()}...` : value;
                return (
                  <Box key={item.label}>
                    <Typography variant="body2" color="text.secondary" fontWeight={500} sx={{ mb: 0.5 }}>
                      {item.label}
                    </Typography>
                    <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>
                      {displayed}
                    </Typography>
                    {canCollapse && (
                      <Button size="small" sx={{ mt: 0.45, px: 0, minWidth: 0 }} onClick={() => onToggleReviewNote(item.label)}>
                        {isExpanded ? 'Thu gọn' : 'Xem thêm'}
                      </Button>
                    )}
                  </Box>
                );
              })}
            </Stack>
          )}

          {/* Changed fields hint */}
          {norm === 'pending_review' &&
            (company.reviewContext?.type === 'admin_requested_resubmission' ||
              company.reviewContext?.type === 'profile_update_after_approved') &&
            !!company.resubmissionChangedFields?.length &&
            highlightEnabled && (
              <Typography variant="caption" color="warning.main" sx={{ display: 'block' }}>
                * Các dòng được tô nổi là phần HR đã cập nhật trong lần gửi này.
              </Typography>
            )}
        </Stack>
      </DialogContent>
      <Divider />
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose}>Đóng</Button>
      </DialogActions>
    </Dialog>
  );
}
