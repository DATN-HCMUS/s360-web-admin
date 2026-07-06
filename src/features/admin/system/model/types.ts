// ── System-level types (root admin only) ──────────────────────────────────

export type SystemClubStatus = 'active' | 'suspended' | 'pending_approval';

export interface SystemClub {
  id: string;
  name: string;
  description?: string;
  logoUrl?: string;
  organizationId?: string;
  organizationName?: string;
  status: SystemClubStatus;
  memberCount: number;
  pendingRequests: number;
  // Club admin (manager_clubs)
  adminId: string;
  adminName: string;
  adminEmail: string;
  adminAvatarUrl?: string;
  tags: string[];
  createdAt: string;
}

export type OrgStatus = 'active' | 'pending' | 'rejected';

export interface SystemOrganization {
  id: string;
  name: string;
  description?: string;
  website?: string;
  status: OrgStatus;
  clubCount: number;
  createdAt: string;
}

// ── Club creation request ──────────────────────────────────────────────────
// Submitted by a user who wants to create a new club.
// If organization.isNew === true, the org also needs to be reviewed.

export type ClubRequestStatus = 'pending' | 'approved' | 'rejected';

export interface ClubCreationRequest {
  id: string;
  submittedAt: string;
  status: ClubRequestStatus;
  rejectionReason?: string;
  reviewedAt?: string;
  reviewedBy?: string;
  reviewedByName?: string;
  // Requester (will become manager_clubs on approval)
  requester: {
    id: string;
    fullName: string;
    email: string;
    avatarUrl?: string;
  };
  // Proposed club
  club: {
    name: string;
    description: string;
    tags: string[];
    logoUrl?: string;
    privacyMode: 'public' | 'private';
    contactEmail?: string;
  };
  // Organization
  organization: {
    id?: string;
    name: string;
    isNew: boolean;
    description?: string;
    website?: string;
  };
}

export interface SystemClubFilters {
  status?: SystemClubStatus | 'all';
  search?: string;
  organizationId?: string;
  page?: number;
  pageSize?: number;
}

export interface ClubRequestFilters {
  status?: ClubRequestStatus | 'all';
  search?: string;
  hasNewOrg?: boolean;
  page?: number;
  pageSize?: number;
}

export interface PagedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
