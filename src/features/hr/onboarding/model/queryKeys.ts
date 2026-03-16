export const onboardingKeys = {
  status: () => ['onboarding', 'status'] as const,
  companies: (search?: string) => ['onboarding', 'companies', search ?? ''] as const
};

