export const companyKeys = {
  all: ['hr', 'company'] as const,
  myCompany: () => [...companyKeys.all, 'my-company'] as const,
  industries: () => [...companyKeys.all, 'industries'] as const
};

