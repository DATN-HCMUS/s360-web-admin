/* eslint-disable @typescript-eslint/no-explicit-any */
import { jwtDecode } from 'jwt-decode';
import { useAppSelector } from 'app/store/hooks';

export interface CurrentAdminUser {
  id?: string;
  userId?: string;
  name?: string;
  email?: string;
  role?: string;
  companyId?: string;
  organizationId?: string;
  providerId?: string;
  orgId?: string;
  permissions?: string[];
}

export const useCurrentAdminUser = (): CurrentAdminUser | null => {
  const { accessToken, role } = useAppSelector((state) => state.adminAuth);

  if (!accessToken) return role ? { role: role.toLowerCase() } : null;

  try {
    const decoded = jwtDecode<Record<string, any>>(accessToken);
    return {
      id: decoded.id ?? decoded.sub ?? decoded.userId ?? decoded.user_id,
      userId: decoded.userId ?? decoded.user_id ?? decoded.sub,
      name: decoded.name ?? decoded.fullName ?? decoded.full_name ?? decoded.email,
      email: decoded.email,
      role: (decoded.role ?? role)?.toString().toLowerCase(),
      companyId: decoded.companyId ?? decoded.company_id,
      organizationId: decoded.organizationId ?? decoded.organization_id,
      providerId: decoded.providerId ?? decoded.provider_id ?? decoded.organizationId ?? decoded.organization_id,
      orgId: decoded.orgId ?? decoded.org_id,
      permissions: decoded.permissions ?? []
    };
  } catch {
    return role ? { role: role.toLowerCase() } : null;
  }
};
