import { useEffect, useMemo, useReducer, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { EventInput } from '@fullcalendar/core';
import { useQuery } from '@tanstack/react-query';
import { hrJobsApi } from 'features/hr/jobs';
import { useActiveMembers } from 'features/hr/team';
import {
  useCreateInterviewMutation,
  useDeleteInterviewMutation,
  useGenerateSlotsMutation,
  useInterviews,
  useInterviewStats,
  useUpdateInterviewMutation,
  useUpdateInterviewStatusMutation
} from './useInterviews';
import {
  createCreateInterviewFormState,
  createInterviewFormReducer,
  createEditInterviewFormState,
  editInterviewFormReducer,
  toEditInterviewFormState
} from '../model/interviewFormModel';
import { eventColorMap, getLocalDayStart, isInterviewableCandidateStatus, isSameLocalDay } from '../model/interviewHelpers';
import { buildInterviewCreateHandler, buildInterviewEditHandler } from './useInterviewFormHandlers';
import type { InterviewItem, InterviewStatus } from '../model/types';

export type ViewMode = 'calendar' | 'list';
export type InterviewStatusFilter = 'all' | InterviewStatus;

export function useInterviewsPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const now = new Date();
  const [viewMode, setViewMode] = useState<ViewMode>('calendar');
  const [monthCursor, setMonthCursor] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState<Date>(() => getLocalDayStart(now));
  const [statusFilter, setStatusFilter] = useState<InterviewStatusFilter>('all');

  const [openCreate, setOpenCreate] = useState(false);
  const [createForm, dispatchCreateForm] = useReducer(createInterviewFormReducer, now, createCreateInterviewFormState);

  useEffect(() => {
    const jobId = searchParams.get('jobId');
    const applicationId = searchParams.get('applicationId');
    const autoCreate = searchParams.get('create') === 'true';

    if (autoCreate && jobId) {
      dispatchCreateForm({
        type: 'patch',
        payload: {
          selectedJobId: jobId,
          ...(applicationId ? { selectedApplicationId: applicationId } : {})
        }
      });
      setOpenCreate(true);
    }
  }, [searchParams]);

  const [openEdit, setOpenEdit] = useState(false);
  const [editForm, dispatchEditForm] = useReducer(editInterviewFormReducer, now, createEditInterviewFormState);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const year = monthCursor.getFullYear();
  const month = monthCursor.getMonth() + 1;

  const { data: stats } = useInterviewStats();
  const { data: monthInterviewsResp, isLoading, error } = useInterviews({ page: 1, limit: 100, year, month });

  const { data: jobsResp } = useQuery({
    queryKey: ['hr-jobs-for-interviews'],
    queryFn: () => hrJobsApi.getList({ page: 1, limit: 50 })
  });

  const { data: activeMembersResp } = useActiveMembers();

  const activeJobIdForCandidates = openEdit ? editForm.editJobId : createForm.selectedJobId;

  const {
    data: candidatesResp,
    isLoading: isCandidatesLoading,
    isError: isCandidatesError
  } = useQuery({
    queryKey: ['hr-job-candidates-for-interviews', activeJobIdForCandidates],
    queryFn: () => hrJobsApi.getCandidates(activeJobIdForCandidates, { page: 1, limit: 100 }),
    enabled: Boolean(activeJobIdForCandidates)
  });

  const createMutation = useCreateInterviewMutation();
  const generateSlotsMutation = useGenerateSlotsMutation();
  const updateStatusMutation = useUpdateInterviewStatusMutation();
  const updateInterviewMutation = useUpdateInterviewMutation();
  const deleteMutation = useDeleteInterviewMutation();

  const jobs = jobsResp?.jobs ?? [];
  const activeMembers = useMemo(() => activeMembersResp ?? [], [activeMembersResp]);
  const candidates = useMemo(() => candidatesResp?.data?.candidates ?? [], [candidatesResp]);

  const interviewableCandidates = useMemo(() => candidates.filter((c) => isInterviewableCandidateStatus(c.status)), [candidates]);

  const candidateStatusesLabel = useMemo(() => {
    const unique = Array.from(new Set(candidates.map((c) => String(c.status || '').trim()).filter(Boolean)));
    return unique.length > 0 ? unique.join(', ') : 'không xác định';
  }, [candidates]);

  const monthInterviews = useMemo(() => monthInterviewsResp?.data ?? [], [monthInterviewsResp]);

  const filteredMonthInterviews = useMemo(
    () => (statusFilter === 'all' ? monthInterviews : monthInterviews.filter((i) => i.status === statusFilter)),
    [monthInterviews, statusFilter]
  );

  const selectedDayItems = useMemo(
    () => filteredMonthInterviews.filter((i) => isSameLocalDay(i.startAt, selectedDate)),
    [filteredMonthInterviews, selectedDate]
  );

  const calendarEvents = useMemo<EventInput[]>(
    () =>
      filteredMonthInterviews.map((item) => {
        const colors = eventColorMap[item.status] ?? eventColorMap.pending_confirmation;
        return {
          id: item.id,
          title: item.candidate?.fullName || item.title,
          start: item.startAt,
          end: item.endAt,
          backgroundColor: colors.backgroundColor,
          borderColor: colors.borderColor,
          extendedProps: { interviewDate: item.startAt, status: item.status }
        };
      }),
    [filteredMonthInterviews]
  );

  const allItemsSorted = useMemo(
    () =>
      [...filteredMonthInterviews].sort((a, b) => {
        const tA = new Date(a.startAt).getTime();
        const tB = new Date(b.startAt).getTime();
        return (Number.isNaN(tA) ? 0 : tA) - (Number.isNaN(tB) ? 0 : tB);
      }),
    [filteredMonthInterviews]
  );

  const interviewById = useMemo(() => {
    const map = new Map<string, InterviewItem>();
    monthInterviews.forEach((item) => map.set(item.id, item));
    return map;
  }, [monthInterviews]);

  const selectedInterviewerLabel = useMemo(() => {
    if (createForm.selectedInterviewerIds.length === 0) return 'Chọn người phỏng vấn';
    const labels = activeMembers.filter((m) => createForm.selectedInterviewerIds.includes(m.accountId)).map((m) => m.email || m.accountId);
    return labels.length > 0 ? labels.join(', ') : createForm.selectedInterviewerIds.join(', ');
  }, [activeMembers, createForm.selectedInterviewerIds]);

  const editInterviewerLabel = useMemo(() => {
    if (editForm.editInterviewerIds.length === 0) return 'Chọn người phỏng vấn';
    const labels = activeMembers.filter((m) => editForm.editInterviewerIds.includes(m.accountId)).map((m) => m.email || m.accountId);
    return labels.length > 0 ? labels.join(', ') : editForm.editInterviewerIds.join(', ');
  }, [activeMembers, editForm.editInterviewerIds]);

  const handleOpenCreate = () => {
    dispatchCreateForm({
      type: 'patch',
      payload: {
        createError: null,
        selectedInterviewerIds:
          createForm.selectedInterviewerIds.length === 0 && activeMembers.length > 0
            ? [activeMembers[0].accountId]
            : createForm.selectedInterviewerIds
      }
    });
    setOpenCreate(true);
  };

  const handleOpenEdit = (item: InterviewItem) => {
    dispatchEditForm({ type: 'hydrate', payload: toEditInterviewFormState(item) });
    setOpenEdit(true);
  };

  const handleCreate = buildInterviewCreateHandler({
    createForm,
    dispatchCreateForm,
    createMutation,
    generateSlotsMutation,
    onSuccess: () => setOpenCreate(false),
    t
  });

  const handleSaveEdit = buildInterviewEditHandler({
    editForm,
    dispatchEditForm,
    updateInterviewMutation,
    onSuccess: () => setOpenEdit(false),
    getOriginalItem: (id) => interviewById.get(id),
    t
  });

  return {
    // view state
    viewMode,
    setViewMode,
    monthCursor,
    selectedDate,
    setSelectedDate,
    statusFilter,
    setStatusFilter,
    // dialog state
    openCreate,
    setOpenCreate,
    openEdit,
    setOpenEdit,
    deleteTarget,
    setDeleteTarget,
    // form state
    createForm,
    dispatchCreateForm,
    editForm,
    dispatchEditForm,
    // data
    stats,
    isLoading,
    error,
    jobs,
    activeMembers,
    interviewableCandidates,
    isCandidatesLoading,
    isCandidatesError,
    candidateStatusesLabel,
    // computed
    selectedDayItems,
    allItemsSorted,
    calendarEvents,
    interviewById,
    selectedInterviewerLabel,
    editInterviewerLabel,
    // mutations
    createMutation,
    generateSlotsMutation,
    updateStatusMutation,
    updateInterviewMutation,
    deleteMutation,
    // handlers
    handleOpenCreate,
    handleOpenEdit,
    handleCreate,
    handleSaveEdit,
    setMonthCursor
  };
}
