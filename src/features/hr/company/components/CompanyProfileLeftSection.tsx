/* eslint-disable @typescript-eslint/no-explicit-any */
import { Box, Button, Divider, Grid, InputAdornment, Stack, TextField, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  Email as EmailIcon,
  Language as LanguageIcon,
  Phone as PhoneIcon,
  LocationOn as LocationIcon,
  Description as DescriptionIcon,
  Link as LinkIcon
} from '@mui/icons-material';
import RichTextEditor from 'components/RichTextEditor';
import { SectionCard, InfoRow } from './ProfileComponents';
import { SOCIAL_FIELDS, normalizeHttpUrl } from '../model/companyProfileHelpers';
import type { CompanyProfile } from '../model/types';
import type { UpdateCompanyProfileDto } from 'features/hr/company';
import { useTranslation } from 'shared/hooks';

interface CompanyProfileLeftSectionProps {
  company: CompanyProfile;
  formData: UpdateCompanyProfileDto;
  isEditing: boolean;
  handleFieldChange: (field: keyof UpdateCompanyProfileDto, value: any) => void;
  uploadImageAndGetUrl: (file: File, target: 'logo' | 'cover' | 'editor', folder: string) => Promise<string>;
}

export default function CompanyProfileLeftSection({
  company,
  formData,
  isEditing,
  handleFieldChange,
  uploadImageAndGetUrl
}: CompanyProfileLeftSectionProps) {
  const { t } = useTranslation();

  return (
    <Stack spacing={2.5}>
      {/* About */}
      <SectionCard
        icon={<DescriptionIcon fontSize="small" />}
        title={t('companyProfile.introduction')}
        subtitle={t('companyProfile.introductionDesc')}
      >
        {isEditing ? (
          <RichTextEditor
            content={formData.description || ''}
            onChange={(html) => handleFieldChange('description', html)}
            onImageUpload={async (file) => uploadImageAndGetUrl(file, 'editor', 'company-descriptions')}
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

      {/* Contact */}
      <SectionCard icon={<EmailIcon fontSize="small" />} title={t('companyProfile.contact')} subtitle={t('companyProfile.contactDesc')}>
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
            <InfoRow icon={<PhoneIcon sx={{ fontSize: 20 }} />} label={t('companyProfile.contactPhone')} value={company.contactPhone} />
            <InfoRow icon={<LanguageIcon sx={{ fontSize: 20 }} />} label={t('companyProfile.website')} value={company.websiteUrl} link />
            <InfoRow
              icon={<LocationIcon sx={{ fontSize: 20 }} />}
              label={t('companyProfile.address')}
              value={[company.address, company.ward, company.province].filter(Boolean).join(', ')}
            />
          </Stack>
        )}
      </SectionCard>

      {/* Social Links */}
      <SectionCard
        icon={<LinkIcon fontSize="small" />}
        title={t('companyProfile.socialMedia')}
        subtitle={t('companyProfile.socialMediaDesc')}
      >
        {isEditing ? (
          <Grid container spacing={2}>
            {SOCIAL_FIELDS.map((social) => {
              const SocialIcon = social.icon;
              return (
                <Grid key={social.key} size={{ xs: 12, sm: 6 }}>
                  <TextField
                    fullWidth
                    label={social.label}
                    placeholder={social.placeholder}
                    value={(formData.socialLinks as Record<string, string> | undefined)?.[social.key] || ''}
                    onChange={(e) => handleFieldChange('socialLinks', { ...(formData.socialLinks || {}), [social.key]: e.target.value })}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SocialIcon sx={{ color: social.color, fontSize: 20 }} />
                        </InputAdornment>
                      )
                    }}
                    sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }}
                  />
                </Grid>
              );
            })}
          </Grid>
        ) : (
          <Stack direction="row" gap={1.5} flexWrap="wrap">
            {SOCIAL_FIELDS.filter((s) => !!normalizeHttpUrl(company.socialLinks?.[s.key])).length > 0 ? (
              SOCIAL_FIELDS.filter((s) => !!normalizeHttpUrl(company.socialLinks?.[s.key])).map((social) => {
                const SocialIcon = social.icon;
                const href = normalizeHttpUrl(company.socialLinks?.[social.key]);
                if (!href) return null;
                return (
                  <Button
                    key={social.key}
                    variant="outlined"
                    startIcon={<SocialIcon />}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{
                      borderRadius: 3,
                      textTransform: 'none',
                      fontWeight: 700,
                      borderColor: alpha(social.color, 0.5),
                      color: social.color,
                      bgcolor: alpha(social.color, 0.06),
                      '&:hover': { borderColor: social.color, bgcolor: alpha(social.color, 0.12) }
                    }}
                  >
                    {social.label}
                  </Button>
                );
              })
            ) : (
              <Typography variant="body2" color="text.disabled">
                {t('companyProfile.noSocialMedia', 'Chưa thêm liên kết mạng xã hội')}
              </Typography>
            )}
          </Stack>
        )}
      </SectionCard>
    </Stack>
  );
}
