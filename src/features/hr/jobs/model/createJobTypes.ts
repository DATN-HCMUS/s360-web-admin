export interface CreateJobFormData {
  company: string;
  title: string;
  jobIndustryId: string;
  jobFunctionId: string;
  jobExperienceLevelId: string;
  jobType: string;
  address: string;
  provinceId: string;
  salaryType: 'negotiable' | 'range';
  salaryMin: string;
  salaryMax: string;
  currencyId: string;
  description: string;
  requirements: string;
  benefits: string;
  applicationMethod: string;
  applicationUrl: string;
  applicationEmail: string;
  deadline: string;
  publishDate: string;
  skillIds: string[];
}

export const INITIAL_FORM_DATA: CreateJobFormData = {
  company: '',
  title: '',
  jobIndustryId: '',
  jobFunctionId: '',
  jobExperienceLevelId: '',
  jobType: '',
  address: '',
  provinceId: '',
  salaryType: 'negotiable',
  salaryMin: '',
  salaryMax: '',
  currencyId: '',
  description: '',
  requirements: '',
  benefits: '',
  applicationMethod: 'internal',
  applicationUrl: '',
  applicationEmail: '',
  deadline: '',
  publishDate: '',
  skillIds: []
};

export type SelectOption = { label: string; value: string };

/** Extract company name from email domain. e.g. hr@vietmap.com.vn → Vietmap */
export const extractCompanyFromEmail = (email: string): string => {
  const domain = email.split('@')[1];
  if (!domain) return '';
  const name = domain.split('.')[0];
  return name.charAt(0).toUpperCase() + name.slice(1);
};
