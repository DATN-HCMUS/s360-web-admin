/* eslint-disable @typescript-eslint/no-explicit-any */
import type { InterviewStatus } from './types';
import type { InterviewLocationMode, CreateMode } from './interviewHelpers';
import { toDateInputValue, toTimeInputValue } from './interviewHelpers';
import type { InterviewItem } from './types';

// ─── Create Form ──────────────────────────────────────────────────────────────
export interface CreateInterviewFormState {
  createMode: CreateMode;
  selectedJobId: string;
  selectedApplicationId: string;
  selectedInterviewerIds: string[];
  title: string;
  interviewDate: string;
  interviewTime: string;
  durationMinutes: number;
  mode: InterviewLocationMode;
  location: string;
  meetingUrl: string;
  interviewerName: string;
  interviewerEmail: string;
  note: string;
  slotStart: string;
  slotEnd: string;
  createError: string | null;
}

export type CreateInterviewFormAction =
  | { type: 'set'; field: keyof CreateInterviewFormState; value: CreateInterviewFormState[keyof CreateInterviewFormState] }
  | { type: 'patch'; payload: Partial<CreateInterviewFormState> }
  | { type: 'reset'; now: Date; payload?: Partial<CreateInterviewFormState> };

export function createCreateInterviewFormState(now: Date): CreateInterviewFormState {
  return {
    createMode: 'single',
    selectedJobId: '',
    selectedApplicationId: '',
    selectedInterviewerIds: [],
    title: 'Phỏng vấn ứng viên',
    interviewDate: toDateInputValue(now),
    interviewTime: '09:00',
    durationMinutes: 60,
    mode: 'online',
    location: '',
    meetingUrl: '',
    interviewerName: '',
    interviewerEmail: '',
    note: '',
    slotStart: '09:00',
    slotEnd: '17:00',
    createError: null
  };
}

export function createInterviewFormReducer(state: CreateInterviewFormState, action: CreateInterviewFormAction): CreateInterviewFormState {
  if (action.type === 'set') return { ...state, [action.field]: action.value } as CreateInterviewFormState;
  if (action.type === 'patch') return { ...state, ...action.payload };
  return { ...createCreateInterviewFormState(action.now), ...action.payload };
}

// ─── Edit Form ────────────────────────────────────────────────────────────────
export interface EditInterviewFormState {
  editingInterviewId: string | null;
  editTitle: string;
  editInterviewDate: string;
  editInterviewTime: string;
  editDurationMinutes: number;
  editMode: InterviewLocationMode;
  editLocation: string;
  editMeetingUrl: string;
  editInterviewerIds: string[];
  editInterviewerName: string;
  editInterviewerEmail: string;
  editNote: string;
  editStatus: InterviewStatus;
  editSourceStatus: InterviewStatus;
  editError: string | null;
  editJobId: string;
  editApplicationId: string;
}

export type EditInterviewFormAction =
  | { type: 'set'; field: keyof EditInterviewFormState; value: EditInterviewFormState[keyof EditInterviewFormState] }
  | { type: 'patch'; payload: Partial<EditInterviewFormState> }
  | { type: 'reset'; now: Date }
  | { type: 'hydrate'; payload: EditInterviewFormState };

export function createEditInterviewFormState(now: Date): EditInterviewFormState {
  return {
    editingInterviewId: null,
    editTitle: '',
    editInterviewDate: toDateInputValue(now),
    editInterviewTime: '09:00',
    editDurationMinutes: 60,
    editMode: 'online',
    editLocation: '',
    editMeetingUrl: '',
    editInterviewerIds: [],
    editInterviewerName: '',
    editInterviewerEmail: '',
    editNote: '',
    editStatus: 'pending_confirmation',
    editSourceStatus: 'pending_confirmation',
    editError: null,
    editJobId: '',
    editApplicationId: ''
  };
}

export function toEditInterviewFormState(item: InterviewItem): EditInterviewFormState {
  const locationType = item.locationType ?? item.mode;
  return {
    editingInterviewId: item.id,
    editTitle: item.title,
    editInterviewDate: toDateInputValue(new Date(item.startAt)),
    editInterviewTime: toTimeInputValue(item.startAt),
    editDurationMinutes: item.durationMinutes,
    editMode: locationType,
    editLocation: locationType === 'offline' ? item.locationDetail || item.location || '' : '',
    editMeetingUrl: locationType === 'online' ? item.locationDetail || item.meetingUrl || '' : '',
    editInterviewerIds: item.interviewerIds ?? [],
    editInterviewerName: item.interviewerName || '',
    editInterviewerEmail: item.interviewerEmail || '',
    editNote: item.note || '',
    editStatus: item.status,
    editSourceStatus: item.status,
    editError: null,
    editJobId: (item as any).jobId ?? '',
    editApplicationId: (item as any).applicationId ?? ''
  };
}

export function editInterviewFormReducer(state: EditInterviewFormState, action: EditInterviewFormAction): EditInterviewFormState {
  if (action.type === 'set') return { ...state, [action.field]: action.value } as EditInterviewFormState;
  if (action.type === 'patch') return { ...state, ...action.payload };
  if (action.type === 'hydrate') return action.payload;
  return createEditInterviewFormState(action.now);
}
