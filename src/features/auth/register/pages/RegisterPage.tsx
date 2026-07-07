import { useTranslation } from 'shared/hooks';
import RegisterCard from '../components/RegisterCard';
import AuthWorkspaceShell from 'features/auth/components/AuthWorkspaceShell';

export default function RegisterPage() {
  const { t } = useTranslation();

  return (
    <AuthWorkspaceShell
      badgeLabel={t('auth.adminPortal', 'Admin Portal')}
      title={t('auth.registerHeroTitle', 'Create your HR workspace access')}
      subtitle={t(
        'auth.registerHeroSubtitle',
        'Provision a secure HR operator account to manage jobs, candidates, and hiring operations at scale.'
      )}
    >
      <RegisterCard />
    </AuthWorkspaceShell>
  );
}
