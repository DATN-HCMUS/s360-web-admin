import type { Dispatch } from 'react';
import { toIsoDateTime, addMinutesToIso, toUtcDateAndTime, toDateInputValue, toTimeInputValue, translateBackendError } from '../model/interviewHelpers';
import type {
  CreateInterviewFormState,
  CreateInterviewFormAction,
  EditInterviewFormState,
  EditInterviewFormAction
} from '../model/interviewFormModel';
import type { CreateInterviewPayload, GenerateSlotsPayload, UpdateInterviewPayload, InterviewItem } from '../model/types';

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
  t: any;
}

export function buildInterviewCreateHandler({
  createForm,
  dispatchCreateForm,
  createMutation,
  generateSlotsMutation,
  onSuccess,
  t
}: UseInterviewCreateHandlerOptions) {
  const now = new Date();

  return async (options?: { selectedStartTimes?: string[] }) => {
    dispatchCreateForm({ type: 'set', field: 'createError', value: null });

    if (!createForm.title.trim()) {
      dispatchCreateForm({ type: 'set', field: 'createError', value: t('hr.interviews.create.errors.titleRequired', 'Vui lòng nhập tiêu đề lịch phỏng vấn.') });
      return;
    }

    const locationDetail = (createForm.mode === 'online' ? createForm.meetingUrl : createForm.location).trim();

    try {
      if (createForm.createMode === 'single') {
        if (!createForm.selectedJobId) {
          dispatchCreateForm({ type: 'set', field: 'createError', value: t('hr.interviews.create.errors.jobRequired', 'Vui lòng chọn vị trí tuyển dụng.') });
          return;
        }
        if (!createForm.selectedApplicationId) {
          dispatchCreateForm({ type: 'set', field: 'createError', value: t('hr.interviews.create.errors.candidateRequired', 'Vui lòng chọn ứng viên để tạo lịch phỏng vấn.') });
          return;
        }

        const startAt = toIsoDateTime(createForm.interviewDate, createForm.interviewTime);
        const endAt = addMinutesToIso(startAt, createForm.durationMinutes);

        const startDate = new Date(startAt);
        const minLeadTime = new Date(Date.now() + 2 * 60 * 60 * 1000 - 30 * 1000); // 2 hours minimum
        if (startDate.getTime() < minLeadTime.getTime()) {
          dispatchCreateForm({
            type: 'set',
            field: 'createError',
            value: t(
              'hr.interviews.create.errors.startAtMinLeadTime',
              'Thời gian phỏng vấn phải sau thời điểm hiện tại ít nhất 2 giờ.',
            ),
          });
          return;
        }

        const hasInternal = createForm.selectedInterviewerIds.length > 0;
        const hasExternal = Boolean(createForm.interviewerName.trim() || createForm.interviewerEmail.trim());
        if (!hasInternal && !hasExternal) {
          dispatchCreateForm({
            type: 'set',
            field: 'createError',
            value: t('hr.interviews.create.errors.interviewerRequired', 'Vui lòng chọn ít nhất một người phỏng vấn trong hệ thống hoặc nhập thông tin người phỏng vấn ngoài hệ thống (Guest).')
          });
          return;
        }

        if (locationDetail.length < 3) {
          dispatchCreateForm({ type: 'set', field: 'createError', value: t('hr.interviews.create.errors.locationMin', 'Địa điểm hoặc link phỏng vấn phải có ít nhất 3 ký tự.') });
          return;
        }
        if (createForm.mode === 'online') {
          const isUrl = /^https?:\/\/\S+/i.test(locationDetail);
          if (!isUrl) {
            dispatchCreateForm({
              type: 'set',
              field: 'createError',
              value: t('hr.interviews.create.errors.invalidUrl', 'Đường liên kết cuộc họp trực tuyến phải bắt đầu bằng http:// hoặc https://')
            });
            return;
          }
        }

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
        if (locationDetail.length < 3) {
          dispatchCreateForm({ type: 'set', field: 'createError', value: t('hr.interviews.create.errors.locationMin', 'Địa điểm hoặc link phỏng vấn phải có ít nhất 3 ký tự.') });
          return;
        }
        if (createForm.mode === 'online') {
          const isUrl = /^https?:\/\/\S+/i.test(locationDetail);
          if (!isUrl) {
            dispatchCreateForm({
              type: 'set',
              field: 'createError',
              value: t('hr.interviews.create.errors.invalidUrl', 'Đường liên kết cuộc họp trực tuyến phải bắt đầu bằng http:// hoặc https://')
            });
            return;
          }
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

        const selectedStartTimes = options?.selectedStartTimes
          ? options.selectedStartTimes.map((t) => toUtcDateAndTime(createForm.interviewDate, t).time)
          : undefined;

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
          interviewerIds: createForm.selectedInterviewerIds,
          selectedStartTimes
        });
      }

       onSuccess();
      dispatchCreateForm({ type: 'reset', now, payload: { selectedInterviewerIds: createForm.selectedInterviewerIds } });
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || '';
      const rawMsg = Array.isArray(errMsg) ? errMsg[0] : errMsg;
      dispatchCreateForm({
        type: 'set',
        field: 'createError',
        value: translateBackendError(rawMsg, t)
      });
    }
  };
}

interface UseInterviewEditHandlerOptions {
  editForm: EditInterviewFormState;
  dispatchEditForm: Dispatch<EditInterviewFormAction>;
  updateInterviewMutation: MutationLike<{ id: string; payload: UpdateInterviewPayload }>;
  onSuccess: () => void;
  getOriginalItem?: (id: string) => InterviewItem | undefined;
  t: any;
}

export function buildInterviewEditHandler({
  editForm,
  dispatchEditForm,
  updateInterviewMutation,
  onSuccess,
  getOriginalItem,
  t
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
      dispatchEditForm({ type: 'set', field: 'editError', value: t('hr.interviews.edit.errors.locationMin', 'Địa điểm hoặc link phỏng vấn phải có ít nhất 3 ký tự.') });
      return;
    }
    if (!isTerminal && editForm.editMode === 'online') {
      const isUrl = /^https?:\/\/\S+/i.test(locationDetail);
      if (!isUrl) {
        dispatchEditForm({
          type: 'set',
          field: 'editError',
          value: t('hr.interviews.edit.errors.invalidUrl', 'Đường liên kết cuộc họp trực tuyến phải bắt đầu bằng http:// hoặc https://')
        });
        return;
      }
    }
    const hasInternal = editForm.editInterviewerIds.length > 0;
    const hasExternal = Boolean(editForm.editInterviewerName.trim() || editForm.editInterviewerEmail.trim());
    if (!isTerminal && !hasInternal && !hasExternal) {
      dispatchEditForm({
        type: 'set',
        field: 'editError',
        value: t('hr.interviews.edit.errors.interviewerRequired', 'Vui lòng chọn ít nhất một người phỏng vấn trong hệ thống hoặc nhập thông tin người phỏng vấn ngoài hệ thống (Guest).')
      });
      return;
    }

    const cancelReason = editForm.editStatus === 'canceled' ? editForm.editNote.trim() : '';
    if (editForm.editStatus === 'canceled' && cancelReason.length < 3) {
      dispatchEditForm({
        type: 'set',
        field: 'editError',
        value: t('hr.interviews.edit.errors.cancelReasonMin', 'Khi hủy lịch, vui lòng nhập lý do hủy tối thiểu 3 ký tự trong phần ghi chú.')
      });
      return;
    }

    const original = getOriginalItem ? getOriginalItem(editForm.editingInterviewId) : undefined;
    const payload: UpdateInterviewPayload = {};

    if (original) {
      const trimmedTitle = editForm.editTitle.trim();
      if (trimmedTitle !== original.title) {
        payload.title = trimmedTitle;
      }

      if (editForm.editStatus !== original.status) {
        payload.status = editForm.editStatus;
      }

      const origDate = toDateInputValue(new Date(original.startAt));
      const origTime = toTimeInputValue(original.startAt);
      if (
        editForm.editInterviewDate !== origDate ||
        editForm.editInterviewTime !== origTime ||
        editForm.editDurationMinutes !== original.durationMinutes
      ) {
        payload.startAt = startAt;
        payload.endAt = endAt;
        payload.durationMinutes = editForm.editDurationMinutes;
      }

      const origIds = original.interviewerIds || [];
      const editIds = editForm.editInterviewerIds;
      const sortedOrig = [...origIds].sort();
      const sortedEdit = [...editIds].sort();
      const idsChanged = sortedOrig.length !== sortedEdit.length || sortedOrig.some((v, i) => v !== sortedEdit[i]);
      if (idsChanged) {
        payload.interviewerIds = editIds;
      }

      if ((editForm.editJobId || null) !== (original.jobId || null)) {
        payload.jobId = editForm.editJobId || undefined;
      }
      if ((editForm.editApplicationId || null) !== (original.applicationId || null)) {
        payload.applicationId = editForm.editApplicationId || undefined;
      }

      const origLocationDetail = original.locationDetail || '';
      const origMode = original.locationType ?? original.mode;
      if (locationDetail !== origLocationDetail || editForm.editMode !== origMode) {
        payload.locationType = editForm.editMode;
        payload.locationDetail = locationDetail || undefined;
        payload.location = editForm.editMode === 'offline' ? locationDetail || undefined : undefined;
        payload.meetingUrl = editForm.editMode === 'online' ? locationDetail || undefined : undefined;
      }

      if ((editForm.editInterviewerName || '') !== (original.interviewerName || '')) {
        payload.interviewerName = editForm.editInterviewerName || undefined;
      }
      if ((editForm.editInterviewerEmail || '') !== (original.interviewerEmail || '')) {
        payload.interviewerEmail = editForm.editInterviewerEmail || undefined;
      }

      if (editForm.editStatus === 'canceled') {
        payload.cancelReason = cancelReason || undefined;
      } else if (editForm.editNote !== (original.note || '')) {
        payload.note = editForm.editNote || undefined;
      }
    } else {
      payload.title = editForm.editTitle.trim();
      payload.jobId = editForm.editJobId || undefined;
      payload.applicationId = editForm.editApplicationId || undefined;
      payload.startAt = startAt;
      payload.endAt = endAt;
      payload.durationMinutes = editForm.editDurationMinutes;
      payload.locationType = editForm.editMode;
      payload.locationDetail = locationDetail || undefined;
      payload.interviewerIds = editForm.editInterviewerIds.length > 0 ? editForm.editInterviewerIds : undefined;
      payload.status = editForm.editStatus;
      payload.location = editForm.editMode === 'offline' ? locationDetail || undefined : undefined;
      payload.meetingUrl = editForm.editMode === 'online' ? locationDetail || undefined : undefined;
      payload.interviewerName = editForm.editInterviewerName || undefined;
      payload.interviewerEmail = editForm.editInterviewerEmail || undefined;
      payload.note = editForm.editNote || undefined;
      payload.cancelReason = cancelReason || undefined;
    }

    if (Object.keys(payload).length === 0) {
      onSuccess();
      return;
    }

    try {
      await updateInterviewMutation.mutateAsync({
        id: editForm.editingInterviewId,
        payload
      });

      onSuccess();
      dispatchEditForm({ type: 'reset', now });
    } catch (err: any) {
      const errMsg = err.response?.data?.message || err.message || '';
      const rawMsg = Array.isArray(errMsg) ? errMsg[0] : errMsg;
      dispatchEditForm({
        type: 'set',
        field: 'editError',
        value: translateBackendError(rawMsg, t)
      });
    }
  };
}
