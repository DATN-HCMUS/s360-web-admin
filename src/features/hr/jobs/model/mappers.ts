/* eslint-disable @typescript-eslint/no-explicit-any */
import type {
  CandidateItem,
  CandidateStatus,
  CandidatesResponse,
  HrJobModerationLog,
  HrJobModerationLogsResponse,
  HrJobQuestionsResponse,
  HrScreeningQuestion,
  HrScreeningQuestionOption,
  HrScreeningQuestionType
} from './types';

type AnyRecord = Record<string, any>;

const asString = (value: unknown): string => (typeof value === 'string' ? value : '');

const asNumber = (value: unknown, fallback = 0): number => {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
};

const normalizeQuestionType = (value: unknown): HrScreeningQuestionType => {
  const normalized = asString(value).trim().toLowerCase();
  if (normalized === 'text') return 'text';
  if (normalized === 'single_choice') return 'single_choice';
  if (normalized === 'multiple_choice') return 'multiple_choice';
  if (normalized === 'multi_choice') return 'multi_choice';
  return 'text';
};

export const mapCandidateItem = (raw: AnyRecord): CandidateItem => {
  const candidateRaw = (raw.candidate ?? {}) as AnyRecord;

  const mapAnswer = (answerRaw: AnyRecord): import('./types').CandidateAnswer => ({
    id: asString(answerRaw.id),
    flowQuestionId: asString(answerRaw.flowQuestionId ?? answerRaw.flow_question_id),
    questionContent: asString(answerRaw.questionContent ?? answerRaw.question_content) || null,
    questionType: asString(answerRaw.questionType ?? answerRaw.question_type) || null,
    textResponse: asString(answerRaw.textResponse ?? answerRaw.text_response) || null,
    selectedOptionIds: Array.isArray(answerRaw.selectedOptionIds ?? answerRaw.selected_option_ids)
      ? (answerRaw.selectedOptionIds ?? answerRaw.selected_option_ids).map(asString)
      : [],
    selectedOptionContents: Array.isArray(answerRaw.selectedOptionContents ?? answerRaw.selected_option_contents)
      ? (answerRaw.selectedOptionContents ?? answerRaw.selected_option_contents).map(asString)
      : []
  });

  const rawAnswers = Array.isArray(raw.answers) ? (raw.answers as AnyRecord[]) : [];

  return {
    applicationId: (raw.application_id ?? raw.applicationId ?? '') as string,
    status: (raw.status ?? 'applied') as CandidateStatus,
    resumeUrl: (raw.resume_url ?? raw.resumeUrl ?? null) as string | null,
    coverUrl: (raw.cover_url ?? raw.coverUrl ?? null) as string | null,
    note: (raw.note ?? null) as string | null,
    appliedAt: (raw.applied_at ?? raw.appliedAt ?? '') as string,
    updatedAt: (raw.updated_at ?? raw.updatedAt ?? '') as string,
    answers: rawAnswers.length > 0 ? rawAnswers.map(mapAnswer) : undefined,
    aiMatchScore: raw.ai_match_score != null ? Number(raw.ai_match_score) : null,
    aiFeedback: (raw.ai_feedback ?? null) as import('./types').AiFeedback | null,
    aiStatus: (raw.ai_status ?? null) as import('./types').AiScoringStatus | null,
    retryCount: typeof raw.retry_count === 'number' ? raw.retry_count : 0,
    candidate: {
      userId: (candidateRaw.user_id ?? candidateRaw.userId ?? null) as string | null,
      fullName: (candidateRaw.full_name ?? candidateRaw.fullName ?? null) as string | null,
      email: (candidateRaw.email ?? null) as string | null,
      phone: (candidateRaw.phone ?? null) as string | null,
      avatarUrl: (candidateRaw.avatar_url ?? candidateRaw.avatarUrl ?? null) as string | null,
      headline: (candidateRaw.headline ?? null) as string | null,
      summary: (candidateRaw.summary ?? null) as string | null,
      careerGoal: (candidateRaw.career_goal ?? candidateRaw.careerGoal ?? null) as string | null,
      gender: (candidateRaw.gender ?? null) as string | null,
      dateOfBirth: (candidateRaw.date_of_birth ?? candidateRaw.dateOfBirth ?? null) as string | null,
      address: (candidateRaw.address ?? null) as string | null,
      city: (candidateRaw.city ?? null) as string | null,
      country: (candidateRaw.country ?? null) as string | null,
      provinceId: (candidateRaw.province_id ?? candidateRaw.provinceId ?? null) as string | null,
      coverPhotoUrl: (candidateRaw.cover_photo_url ?? candidateRaw.coverPhotoUrl ?? null) as string | null,
      personalWebsite: (candidateRaw.personal_website ?? candidateRaw.personalWebsite ?? null) as string | null,
      interests: Array.isArray(candidateRaw.interests) ? candidateRaw.interests : [],
      skill: Array.isArray(candidateRaw.skill) ? candidateRaw.skill : [],
      portfolioUrl: (candidateRaw.portfolio_url ?? candidateRaw.portfolioUrl ?? null) as string | null,
      linkedinUrl: (candidateRaw.linkedin_url ?? candidateRaw.linkedinUrl ?? null) as string | null,
      resumeUrl: (candidateRaw.resume_url ?? candidateRaw.resumeUrl ?? null) as string | null,
      profileUpdatedAt: (candidateRaw.profile_updated_at ?? candidateRaw.profileUpdatedAt ?? null) as string | null,
      visibility: (candidateRaw.visibility ?? 'private') as 'public' | 'private' | 'connections_only',
      gpa: candidateRaw.gpa != null ? Number(candidateRaw.gpa) : null,
      // CV structured data from candidate object (fallback when cvData not present)
      workExperience: (candidateRaw.work_experience ?? candidateRaw.workExperience) as Record<string, unknown>[] | undefined,
      projects: candidateRaw.projects as Record<string, unknown>[] | undefined,
      awards: candidateRaw.awards as Record<string, unknown>[] | undefined,
      volunteerExperience: (candidateRaw.volunteer_experience ?? candidateRaw.volunteerExperience) as Record<string, unknown>[] | undefined
    },
    cvData: (raw.cv_data ?? raw.cvData ?? null) as Record<string, unknown> | null
  };
};

export const mapCandidatesResponse = (payload: AnyRecord, fallbackJobId: string): CandidatesResponse => {
  const candidatesRaw = (payload.candidates ?? payload.candidate_list ?? []) as AnyRecord[];

  return {
    jobId: (payload.job_id ?? payload.jobId ?? fallbackJobId) as string,
    jobTitle: (payload.job_title ?? payload.jobTitle ?? '') as string,
    candidates: candidatesRaw.map(mapCandidateItem)
  };
};

const mapQuestionOption = (raw: AnyRecord, index: number): HrScreeningQuestionOption => ({
  id: asString(raw.id ?? raw._id) || undefined,
  content: asString(raw.content),
  displayOrder: asNumber(raw.displayOrder ?? raw.display_order, index + 1)
});

const mapScreeningQuestion = (raw: AnyRecord, index: number): HrScreeningQuestion => ({
  id: asString(raw.id ?? raw._id) || undefined,
  questionId: asString(raw.questionId ?? raw.question_id) || undefined,
  content: asString(raw.content),
  type: normalizeQuestionType(raw.type),
  isRequired: Boolean(raw.isRequired ?? raw.is_required ?? true),
  displayOrder: asNumber(raw.displayOrder ?? raw.display_order, index + 1),
  options: Array.isArray(raw.options) ? raw.options.map((option, optionIndex) => mapQuestionOption(option, optionIndex)) : []
});

export const mapJobQuestionsResponse = (payload: AnyRecord, fallbackJobId: string): HrJobQuestionsResponse => {
  const questionsRaw = (payload.questions ?? []) as AnyRecord[];

  return {
    jobId: asString(payload.jobId ?? payload.job_id) || fallbackJobId,
    questions: questionsRaw.map((question, index) => mapScreeningQuestion(question, index))
  };
};

const mapModerationLog = (raw: AnyRecord): HrJobModerationLog => ({
  id: asString(raw.id ?? raw._id),
  fromStatus: asString(raw.fromStatus ?? raw.from_status) as HrJobModerationLog['fromStatus'],
  toStatus: asString(raw.toStatus ?? raw.to_status) as HrJobModerationLog['toStatus'],
  reason: asString(raw.reason) || null,
  actorAccountId: asString(raw.actorAccountId ?? raw.actor_account_id) || null,
  actorEmail: asString(raw.actorEmail ?? raw.actor_email) || null,
  createdAt: asString(raw.createdAt ?? raw.created_at)
});

export const mapModerationLogsResponse = (payload: AnyRecord, fallbackJobId: string): HrJobModerationLogsResponse => {
  const logsRaw = (payload.logs ?? []) as AnyRecord[];

  return {
    jobId: asString(payload.jobId ?? payload.job_id) || fallbackJobId,
    logs: logsRaw.map((log) => mapModerationLog(log))
  };
};
