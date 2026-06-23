export interface CreateJobFormData {
  company: string;
  title: string;
  jobIndustryId: string;
  jobFunctionId: string;
  jobExperienceLevelId: string;
  jobType: string;
  address: string;
  provinceId: string;
  salaryMin: number | '';
  salaryMax: number | '';
  currencyId: string;
  description: string;
  requirements: string;
  benefits: string;
  applicationMethod: string;
  applicationUrl: string;
  applicationEmail: string;
  deadline: string;
  publishDate: string;
}

export const INITIAL_FORM_DATA: CreateJobFormData = {
  company: '',
  title: '',
  jobIndustryId: '',
  jobFunctionId: '',
  jobExperienceLevelId: '',
  jobType: 'full_time',
  address: '',
  provinceId: '',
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
  publishDate: ''
};

export type SelectOption = { label: string; value: string };

/** Extract company name from email domain. e.g. hr@vietmap.com.vn → Vietmap */
export const extractCompanyFromEmail = (email: string): string => {
  const domain = email.split('@')[1];
  if (!domain) return '';
  const name = domain.split('.')[0];
  return name.charAt(0).toUpperCase() + name.slice(1);
};
