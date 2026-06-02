/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
} from '@mui/material';
import {
  Business as BusinessIcon,
  Language as LanguageIcon,
  Email as EmailIcon,
  People as PeopleIcon,
  CalendarMonth as CalendarIcon,
  Description as DescriptionIcon,
  Link as LinkIcon,
  WorkOutline as WorkIcon,
  Verified as VerifiedIcon,
} from '@mui/icons-material';
import { EMPLOYEE_COUNT_OPTIONS } from 'features/hr/company';
import type { UpdateCompanyProfileDto } from 'features/hr/company';
import type { CompanyProfile } from '../model/types';
import { SectionCard, InfoRow } from './ProfileComponents';
import { useTranslation } from 'shared/hooks';

interface JobIndustry { id: string; name: string; }

interface CompanyProfileRightSectionProps {
  company: CompanyProfile;
  formData: UpdateCompanyProfileDto;
  isEditing: boolean;
  industries: JobIndustry[];
  verificationStatusLabel: string;
  handleFieldChange: (field: keyof UpdateCompanyProfileDto, value: any) => void;
}

export default function CompanyProfileRightSection({
  company,
  formData,
  isEditing,
  industries,
  verificationStatusLabel,
  handleFieldChange,
}: CompanyProfileRightSectionProps) {
  const { t } = useTranslation();
  const legalDocs = (formData.legalDocs ?? {}) as Record<string, string>;
  const legalDocsView = (company.legalDocs ?? {}) as Record<string, string>;

  return (
    <Stack spacing={2.5}>
      {/* Company Info */}
      <SectionCard icon={<BusinessIcon fontSize="small" />} title={t('companyProfile.companyInfo')} subtitle={t('companyProfile.companyInfoDesc')}>
        {isEditing ? (
          <Stack spacing={2.5}>
            <TextField fullWidth label={t('companyProfile.companyName')} value={formData.name || ''} onChange={(e) => handleFieldChange('name', e.target.value)} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }} />
            <FormControl fullWidth>
              <InputLabel id="industry-label">{t('companyProfile.industry')}</InputLabel>
              <Select labelId="industry-label" value={formData.jobIndustryId || ''} onChange={(e) => handleFieldChange('jobIndustryId', e.target.value)} label={t('companyProfile.industry')} sx={{ borderRadius: 3 }}>
                {industries.map((ind) => <MenuItem key={ind.id} value={ind.id}>{ind.name}</MenuItem>)}
              </Select>
            </FormControl>
            <FormControl fullWidth>
              <InputLabel id="emp-count-label">{t('companyProfile.employeeCount')}</InputLabel>
              <Select labelId="emp-count-label" value={formData.employeeCount || ''} onChange={(e) => handleFieldChange('employeeCount', e.target.value)} label={t('companyProfile.employeeCount')} sx={{ borderRadius: 3 }}>
                {EMPLOYEE_COUNT_OPTIONS.map((opt) => <MenuItem key={opt} value={opt}>{opt} {t('companyProfile.employees')}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField fullWidth label={t('companyProfile.primaryDomain', 'Tên miền email chính')} value={formData.primaryDomain || ''} onChange={(e) => handleFieldChange('primaryDomain', e.target.value)} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }} />
            <TextField fullWidth label={t('companyProfile.workingDays')} value={formData.workingDays || ''} onChange={(e) => handleFieldChange('workingDays', e.target.value)} placeholder={t('companyProfile.workingDaysPlaceholder')} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }} />
          </Stack>
        ) : (
          <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
            <InfoRow icon={<BusinessIcon sx={{ fontSize: 20 }} />} label={t('companyProfile.companyName')} value={company.name} />
            <InfoRow icon={<WorkIcon sx={{ fontSize: 20 }} />} label={t('companyProfile.industry')} value={company.jobIndustry?.name} />
            <InfoRow icon={<VerifiedIcon sx={{ fontSize: 20 }} />} label={t('companyProfile.verificationStatus', 'Trạng thái xác minh')} value={verificationStatusLabel} />
            <InfoRow icon={<LinkIcon sx={{ fontSize: 20 }} />} label={t('companyProfile.primaryDomain', 'Tên miền email chính')} value={company.primaryDomain} />
            <InfoRow icon={<PeopleIcon sx={{ fontSize: 20 }} />} label={t('companyProfile.companySize')} value={company.employeeCount ? `${company.employeeCount} ${t('companyProfile.employees')}` : null} />
            <InfoRow icon={<CalendarIcon sx={{ fontSize: 20 }} />} label={t('companyProfile.workingDays')} value={company.workingDays} />
          </Stack>
        )}
      </SectionCard>

      {/* Legal Docs */}
      <SectionCard icon={<DescriptionIcon fontSize="small" />} title={t('companyProfile.legalDocs', 'Hồ sơ pháp lý')} subtitle={t('companyProfile.legalDocsDesc', 'Cung cấp giấy phép kinh doanh và mã số thuế để xác minh.')}>
        {isEditing ? (
          <Stack spacing={2.5}>
            <TextField fullWidth label={t('companyProfile.taxCode', 'Mã số thuế')} value={legalDocs.tax_code || ''} onChange={(e) => handleFieldChange('legalDocs', { ...legalDocs, tax_code: e.target.value })} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }} />
            <TextField fullWidth label={t('companyProfile.businessLicense', 'URL giấy phép kinh doanh')} value={legalDocs.business_license_url || ''} onChange={(e) => handleFieldChange('legalDocs', { ...legalDocs, business_license_url: e.target.value })} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 3 } }} />
          </Stack>
        ) : (
          <Stack divider={<Divider sx={{ borderStyle: 'dashed' }} />}>
            <InfoRow icon={<DescriptionIcon sx={{ fontSize: 20 }} />} label={t('companyProfile.taxCode', 'Mã số thuế')} value={legalDocsView.tax_code} />
            <InfoRow icon={<LinkIcon sx={{ fontSize: 20 }} />} label={t('companyProfile.businessLicense', 'URL giấy phép kinh doanh')} value={legalDocsView.business_license_url} link />
          </Stack>
        )}
      </SectionCard>
    </Stack>
  );
}
