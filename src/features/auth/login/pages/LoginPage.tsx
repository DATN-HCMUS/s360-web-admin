import { useTranslation } from 'react-i18next';
import LoginCard from '../components/LoginCard';
import AuthWorkspaceShell from 'features/auth/components/AuthWorkspaceShell';

export default function LoginPage() {
  const { t } = useTranslation();

  return (
    <AuthWorkspaceShell
      badgeLabel={t('auth.adminPortal', 'Admin Portal')}
      title={t('auth.loginHeroTitle', 'Sign in to Student360 Control Center')}
      subtitle={t(
        'auth.loginHeroSubtitle',
        'Manage recruiting workflows, team operations, and platform-level governance in one secure workspace.'
      )}
    >
      <LoginCard />
    </AuthWorkspaceShell>
  );
}
