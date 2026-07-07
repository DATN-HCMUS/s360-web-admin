import { Avatar, Box, Button, Chip, Divider, Paper, Stack, Typography } from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  AttachMoney,
  BusinessCenter,
  CalendarToday,
  Email as EmailIcon,
  Language,
  Link as LinkIcon,
  LocationOn,
  OpenInNew,
  PeopleAlt,
  Phone,
  TrendingUp,
  WorkOutline
} from '@mui/icons-material';
import type { HrJobDetail } from '../model/types';
import JobInfoRow from './JobInfoRow';
import JobPublishStatusBadge from './JobPublishStatusBadge';
import { formatDate, formatLocation, formatSalary } from '../utils/formatters';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';

const JOB_TYPE_LABELS: Record<string, string> = {
  full_time: 'Toàn thời gian',
  part_time: 'Bán thời gian',
  internship: 'Thực tập',
  contract: 'Hợp đồng',
  freelance: 'Freelance',
  remote: 'Remote'
};

const APPLICATION_METHOD_LABELS: Record<string, string> = {
  external: 'Qua đường link',
  email: 'Qua email',
  internal: 'Qua nền tảng'
};

interface JobDetailSidebarProps {
  job: HrJobDetail;
}

export default function JobDetailSidebar({ job }: JobDetailSidebarProps) {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <Stack spacing={3}>
      {/* Job Info Card */}
      <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
          {t('jobDetail.sidebar.info', 'Thông tin việc làm')}
        </Typography>
        <Stack spacing={2}>
          <JobInfoRow
            icon={<WorkOutline sx={{ fontSize: 18 }} />}
            label={t('createJob.jobType')}
            value={t(`jobType.${job.jobType}`, JOB_TYPE_LABELS[job.jobType] ?? job.jobType ?? 'Không xác định')}
          />
          <Divider />
          <JobInfoRow icon={<LocationOn sx={{ fontSize: 18 }} />} label={t('fields.location', 'Địa điểm')} value={formatLocation(job)} />
          <Divider />
          <JobInfoRow icon={<AttachMoney sx={{ fontSize: 18 }} />} label={t('fields.salary', 'Mức lương')} value={formatSalary(job)} />
          <Divider />
          <JobInfoRow icon={<CalendarToday sx={{ fontSize: 18 }} />} label={t('createJob.deadline')} value={formatDate(job.deadline)} />
          <Divider />
          <Box sx={{ py: 0.5 }}>
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
              {t('jobDetail.sidebar.publishStatus', 'Trạng thái công khai')}
            </Typography>
            <JobPublishStatusBadge publishDate={job.publishDate} size="small" />
          </Box>
          {job.jobExperienceLevel && (
            <>
              <Divider />
              <JobInfoRow icon={<TrendingUp sx={{ fontSize: 18 }} />} label={t('fields.experience', 'Kinh nghiệm')} value={job.jobExperienceLevel.name} />
            </>
          )}
          {job.jobIndustry && (
            <>
              <Divider />
              <JobInfoRow icon={<BusinessCenter sx={{ fontSize: 18 }} />} label={t('fields.industry', 'Ngành nghề')} value={job.jobIndustry.name} />
            </>
          )}
          {job.jobFunction && (
            <>
              <Divider />
              <JobInfoRow
                icon={<WorkOutline sx={{ fontSize: 18 }} />}
                label={t('hr.interviews.detail.function', 'Chức năng')}
                value={job.jobFunction.name}
              />
            </>
          )}
        </Stack>
      </Paper>

      {/* Skills Card */}
      {job.skills && job.skills.length > 0 && (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
            {t('jobDetail.sidebar.skills', 'Kỹ năng yêu cầu')}
          </Typography>
          <Stack direction="row" flexWrap="wrap" gap={1}>
            {job.skills.map((skill) => (
              <Chip
                key={skill.id}
                label={skill.name}
                size="small"
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.08),
                  color: 'primary.main',
                  fontWeight: 600,
                  fontSize: '0.75rem'
                }}
              />
            ))}
          </Stack>
        </Paper>
      )}

      {/* Application Method Card */}
      <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
          {t('jobDetail.sidebar.applicationMethod', 'Cách ứng tuyển')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
          {t(`applicationMethod.${job.applicationMethod}`, APPLICATION_METHOD_LABELS[job.applicationMethod] ?? job.applicationMethod)}
        </Typography>
        {job.applicationUrl && (
          <Button
            variant="outlined"
            size="small"
            fullWidth
            startIcon={<LinkIcon />}
            endIcon={<OpenInNew sx={{ fontSize: 14 }} />}
            href={job.applicationUrl}
            target="_blank"
            rel="noopener noreferrer"
            sx={{ textTransform: 'none', borderRadius: 2, fontWeight: 600, justifyContent: 'flex-start' }}
          >
            {t('jobDetail.sidebar.applicationLink', 'Đường link ứng tuyển')}
          </Button>
        )}
        {job.applicationEmail && (
          <Button
            variant="outlined"
            size="small"
            fullWidth
            startIcon={<EmailIcon />}
            href={`mailto:${job.applicationEmail}`}
            sx={{
              textTransform: 'none',
              borderRadius: 2,
              fontWeight: 600,
              justifyContent: 'flex-start',
              mt: job.applicationUrl ? 1 : 0
            }}
          >
            {job.applicationEmail}
          </Button>
        )}
      </Paper>

      {/* Company Card */}
      {job.company && (
        <Paper elevation={0} sx={{ p: 3, borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
            {t('jobDetail.sidebar.aboutCompany', 'Về công ty')}
          </Typography>
          <Stack
            component={RouterLink}
            to="/hr/profile"
            direction="row"
            spacing={1.5}
            alignItems="center"
            sx={{
              mb: 1.5,
              textDecoration: 'none',
              color: 'inherit',
              '&:hover .company-name': { color: 'primary.main', transition: 'color 0.15s' }
            }}
          >
            <Avatar
              src={job.company.logoUrl}
              alt={job.company.name}
              variant="rounded"
              sx={{ width: 40, height: 40, borderRadius: 1.5, border: '1px solid', borderColor: 'divider' }}
            >
              {job.company.name?.charAt(0)}
            </Avatar>
            <Box>
              <Typography variant="body1" fontWeight={700} className="company-name">
                {job.company.name}
              </Typography>
              {job.company.jobIndustry && (
                <Typography variant="caption" color="text.secondary">
                  {job.company.jobIndustry}
                </Typography>
              )}
            </Box>
          </Stack>
          {job.company.description && (
            <Box
              sx={{
                mb: 1.5,
                fontSize: '0.875rem',
                color: 'text.secondary',
                display: '-webkit-box',
                WebkitLineClamp: 3,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                '& *': { margin: 0 }
              }}
              dangerouslySetInnerHTML={{ __html: job.company.description }}
            />
          )}
          <Stack spacing={1}>
            {job.company.employeeCount && (
              <Stack direction="row" spacing={1} alignItems="center">
                <PeopleAlt sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {t('jobDetail.sidebar.employeesCount', '{{count}} nhân viên', { count: Number(job.company.employeeCount) || 0 })}
                </Typography>
              </Stack>
            )}
            {job.company.websiteUrl && (
              <Stack direction="row" spacing={1} alignItems="center">
                <Language sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography
                  variant="body2"
                  component="a"
                  href={job.company.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ color: 'primary.main', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                >
                  {job.company.websiteUrl}
                </Typography>
              </Stack>
            )}
            {job.company.contactEmail && (
              <Stack direction="row" spacing={1} alignItems="center">
                <EmailIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {job.company.contactEmail}
                </Typography>
              </Stack>
            )}
            {job.company.contactPhone && (
              <Stack direction="row" spacing={1} alignItems="center">
                <Phone sx={{ fontSize: 16, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {job.company.contactPhone}
                </Typography>
              </Stack>
            )}
          </Stack>
        </Paper>
      )}
    </Stack>
  );
}
