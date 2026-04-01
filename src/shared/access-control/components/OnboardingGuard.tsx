import { CircularProgress, Stack } from '@mui/material';
import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useOnboardingStatus } from 'features/hr/onboarding';

interface OnboardingGuardProps {
  children: ReactNode;
}

export default function OnboardingGuard({ children }: OnboardingGuardProps) {
  const { data: onboardingStatus, isLoading } = useOnboardingStatus();
  const location = useLocation();
  const isCompanyProfileRoute = location.pathname.startsWith('/hr/company') || location.pathname.startsWith('/hr/profile');
  const portalStatus = onboardingStatus?.portalStatus?.toLowerCase() ?? null;
  const companyStatus = onboardingStatus?.companyStatus?.toLowerCase() ?? null;
  const isApproved = companyStatus === 'approved' && portalStatus === 'active';
  const isOwnerOnboarding = portalStatus === 'onboarding_only';

  if (isLoading) {
    return (
      <Stack sx={{ minHeight: '100vh' }} alignItems="center" justifyContent="center">
        <CircularProgress />
      </Stack>
    );
  }

  if (onboardingStatus?.isLinked === false) {
    return <Navigate to="/onboarding" replace />;
  }

  if (!isApproved && !(isCompanyProfileRoute && isOwnerOnboarding)) {
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
}
