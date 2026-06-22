import type { Dispatch } from 'react';
import { toIsoDateTime, addMinutesToIso, toUtcDateAndTime } from '../model/interviewHelpers';
import type {
  CreateInterviewFormState,
  CreateInterviewFormAction,
  EditInterviewFormState,
  EditInterviewFormAction
} from '../model/interviewFormModel';
import type { CreateInterviewPayload, GenerateSlotsPayload, UpdateInterviewPayload } from '../model/types';

interface MutationLike<TPayload> {
  mutateAsync: (payload: TPayload) => Promise<unknown>;
  isPending: boolean;
}

interface UseInterviewCreateHandlerOptions {
  createForm: CreateInterviewFormState;
  dispatchCreateForm: Dispatch<CreateInterviewFormAction>;
  createMutation: MutationLike<CreateInterviewPayload>;
  generateSlotsMutation: MutationLike<GenerateSlotsPayload>;
  onSuccess: () => void;
}

export function buildInterviewCreateHandler({
  createForm,
  dispatchCreateForm,
  createMutation,
  generateSlotsMutation,
  onSuccess
}: UseInterviewCreateHandlerOptions) {
  const now = new Date();

  return async () => {
    dispatchCreateForm({ type: 'set', field: 'createError', value: null });

    if (!createForm.title.trim()) {
      dispatchCreateForm({ type: 'set', field: 'createError', value: 'Vui lòng nhập tiêu đề lịch phỏng vấn.' });
      return;
    }

    const locationDetail = (createForm.mode === 'online' ? createForm.meetingUrl : createForm.location).trim();

    try {
      if (createForm.createMode === 'single') {
        if (!createForm.selectedApplicationId) {
          dispatchCreateForm({ type: 'set', field: 'createError', value: 'Vui lòng chọn ứng viên để tạo lịch phỏng vấn.' });
          return;
        }
        if (locationDetail.length < 3) {
          dispatchCreateForm({ type: 'set', field: 'createError', value: 'Địa điểm hoặc link phỏng vấn phải có ít nhất 3 ký tự.' });
          return;
        }
        if (createForm.selectedInterviewerIds.length === 0) {
          dispatchCreateForm({ type: 'set', field: 'createError', value: 'Vui lòng chọn ít nhất một người phỏng vấn.' });
          return;
        }

        const startAt = toIsoDateTime(createForm.interviewDate, createForm.interviewTime);
        const endAt = addMinutesToIso(startAt, createForm.durationMinutes);

        await createMutation.mutateAsync({
          jobId: createForm.selectedJobId || undefined,
          applicationId: createForm.selectedApplicationId,
          title: createForm.title.trim(),
          startAt,
          endAt,
          durationMinutes: createForm.durationMinutes,
          locationType: createForm.mode,
          locationDetail,
          interviewerIds: createForm.selectedInterviewerIds,
          location: createForm.mode === 'offline' ? locationDetail : undefined,
          meetingUrl: createForm.mode === 'online' ? locationDetail : undefined,
          interviewerName: createForm.interviewerName || undefined,
          interviewerEmail: createForm.interviewerEmail || undefined,
          note: createForm.note || undefined
        });
      } else {
        if (locationDetail && locationDetail.length < 3) {
          dispatchCreateForm({ type: 'set', field: 'createError', value: 'Địa điểm hoặc link phỏng vấn phải có ít nhất 3 ký tự.' });
          return;
        }

        const slotStartUtc = toUtcDateAndTime(createForm.interviewDate, createForm.slotStart);
        const slotEndUtc = toUtcDateAndTime(createForm.interviewDate, createForm.slotEnd);

        if (slotStartUtc.date !== slotEndUtc.date) {
          dispatchCreateForm({
            type: 'set',
            field: 'createError',
            value: 'Khung giờ slot hiện tại vượt qua mốc ngày UTC, vui lòng chọn khung giờ khác.'
          });
          return;
        }

        await generateSlotsMutation.mutateAsync({
          date: slotStartUtc.date,
          startTime: slotStartUtc.time,
          endTime: slotEndUtc.time,
          durationMinutes: createForm.durationMinutes,
          title: createForm.title,
          mode: createForm.mode,
          location: locationDetail || undefined,
          interviewerName: createForm.interviewerName || undefined,
          interviewerEmail: createForm.interviewerEmail || undefined,
          interviewerIds: createForm.selectedInterviewerIds
        });
      }

      onSuccess();
      dispatchCreateForm({ type: 'reset', now, payload: { selectedInterviewerIds: createForm.selectedInterviewerIds } });
    } catch {
      // mutation error handled globally; keep dialog open for retry
    }
  };
}

interface UseInterviewEditHandlerOptions {
  editForm: EditInterviewFormState;
  dispatchEditForm: Dispatch<EditInterviewFormAction>;
  updateInterviewMutation: MutationLike<{ id: string; payload: UpdateInterviewPayload }>;
  onSuccess: () => void;
}

export function buildInterviewEditHandler({
  editForm,
  dispatchEditForm,
  updateInterviewMutation,
  onSuccess
}: UseInterviewEditHandlerOptions) {
  const now = new Date();

  return async () => {
    dispatchEditForm({ type: 'set', field: 'editError', value: null });

    if (!editForm.editingInterviewId || !editForm.editTitle.trim()) {
      dispatchEditForm({ type: 'set', field: 'editError', value: 'Vui lòng nhập tiêu đề hợp lệ.' });
      return;
    }

    const startAt = toIsoDateTime(editForm.editInterviewDate, editForm.editInterviewTime);
    const endAt = addMinutesToIso(startAt, editForm.editDurationMinutes);
    const locationDetail = (editForm.editMode === 'online' ? editForm.editMeetingUrl : editForm.editLocation).trim();
    const isTerminal = editForm.editStatus === 'completed' || editForm.editStatus === 'canceled';

    if (!isTerminal && locationDetail.length < 3) {
      dispatchEditForm({ type: 'set', field: 'editError', value: 'Địa điểm hoặc link phỏng vấn phải có ít nhất 3 ký tự.' });
      return;
    }
    if (!isTerminal && editForm.editInterviewerIds.length === 0) {
      dispatchEditForm({ type: 'set', field: 'editError', value: 'Vui lòng chọn ít nhất một người phỏng vấn.' });
      return;
    }

    const cancelReason = editForm.editStatus === 'canceled' ? editForm.editNote.trim() : '';
    if (editForm.editStatus === 'canceled' && cancelReason.length < 3) {
      dispatchEditForm({
        type: 'set',
        field: 'editError',
        value: 'Khi hủy lịch, vui lòng nhập lý do hủy tối thiểu 3 ký tự trong phần ghi chú.'
      });
      return;
    }

    try {
      await updateInterviewMutation.mutateAsync({
        id: editForm.editingInterviewId,
        payload: {
          title: editForm.editTitle.trim(),
          startAt,
          endAt,
          durationMinutes: editForm.editDurationMinutes,
          locationType: editForm.editMode,
          locationDetail: locationDetail || undefined,
          interviewerIds: editForm.editInterviewerIds.length > 0 ? editForm.editInterviewerIds : undefined,
          status: editForm.editStatus,
          location: editForm.editMode === 'offline' ? locationDetail || undefined : undefined,
          meetingUrl: editForm.editMode === 'online' ? locationDetail || undefined : undefined,
          interviewerName: editForm.editInterviewerName || undefined,
          interviewerEmail: editForm.editInterviewerEmail || undefined,
          note: editForm.editNote || undefined,
          cancelReason: cancelReason || undefined
        }
      });

      onSuccess();
      dispatchEditForm({ type: 'reset', now });
    } catch {
      // mutation error handled globally; keep dialog open for retry
    }
  };
}
