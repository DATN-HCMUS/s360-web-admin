export type InterviewMode = 'online' | 'offline';
export type InterviewStatus = 'pending_confirmation' | 'confirmed' | 'reschedule_requested' | 'completed' | 'canceled';

export interface InterviewCandidate {
  applicationId: string;
  userId: string | null;
  fullName: string | null;
  email: string | null;
  avatarUrl: string | null;
  status: string;
}

export interface InterviewJobRef {
  id: string;
  title: string;
}

export interface InterviewItem {
  id: string;
  companyId: string;
  jobId: string | null;
  applicationId: string | null;
  title: string;
  startAt: string;
  endAt: string;
  durationMinutes: number;
  interviewerIds: string[];
  locationType: InterviewMode;
  mode: InterviewMode;
  status: InterviewStatus;
  locationDetail: string | null;
  location: string | null;
  meetingUrl: string | null;
  rescheduleCount: number;
  responseDeadline: string | null;
  cancelReason: string | null;
  interviewerName: string | null;
  interviewerEmail: string | null;
  note: string | null;
  createdAt: string;
  updatedAt: string;
  job: InterviewJobRef | null;
  candidate: InterviewCandidate | null;
}

export interface InterviewListParams {
  page?: number;
  limit?: number;
  status?: InterviewStatus;
  jobId?: string;
  from?: string;
  to?: string;
  month?: number;
  year?: number;
  search?: string;
}

export interface InterviewStats {
  openSlots: number;
  booked: number;
  completed: number;
  upcoming: number;
}

export interface CreateInterviewPayload {
  applicationId: string;
  jobId?: string;
  title: string;
  startAt: string;
  endAt: string;
  durationMinutes?: number;
  locationType: InterviewMode;
  status?: InterviewStatus;
  locationDetail: string;
  interviewerIds: string[];
  location?: string;
  meetingUrl?: string;
  interviewerName?: string;
  interviewerEmail?: string;
  note?: string;
}

export interface UpdateInterviewPayload extends Partial<CreateInterviewPayload> {
  cancelReason?: string;
}

export interface GenerateSlotsPayload {
  date: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  title: string;
  mode?: InterviewMode;
  location?: string;
  interviewerName?: string;
  interviewerEmail?: string;
  interviewerIds?: string[];
  selectedStartTimes?: string[];
}
