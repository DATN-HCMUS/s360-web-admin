export type ClubPrivacyMode = 'public' | 'private' | 'invite_only';
export type ClubApprovalMode = 'auto' | 'manual';
export type MemberRequestStatus = 'pending' | 'approved' | 'rejected';
export type QuestionType = 'short_text' | 'paragraph' | 'multiple_choice' | 'file_attachment';
export type WhoCanJoin = 'anyone' | 'students_only';
export type VisibilityMode = 'draft' | 'publish_now' | 'scheduled';

export const CLUB_TAGS = ['technology', 'business', 'arts', 'sports', 'academic', 'social', 'volunteer', 'gaming'] as const;
export type ClubTag = (typeof CLUB_TAGS)[number];

export interface Organization {
  id: string;
  name: string;
  description?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  websiteUrl?: string | null;
  address?: string | null;
}

export interface AdminClub {
  id: string;
  name: string;
  description: string | null;
  logoUrl: string | null;
  coverUrl: string | null;
  privacyMode: ClubPrivacyMode;
  approvalMode: ClubApprovalMode;
  memberCount: number;
  pendingRequestCount: number;
  postCount: number;
  eventCount: number;
  organizationId: string | null;
  organizationName: string | null;
  contactEmail: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateClubPayload {
  name: string;
  description: string;
  tags: string[];
  organizationId: string;
  organizationName: string;
  logoUrl?: string;
  bannerUrl?: string;
  contactEmail: string;
  websiteUrl?: string;
  meetingSchedule?: string;
  meetingLocation?: string;
  privacyMode?: 'public' | 'private';
  visibilityMode: VisibilityMode;
  scheduledPublishAt?: string;
}

export interface AdminClubDashboard {
  club: AdminClub;
  stats: {
    totalMembers: number;
    pendingRequests: number;
    totalPosts: number;
    totalEvents: number;
  };
  recentRequests: AdminMemberRequest[];
}

export interface ClubMember {
  id: string;
  userId: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    avatarUrl: string | null;
    university: string | null;
  };
  role: string;
  joinedAt: string;
}

export interface AdminMemberRequest {
  id: string;
  clubId: string;
  userId: string;
  user: {
    id: string;
    fullName: string;
    email: string;
    avatarUrl: string | null;
    university: string | null;
  };
  status: MemberRequestStatus;
  answers: Array<{ questionId: string; question: string; answer: string }>;
  submittedAt: string;
  reviewedAt: string | null;
  reviewNote: string | null;
}

export interface AdminClubSettings {
  clubId: string;
  privacyMode: ClubPrivacyMode;
  approvalMode: ClubApprovalMode;
  requireAdminApproval: boolean;
  whoCanJoin: WhoCanJoin;
  applicationFormEnabled: boolean;
  allowMemberPosts: boolean;
  allowMemberEvents: boolean;
  maxMembers: number | null;
}

export interface AdminFormQuestion {
  id: string;
  clubId: string;
  order: number;
  label: string;
  type: QuestionType;
  required: boolean;
  options: string[] | null;
  allowMultiple?: boolean;
}

export interface UpdateClubSettingsInput {
  privacyMode?: ClubPrivacyMode;
  approvalMode?: ClubApprovalMode;
  requireAdminApproval?: boolean;
  whoCanJoin?: WhoCanJoin;
  applicationFormEnabled?: boolean;
  allowMemberPosts?: boolean;
  allowMemberEvents?: boolean;
  maxMembers?: number | null;
}

export interface UpdateFormQuestionsInput {
  action: 'save_draft' | 'publish';
  questions: Array<{
    id?: string;
    order: number;
    label: string;
    type: QuestionType;
    required: boolean;
    options?: string[];
    allowMultiple?: boolean;
  }>;
}

export interface MemberRequestFilters {
  status?: MemberRequestStatus | 'all';
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface PagedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}
