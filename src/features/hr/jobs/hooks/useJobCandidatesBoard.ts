import { useEffect, useMemo, useState } from 'react';
import { useSensor, useSensors, PointerSensor, type DragStartEvent, type DragEndEvent, type DragOverEvent } from '@dnd-kit/core';
import { useJobCandidatesQuery, useUpdateCandidateStatusMutation, useRetryAiScoringMutation } from './useJobCandidates';
import type { CandidateItem, CandidateStatus, CandidateUpdatableStatus } from '../model/types';
import { PIPELINE_STAGES, TERMINAL_STATUSES, type CandidateSortOrder } from '../model/candidatesConfig';

export const useJobCandidatesBoard = (jobId: string) => {
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [appliedFrom, setAppliedFrom] = useState('');
  const [appliedTo, setAppliedTo] = useState('');
  const [sortOrder, setSortOrder] = useState<CandidateSortOrder>('newest');
  const [showTerminal, setShowTerminal] = useState(false);

  const [activeItem, setActiveItem] = useState<CandidateItem | null>(null);
  const [overId, setOverId] = useState<string | null>(null);

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [selectedCandidateForProfile, setSelectedCandidateForProfile] = useState<CandidateItem | null>(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [selectedCandidateForStatus, setSelectedCandidateForStatus] = useState<CandidateItem | null>(null);

  const updateMutation = useUpdateCandidateStatusMutation(jobId);
  const retryAiMutation = useRetryAiScoringMutation(jobId);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const { data, isLoading, isError } = useJobCandidatesQuery(jobId, {
    search: search || undefined,
    status: 'all',
    page: 1,
    limit: 200
  });

  const { byStage, terminalCandidates, total } = useMemo(() => {
    const raw: CandidateItem[] = data?.data?.candidates ?? [];
    const fromTime = appliedFrom ? new Date(`${appliedFrom}T00:00:00`).getTime() : null;
    const toTime = appliedTo ? new Date(`${appliedTo}T23:59:59`).getTime() : null;
    const dateFiltered =
      fromTime || toTime
        ? raw.filter((item) => {
            const t = new Date(item.appliedAt).getTime();
            if (isNaN(t)) return false;
            if (fromTime !== null && t < fromTime) return false;
            if (toTime !== null && t > toTime) return false;
            return true;
          })
        : raw;
    const sorted = [...dateFiltered].sort((a, b) => {
      if (sortOrder === 'gpa_desc' || sortOrder === 'gpa_asc') {
        const gpaA = a.candidate?.gpa ?? -1;
        const gpaB = b.candidate?.gpa ?? -1;
        if (gpaA !== gpaB) {
          return sortOrder === 'gpa_desc' ? gpaB - gpaA : gpaA - gpaB;
        }
      }
      const aT = new Date(a.appliedAt).getTime();
      const bT = new Date(b.appliedAt).getTime();
      if (isNaN(aT) || isNaN(bT)) return 0;
      return sortOrder === 'oldest' ? aT - bT : bT - aT;
    });
    const byStageMap: Record<CandidateUpdatableStatus, CandidateItem[]> = {
      applied: [],
      waiting: [],
      passedcv: [],
      interview: [],
      offer: [],
      rejected: []
    };
    const terminal: CandidateItem[] = [];
    for (const item of sorted) {
      const s = item.status as CandidateStatus;
      if (PIPELINE_STAGES.includes(s as CandidateUpdatableStatus)) {
        byStageMap[s as CandidateUpdatableStatus].push(item);
      } else if (TERMINAL_STATUSES.includes(s)) {
        terminal.push(item);
      }
    }
    return { byStage: byStageMap, terminalCandidates: terminal, total: raw.length };
  }, [data?.data?.candidates, appliedFrom, appliedTo, sortOrder]);

  const allCountsByStage = useMemo(() => {
    const raw: CandidateItem[] = data?.data?.candidates ?? [];
    const counts: Record<CandidateUpdatableStatus, number> = {
      applied: 0,
      waiting: 0,
      passedcv: 0,
      interview: 0,
      offer: 0,
      rejected: 0
    };
    for (const item of raw) {
      const s = item.status as CandidateUpdatableStatus;
      if (s in counts) counts[s]++;
    }
    return counts;
  }, [data?.data?.candidates]);

  const handleViewProfile = (item: CandidateItem) => {
    setSelectedCandidateForProfile(item);
    setProfileModalOpen(true);
  };

  const handleUpdateStatus = (item: CandidateItem) => {
    setSelectedCandidateForStatus(item);
    setStatusDialogOpen(true);
  };

  const [interviewPromptCandidate, setInterviewPromptCandidate] = useState<CandidateItem | null>(null);

  const handleConfirmStatusUpdate = ({ status, offerExpiresAt }: { status: CandidateUpdatableStatus; offerExpiresAt?: string }) => {
    if (selectedCandidateForStatus) {
      const candidateItem = selectedCandidateForStatus;
      updateMutation.mutate(
        { applicationId: candidateItem.applicationId, status, offerExpiresAt },
        {
          onSuccess: () => {
            setStatusDialogOpen(false);
            setSelectedCandidateForStatus(null);
            if (status === 'interview') {
              setInterviewPromptCandidate(candidateItem);
            }
          }
        }
      );
    }
  };

  const findItem = (id: string): CandidateItem | undefined => {
    for (const stage of PIPELINE_STAGES) {
      const found = byStage[stage].find((c) => c.applicationId === id);
      if (found) return found;
    }
    return undefined;
  };

  const handleDragStart = ({ active }: DragStartEvent) => setActiveItem(findItem(active.id as string) ?? null);
  const handleDragOver = ({ over }: DragOverEvent) => setOverId(over?.id ? String(over.id) : null);

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveItem(null);
    setOverId(null);
    if (!over) return;
    const draggedId = active.id as string;
    const targetId = over.id as string;
    let targetStage: CandidateUpdatableStatus | null = null;
    if (PIPELINE_STAGES.includes(targetId as CandidateUpdatableStatus)) {
      targetStage = targetId as CandidateUpdatableStatus;
    } else {
      for (const stage of PIPELINE_STAGES) {
        if (byStage[stage].some((c) => c.applicationId === targetId)) {
          targetStage = stage;
          break;
        }
      }
    }
    if (!targetStage) return;
    const item = findItem(draggedId);
    if (!item || item.status === targetStage) return;
    if (targetStage === 'offer') {
      setSelectedCandidateForStatus(item);
      setStatusDialogOpen(true);
      return;
    }
    updateMutation.mutate(
      { applicationId: draggedId, status: targetStage },
      {
        onSuccess: () => {
          if (targetStage === 'interview' && item) {
            setInterviewPromptCandidate(item);
          }
        }
      }
    );
  };

  return {
    searchInput,
    setSearchInput,
    appliedFrom,
    setAppliedFrom,
    appliedTo,
    setAppliedTo,
    sortOrder,
    setSortOrder,
    showTerminal,
    setShowTerminal,
    activeItem,
    overId,
    profileModalOpen,
    selectedCandidateForProfile,
    statusDialogOpen,
    selectedCandidateForStatus,
    interviewPromptCandidate,
    setInterviewPromptCandidate,
    sensors,
    isLoading,
    isError,
    byStage,
    terminalCandidates,
    total,
    allCountsByStage,
    updateMutation,
    retryAiMutation,
    handleViewProfile,
    handleUpdateStatus,
    handleConfirmStatusUpdate,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    closeProfileModal: () => {
      setProfileModalOpen(false);
      setSelectedCandidateForProfile(null);
    },
    closeStatusDialog: () => {
      setStatusDialogOpen(false);
      setSelectedCandidateForStatus(null);
    }
  };
};
