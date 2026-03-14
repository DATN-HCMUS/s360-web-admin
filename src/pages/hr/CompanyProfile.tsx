import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Avatar,
  IconButton,
  TextField,
  Button,
  Divider,
  Chip,
  Stack,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Skeleton,
  Alert,
  Snackbar,
  Tooltip,
  InputAdornment
} from '@mui/material';
import Grid from '@mui/material/Grid';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Edit as EditIcon,
  Save as SaveIcon,
  Close as CloseIcon,
  CameraAlt as CameraIcon,
  Business as BusinessIcon,
  Language as LanguageIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  People as PeopleIcon,
  CalendarMonth as CalendarIcon,
  Facebook as FacebookIcon,
  LinkedIn as LinkedInIcon,
  Verified as VerifiedIcon,
  WorkOutline as WorkIcon,
  Description as DescriptionIcon,
  Link as LinkIcon
} from '@mui/icons-material';
import MainCard from 'components/cards/MainCard';
import { gridSpacing } from 'config/constants';
import {
  useMyCompany,
  useUpdateCompanyProfile,
  useJobIndustries,
  EMPLOYEE_COUNT_OPTIONS,
  type UpdateCompanyProfileDto
} from 'services/companyService';
import RichTextEditor from 'components/RichTextEditor';

import { SectionCard, InfoRow, StatChip } from './components/ProfileComponents';
import { useTranslation } from 'hooks/useTranslation';

// ==============================|| COMPANY PROFILE PAGE ||============================== //

const CompanyProfilePage = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const { data: company, isLoading, error } = useMyCompany();
  const updateMutation = useUpdateCompanyProfile();
  const { data: industries = [] } = useJobIndustries();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<UpdateCompanyProfileDto>({});
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({
    open: false,
    message: '',
    severity: 'success'
  });

  // Populate form when data loaded
  useEffect(() => {
    if (company) {
      setFormData({
        name: company.name,
        description: company.description || '',
        logoUrl: company.logoUrl || '',
        coverUrl: company.coverUrl || '',
        contactEmail: company.contactEmail || '',
        contactPhone: company.contactPhone || '',
        websiteUrl: company.websiteUrl || '',
        address: company.address || '',
        jobIndustryId: company.jobIndustry?.id || '',
        employeeCount: company.employeeCount || '',
        workingDays: company.workingDays || '',
        facebookUrl: company.facebookUrl || '',
        linkedinUrl: company.linkedinUrl || ''
      });
    }
  }, [company]);

  const handleFieldChange = useCallback((field: keyof UpdateCompanyProfileDto, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSave = async () => {
    try {
      await updateMutation.mutateAsync(formData);
      setIsEditing(false);
      setSnackbar({ open: true, message: t('companyProfile.notify.success'), severity: 'success' });
    } catch {
      setSnackbar({ open: true, message: t('companyProfile.notify.error'), severity: 'error' });
    }
  };

  const handleCancel = () => {
    if (company) {
      setFormData({
        name: company.name,
        description: company.description || '',
        logoUrl: company.logoUrl || '',
        coverUrl: company.coverUrl || '',
        contactEmail: company.contactEmail || '',
        contactPhone: company.contactPhone || '',
        websiteUrl: company.websiteUrl || '',
        address: company.address || '',
        jobIndustryId: company.jobIndustry?.id || '',
        employeeCount: company.employeeCount || '',
        workingDays: company.workingDays || '',
        facebookUrl: company.facebookUrl || '',
        linkedinUrl: company.linkedinUrl || ''
      });
    }
    setIsEditing(false);
  };

  // ── Loading State ──
  if (isLoading) {
    return (
      <Grid container spacing={gridSpacing}>
        <Grid size={12}>
          <Skeleton variant="rounded" height={240} sx={{ borderRadius: 4 }} />
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <Skeleton variant="rounded" height={300} sx={{ borderRadius: 4 }} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Skeleton variant="rounded" height={300} sx={{ borderRadius: 4 }} />
        </Grid>
      </Grid>
    );
  }

  // ── Error State ──
  if (error || !company) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <BusinessIcon sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }} />
        <Typography variant="h4" gutterBottom>
          {t('companyProfile.notFound')}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {t('companyProfile.notFoundDesc')}
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {/* ══════════ HEADER — Banner + Logo ══════════ */}
      <MainCard
        content={false}
        sx={{
          borderRadius: 4,
          overflow: 'hidden',
          mb: gridSpacing,
          border: '1px solid',
          borderColor: 'divider'
        }}
      >
        {/* Banner / Cover */}
        <Box
          sx={{
            height: { xs: 160, sm: 200, md: 240 },
            background: (isEditing ? formData.coverUrl : company.coverUrl)
              ? `url(${isEditing ? formData.coverUrl : company.coverUrl}) center/cover no-repeat`
              : `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.85)} 0%, ${alpha(theme.palette.secondary.main, 0.65)} 50%, ${alpha(theme.palette.primary.dark, 0.9)} 100%)`,
            position: 'relative',
            '&::after': {
              content: '""',
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '60%',
              background: 'linear-gradient(to top, rgba(0,0,0,0.25), transparent)'
            }
          }}
        >
          {/* Decorative pattern overlay */}
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              opacity: 0.07,
              backgroundImage: `radial-gradient(circle at 25% 25%, white 1px, transparent 1px), radial-gradient(circle at 75% 75%, white 1px, transparent 1px)`,
              backgroundSize: '40px 40px'
            }}
          />

          {/* Edit Banner Button — upload tạm disabled */}
          {isEditing && (
            <Tooltip title={t('companyProfile.changeCoverSoon')}>
              <span>
                <IconButton
                  disabled
                  sx={{
                    position: 'absolute',
                    top: 16,
                    right: 16,
                    zIndex: 2,
                    bgcolor: alpha(theme.palette.common.black, 0.4),
                    backdropFilter: 'blur(8px)',
                    color: 'common.white',
                    '&:hover': { bgcolor: alpha(theme.palette.common.black, 0.6) }
                  }}
                >
                  <CameraIcon />
                </IconButton>
              </span>
            </Tooltip>
          )}
        </Box>

        {/* Profile Info Bar */}
        <Box sx={{ px: { xs: 2.5, sm: 4 }, pb: 3, mt: -6, position: 'relative', zIndex: 1 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'center', sm: 'flex-end' }} gap={2.5}>
            {/* Avatar / Logo */}
            <Box sx={{ position: 'relative' }}>
              <Avatar
                src={(isEditing ? formData.logoUrl : company.logoUrl) || undefined}
                sx={{
                  width: { xs: 96, sm: 112 },
                  height: { xs: 96, sm: 112 },
                  border: '4px solid',
                  borderColor: 'background.paper',
                  bgcolor: 'grey.100',
                  fontSize: 42,
                  fontWeight: 800,
                  marginTop: 2,
                  color: 'primary.main',
                  boxShadow: `0 4px 20px ${alpha(theme.palette.common.black, 0.12)}`
                }}
              >
                {company.name?.charAt(0).toUpperCase()}
              </Avatar>
              {company.isVerified && (
                <Tooltip title={t('companyProfile.verifiedCompany')}>
                  <VerifiedIcon
                    sx={{
                      position: 'absolute',
                      bottom: 4,
                      right: -2,
                      fontSize: 28,
                      color: 'primary.main',
                      bgcolor: 'background.paper',
                      borderRadius: '50%'
                    }}
                  />
                </Tooltip>
              )}
              {isEditing && (
                <Tooltip title={t('companyProfile.changeLogoSoon')}>
                  <span>
                    <IconButton
                      disabled
                      size="small"
                      sx={{
                        position: 'absolute',
                        bottom: 0,
                        right: 0,
                        bgcolor: 'primary.main',
                        color: 'common.white',
                        width: 32,
                        height: 32,
                        '&:hover': { bgcolor: 'primary.dark' }
                      }}
                    >
                      <CameraIcon sx={{ fontSize: 16 }} />
                    </IconButton>
                  </span>
                </Tooltip>
              )}
            </Box>

            {/* Company Name + Industry */}
            <Box sx={{ flex: 1, textAlign: { xs: 'center', sm: 'left' }, mb: { xs: 0, sm: 1 } }}>
              <Stack direction="row" alignItems="center" gap={1} justifyContent={{ xs: 'center', sm: 'flex-start' }}>
                <Typography variant="h3" fontWeight={800} lineHeight={1.2}>
                  {company.name}
                </Typography>
              </Stack>
              {company.jobIndustry && (
                <Chip
                  label={company.jobIndustry.name}
                  size="small"
                  sx={{
                    mt: 1,
                    fontWeight: 600,
                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                    color: 'primary.main',
                    borderRadius: 2,
                    height: 28
                  }}
                />
              )}
            </Box>

            {/* Action Buttons */}
            <Stack direction="row" gap={1.5} sx={{ mb: { xs: 0, sm: 1 } }}>
              {isEditing ? (
                <>
                  <Button
                    variant="outlined"
                    color="inherit"
                    startIcon={<CloseIcon />}
                    onClick={handleCancel}
                    sx={{ borderRadius: 3, textTransform: 'none', fontWeight: 600, px: 3 }}
                  >
                    {t('common.cancel')}
                  </Button>
                  <Button
                    variant="contained"
                    startIcon={<SaveIcon />}
                    onClick={handleSave}
                    disabled={updateMutation.isPending}
                    sx={{
                      borderRadius: 3,
                      textTransform: 'none',
                      fontWeight: 600,
                      px: 3,
                      boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.4)}`
                    }}
                  >
                    {updateMutation.isPending ? t('common.saving') : t('companyProfile.saveChanges')}
                  </Button>
                </>
              ) : (
                <Button
                  variant="contained"
                  startIcon={<EditIcon />}
                  onClick={() => setIsEditing(true)}
                  sx={{
                    borderRadius: 3,
                    textTransform: 'none',
                    fontWeight: 600,
                    px: 3,
                    boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.4)}`
                  }}
                >
                  {t('companyProfile.editProfile')}
                </Button>
              )}
            </Stack>
          </Stack>

          {/* Stats Row */}
          <Stack direction="row" gap={2} sx={{ mt: 3 }} flexWrap="wrap">
            <StatChip icon={<PeopleIcon fontSize="small" />} label={t('companyProfile.followers')} value={company.followerCount} />
            {company.employeeCount && (
              <StatChip
                icon={<WorkIcon fontSize="small" />}
                label={t('companyProfile.companySize')}
                value={company.employeeCount}
                color={theme.palette.secondary.main}
              />
            )}
            <StatChip
              icon={<CalendarIcon fontSize="small" />}
              label={t('companyProfile.joinDate')}
              value={new Date(company.createdAt).toLocaleDateString('vi-VN', { month: 'short', year: 'numeric' })}
              color={theme.palette.success.main}
            />
          </Stack>
        </Box>
      </MainCard>

      {/* ══════════ BODY — Two-column layout ══════════ */}
      <Grid container spacing={gridSpacing}>
        {/* ── LEFT COLUMN ── */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={gridSpacing}>
            {/* About Section */}
            <SectionCard
              icon={<DescriptionIcon fontSize="small" />}
              title={t('companyProfile.introduction')}
              subtitle={t('companyProfile.introductionDesc')}
            >
              {isEditing ? (
                <RichTextEditor
                  content={formData.description || ''}
                  onChange={(html) => handleFieldChange('description', html)}
                  placeholder={t('companyProfile.descriptionPlaceholder')}
                  minHeight={200}
                  maxHeight={500}
                />
              ) : company.description ? (
                <Box
                  sx={{
                    lineHeight: 1.8,
                    color: 'text.secondary',
                    '& p': { mb: 1.5 },
                    '& h2': { fontSize: '1.3rem', fontWeight: 700, mt: 2, mb: 1, color: 'text.primary' },
                    '& h3': { fontSize: '1.1rem', fontWeight: 600, mt: 1.5, mb: 0.75, color: 'text.primary' },
                    '& ul, & ol': { pl: 3, mb: 1.5 },
                    '& a': { color: 'primary.main', textDecoration: 'underline' },
                    '& img': { maxWidth: '100%', borderRadius: 2, my: 1 },
                    '& blockquote': {
                      borderLeft: '3px solid',
                      borderColor: 'primary.main',
                      pl: 2,
                      ml: 0,
                      fontStyle: 'italic',
                      color: 'text.disabled'
                    }
                  }}
                  dangerouslySetInnerHTML={{ __html: company.description }}
                />
              ) : (
                <Typography variant="body1" color="text.disabled">
                  {t('companyProfile.noDescription')}
                </Typography>
              )}
            </SectionCard>

            {/* Contact Information Section */}
            <SectionCard
              icon={<EmailIcon fontSize="small" />}
              title={t('companyProfile.contact')}
              subtitle={t('companyProfile.contactDesc')}
            >
              {isEditing ? (
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label={t('companyProfile.contactEmail')}
                      value={formData.contactEmail || ''}
                      onChange={(e) => handleFieldChange('contactEmail', e.target.value)}
                      type="email"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <EmailIcon sx={{ color: 'text.disabled', fontSize: 20 }} />
                          </InputAdornment>
                        )
                      }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label={t('companyProfile.contactPhone')}
                      value={formData.contactPhone || ''}
                      onChange={(e) => handleFieldChange('contactPhone', e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <PhoneIcon sx={{ color: 'text.disabled', fontSize: 20 }} />
                          </InputAdornment>
                        )
                      }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label={t('companyProfile.website')}
                      value={formData.websiteUrl || ''}
                      onChange={(e) => handleFieldChange('websiteUrl', e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LanguageIcon sx={{ color: 'text.disabled', fontSize: 20 }} />
                          </InputAdornment>
                        )
                      }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      label={t('companyProfile.address')}
                      value={formData.address || ''}
                      onChange={(e) => handleFieldChange('address', e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LocationIcon sx={{ color: 'text.disabled', fontSize: 20 }} />
                          </InputAdornment>
                        )
                      }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />
                  </Grid>
                </Grid>
              ) : (
                <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
                  <InfoRow
                    icon={<EmailIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.contactEmail')}
                    value={company.contactEmail}
                    link
                  />
                  <InfoRow
                    icon={<PhoneIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.contactPhone')}
                    value={company.contactPhone}
                  />
                  <InfoRow
                    icon={<LanguageIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.website')}
                    value={company.websiteUrl}
                    link
                  />
                  <InfoRow
                    icon={<LocationIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.address')}
                    value={[company.address, company.ward, company.province].filter(Boolean).join(', ')}
                  />
                </Stack>
              )}
            </SectionCard>

            {/* Social Links Section */}
            <SectionCard
              icon={<LinkIcon fontSize="small" />}
              title={t('companyProfile.socialMedia')}
              subtitle={t('companyProfile.socialMediaDesc')}
            >
              {isEditing ? (
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="Facebook"
                      value={formData.facebookUrl || ''}
                      onChange={(e) => handleFieldChange('facebookUrl', e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <FacebookIcon sx={{ color: alpha('#1877F2', 1), fontSize: 20 }} />
                          </InputAdornment>
                        )
                      }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TextField
                      fullWidth
                      label="LinkedIn"
                      value={formData.linkedinUrl || ''}
                      onChange={(e) => handleFieldChange('linkedinUrl', e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <LinkedInIcon sx={{ color: alpha('#0A66C2', 1), fontSize: 20 }} />
                          </InputAdornment>
                        )
                      }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                    />
                  </Grid>
                </Grid>
              ) : (
                <Stack direction="row" gap={2} flexWrap="wrap">
                  {company.facebookUrl ? (
                    <Button
                      variant="outlined"
                      startIcon={<FacebookIcon />}
                      href={company.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        borderRadius: 3,
                        textTransform: 'none',
                        fontWeight: 600,
                        borderColor: alpha('#1877F2', 0.9),
                        color: alpha('#1877F2', 0.9),
                        '&:hover': { bgcolor: alpha('#1877F2', 0.06), borderColor: '#1877F2' }
                      }}
                    >
                      Facebook
                    </Button>
                  ) : (
                    <Typography variant="body2" color="text.disabled">
                      {t('companyProfile.noFacebook')}
                    </Typography>
                  )}
                  {company.linkedinUrl ? (
                    <Button
                      variant="outlined"
                      startIcon={<LinkedInIcon />}
                      href={company.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        borderRadius: 3,
                        textTransform: 'none',
                        fontWeight: 600,
                        borderColor: alpha('#0A66C2', 0.9),
                        color: alpha('#0A66C2', 0.9),
                        '&:hover': { bgcolor: alpha('#0A66C2', 0.06), borderColor: '#0A66C2' }
                      }}
                    >
                      LinkedIn
                    </Button>
                  ) : (
                    <Typography variant="body2" color="text.disabled">
                      {t('companyProfile.noLinkedin')}
                    </Typography>
                  )}
                </Stack>
              )}
            </SectionCard>
          </Stack>
        </Grid>

        {/* ── RIGHT COLUMN ── */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={gridSpacing}>
            {/* Company Details Section */}
            <SectionCard
              icon={<BusinessIcon fontSize="small" />}
              title={t('companyProfile.companyInfo')}
              subtitle={t('companyProfile.companyInfoDesc')}
            >
              {isEditing ? (
                <Stack spacing={2.5}>
                  <TextField
                    fullWidth
                    label={t('companyProfile.companyName')}
                    value={formData.name || ''}
                    onChange={(e) => handleFieldChange('name', e.target.value)}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  />
                  <FormControl fullWidth>
                    <InputLabel id="industry-label">{t('companyProfile.industry')}</InputLabel>
                    <Select
                      labelId="industry-label"
                      value={formData.jobIndustryId || ''}
                      onChange={(e) => handleFieldChange('jobIndustryId', e.target.value)}
                      label={t('companyProfile.industry')}
                      sx={{ borderRadius: 3 }}
                    >
                      {industries.map((ind) => (
                        <MenuItem key={ind.id} value={ind.id}>
                          {ind.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <FormControl fullWidth>
                    <InputLabel id="emp-count-label">{t('companyProfile.employeeCount')}</InputLabel>
                    <Select
                      labelId="emp-count-label"
                      value={formData.employeeCount || ''}
                      onChange={(e) => handleFieldChange('employeeCount', e.target.value)}
                      label={t('companyProfile.employeeCount')}
                      sx={{ borderRadius: 3 }}
                    >
                      {EMPLOYEE_COUNT_OPTIONS.map((opt) => (
                        <MenuItem key={opt} value={opt}>
                          {opt} {t('companyProfile.employees')}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <TextField
                    fullWidth
                    label={t('companyProfile.workingDays')}
                    value={formData.workingDays || ''}
                    onChange={(e) => handleFieldChange('workingDays', e.target.value)}
                    placeholder={t('companyProfile.workingDaysPlaceholder')}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  />
                </Stack>
              ) : (
                <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
                  <InfoRow icon={<BusinessIcon sx={{ fontSize: 20 }} />} label={t('companyProfile.companyName')} value={company.name} />
                  <InfoRow
                    icon={<WorkIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.industry')}
                    value={company.jobIndustry?.name}
                  />
                  <InfoRow
                    icon={<PeopleIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.companySize')}
                    value={company.employeeCount ? `${company.employeeCount} ${t('companyProfile.employees')}` : null}
                  />
                  <InfoRow
                    icon={<CalendarIcon sx={{ fontSize: 20 }} />}
                    label={t('companyProfile.workingDays')}
                    value={company.workingDays}
                  />
                </Stack>
              )}
            </SectionCard>
          </Stack>
        </Grid>
      </Grid>

      {/* Snackbar Notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setSnackbar((prev) => ({ ...prev, open: false }))}
          severity={snackbar.severity}
          variant="filled"
          sx={{ borderRadius: 3, fontWeight: 600 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default CompanyProfilePage;
