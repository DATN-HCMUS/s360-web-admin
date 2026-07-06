import { useAppSelector } from 'app/store/hooks';

/** Route prefix for club-manager area (`manager_clubs`) vs legacy `/admin` paths. */
export function getClubManagerAreaPrefix(role: string | null | undefined): string {
  const normalized = role?.toLowerCase().replace(/-/g, '_');
  if (normalized === 'manager_clubs' || normalized === 'managerclubs') {
    return '/club-manager';
  }
  return '/admin';
}

export function useClubManagerAreaPrefix(): string {
  const { role } = useAppSelector((state) => state.adminAuth);
  return getClubManagerAreaPrefix(role);
}
