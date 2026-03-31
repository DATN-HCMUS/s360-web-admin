export type InterviewMode = 'online' | 'offline';
export type InterviewStatus = 'scheduled' | 'completed' | 'canceled';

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
  mode: InterviewMode;
  status: InterviewStatus;
  location: string | null;
  meetingUrl: string | null;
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
  jobId?: string;
  applicationId?: string;
  title: string;
  startAt: string;
  durationMinutes: number;
  mode?: InterviewMode;
  status?: InterviewStatus;
  location?: string;
  meetingUrl?: string;
  interviewerName?: string;
  interviewerEmail?: string;
  note?: string;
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
}
