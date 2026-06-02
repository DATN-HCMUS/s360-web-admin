import { Box, Paper, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import { useTranslation } from 'shared/hooks';
import { formatPublishDateForDisplay } from '../utils/publishDateUtils';
import type { CreateJobFormData, SelectOption } from '../model/createJobTypes';

interface CreateJobStep3Props {
  formData: CreateJobFormData;
  industries: SelectOption[];
  jobFunctions: SelectOption[];
  provinces: SelectOption[];
  currencies: SelectOption[];
  getIndustryLabel: (v: string) => string;
  getFunctionLabel: (v: string) => string;
  getProvinceLabel: (v: string) => string;
}

export default function CreateJobStep3({
  formData,
  currencies,
  getIndustryLabel,
  getFunctionLabel,
  getProvinceLabel
}: CreateJobStep3Props) {
  const theme = useTheme();
  const { t } = useTranslation();

  return (
    <Stack spacing={2} sx={{ mt: 1 }}>
      <Typography variant="subtitle1" fontWeight={600}>
        {t('createJob.reviewBeforeSubmit')}
      </Typography>

      <Box
        sx={{
          p: 2,
          borderRadius: 1.5,
          bgcolor: formData.publishDate ? alpha(theme.palette.info.main, 0.1) : alpha(theme.palette.success.main, 0.1),
          border: '1px solid',
          borderColor: formData.publishDate ? theme.palette.info.light : theme.palette.success.light
        }}
      >
        {formData.publishDate ? (
          <Typography variant="caption" sx={{ color: 'info.dark', lineHeight: 1.6, display: 'block' }}>
            <strong>📅 Tạo &amp; Lên lịch đăng:</strong> Tin tuyển dụng sẽ được tạo và lưu vào hệ thống. Tin sẽ ẩn và chỉ hiển
            thị trên bảng tin công khai bắt đầu từ ngày lên lịch đăng.
          </Typography>
        ) : (
          <Typography variant="caption" sx={{ color: 'success.dark', lineHeight: 1.6, display: 'block' }}>
            <strong>✓ Đăng tin ngay:</strong> Tin tuyển dụng sẽ được tạo và đăng ngay lên bảng tin công khai để ứng viên tìm thấy.
          </Typography>
        )}
      </Box>

      <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
        <Stack spacing={1.5}>
          <Box>
            <Typography variant="caption" color="text.secondary">{t('createJob.company')}</Typography>
            <Typography variant="body2">{formData.company}</Typography>
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">{t('createJob.jobTitle')}</Typography>
            <Typography variant="body1" fontWeight={600}>{formData.title}</Typography>
          </Box>
          <Stack direction="row" spacing={4}>
            <Box>
              <Typography variant="caption" color="text.secondary">Ngành nghề</Typography>
              <Typography variant="body2">
                {getIndustryLabel(formData.jobIndustryId)} • {getFunctionLabel(formData.jobFunctionId)}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">{t('createJob.province')}</Typography>
              <Typography variant="body2">{getProvinceLabel(formData.provinceId)}</Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={4}>
            <Box>
              <Typography variant="caption" color="text.secondary">
                {t('createJob.salaryMin')} - {t('createJob.salaryMax')}
              </Typography>
              <Typography variant="body2">
                {formData.salaryMin}–{formData.salaryMax}{' '}
                {currencies.find((c) => c.value === formData.currencyId)?.label ?? ''}
              </Typography>
            </Box>
            <Box>
              <Typography variant="caption" color="text.secondary">{t('createJob.deadline')}</Typography>
              <Typography variant="body2">{formData.deadline}</Typography>
            </Box>
          </Stack>
          <Stack direction="row" spacing={4}>
            <Box>
              <Typography variant="caption" color="text.secondary">Ngày &amp; giờ đăng tin</Typography>
              <Typography variant="body2">{formatPublishDateForDisplay(formData.publishDate)}</Typography>
            </Box>
          </Stack>
          <Box>
            <Typography variant="caption" color="text.secondary">{t('createJob.description')}</Typography>
            <Box sx={{ '& p': { m: 0 }, fontSize: '0.875rem' }} dangerouslySetInnerHTML={{ __html: formData.description }} />
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">{t('createJob.requirements')}</Typography>
            <Box sx={{ '& p': { m: 0 }, fontSize: '0.875rem' }} dangerouslySetInnerHTML={{ __html: formData.requirements }} />
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary">Quyền lợi</Typography>
            <Box sx={{ '& p': { m: 0 }, fontSize: '0.875rem' }} dangerouslySetInnerHTML={{ __html: formData.benefits }} />
          </Box>
        </Stack>
      </Paper>
    </Stack>
  );
}
