export const onboardingKeys = {
  status: () => ['onboarding', 'status'] as const,
  companies: (search?: string) => ['onboarding', 'companies', search ?? ''] as const,
  reviewHistory: () => ['onboarding', 'review-history'] as const
};
