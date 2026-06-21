export type CompetitionStatus = 'draft' | 'registration' | 'ongoing' | 'completed' | 'cancelled';
export type TeamStatus = 'pending' | 'approved' | 'rejected' | 'disqualified';
export type LocationType = 'online' | 'in_person' | 'hybrid';
export type TeamFormat = 'solo' | 'team' | 'both';
export type PublishMode = 'draft' | 'publish_now' | 'scheduled';

export interface PrizeTier {
  rank: number;
  title: string;
  amount: number;
  currency: string;
}

export interface AdminCompetition {
  id: string;
  name: string;
  description: string;
  shortDescription?: string | null;
  bannerUrl: string | null;
  status: CompetitionStatus;
  // Dates (ISO strings)
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  registrationStartDate?: string | null;
  submissionDeadline?: string | null;
  resultAnnouncementDate?: string | null;
  // Location
  locationType?: LocationType | null;
  venue?: string | null;
  venueAddress?: string | null;
  meetingUrl?: string | null;
  // Team settings
  teamFormat?: TeamFormat | null;
  maxTeams: number | null;
  maxTeamSize: number;
  minTeamSize: number;
  maxParticipants?: number | null;
  // Meta
  tags?: string[];
  organizationId?: string | null;
  organizationName?: string | null;
  teamCount: number;
  approvedTeamCount: number;
  // Prize
  prizeDescription?: string | null;
  prizeTiers?: PrizeTier[];
  // Fee & approval
  isFree?: boolean;
  registrationFee?: number | null;
  requiresApproval?: boolean;
  clubId: string;
  clubName: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminTeam {
  id: string;
  competitionId: string;
  name: string;
  status: TeamStatus;
  members: TeamMember[];
  captainId: string;
  registeredAt: string;
  reviewedAt: string | null;
  rejectReason: string | null;
}

export interface TeamMember {
  userId: string;
  fullName: string;
  email: string;
  avatarUrl: string | null;
  isCaptain: boolean;
}

export interface CreateCompetitionPayload {
  bannerUrl?: string;
  title: string;
  shortDescription?: string;
  description?: string;
  tags?: string[];
  organizationId?: string;
  organizationName?: string;
  startDatetime: string;
  endDatetime: string;
  registrationStartDate?: string;
  registrationDeadline?: string;
  submissionDeadline?: string;
  resultAnnouncementDate?: string;
  locationType: LocationType;
  venue?: string;
  venueAddress?: string;
  meetingUrl?: string;
  teamFormat: TeamFormat;
  minTeamSize: number;
  maxTeamSize: number;
  maxTeams?: number | null;
  maxParticipants?: number | null;
  prizeDescription?: string;
  prizeTiers?: PrizeTier[];
  isFree: boolean;
  registrationFee?: number;
  requiresApproval: boolean;
  publishMode: PublishMode;
  scheduledPublishAt?: string;
}

export interface CreateCompetitionInput {
  name: string;
  description: string;
  startDate: string;
  endDate: string;
  registrationDeadline: string;
  maxTeams?: number;
  maxTeamSize: number;
  minTeamSize: number;
  clubId: string;
  bannerUrl?: string;
  organizationId?: string;
}

export type UpdateCompetitionInput = Partial<Omit<CreateCompetitionInput, 'clubId'>>;

export interface CompetitionFilters {
  status?: CompetitionStatus | 'all';
  search?: string;
  clubId?: string;
  page?: number;
  pageSize?: number;
}

export interface TeamFilters {
  status?: TeamStatus | 'all';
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
