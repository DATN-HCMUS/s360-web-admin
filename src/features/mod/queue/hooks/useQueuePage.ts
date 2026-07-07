import { useMemo, useReducer } from 'react';
import { useTranslation } from 'react-i18next';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useModerateReportMutation } from './useModerationMutations';
import { useModerationReportsQuery } from './useModerationReportsQuery';
import type { ModerationReport, ModerationStatus, ModerationStatusFilter } from '../model/types';
import { getModerationReportDecisionLabel } from 'shared/status/moderationReportStatus';

type DecisionStatus = Exclude<ModerationStatus, 'pending'>;

interface ModerationQueueState {
  statusFilter: ModerationStatusFilter;
  selectedReport: ModerationReport | null;
  decisionStatus: DecisionStatus;
  decisionReason: string;
}

type ModerationQueueAction =
  | { type: 'setStatusFilter'; payload: ModerationStatusFilter }
  | { type: 'openDecisionDialog'; payload: { report: ModerationReport; status: DecisionStatus } }
  | { type: 'closeDecisionDialog' }
  | { type: 'setDecisionReason'; payload: string };

const INITIAL_STATE: ModerationQueueState = {
  statusFilter: 'pending',
  selectedReport: null,
  decisionStatus: 'approved',
  decisionReason: ''
};

const moderationQueueReducer = (state: ModerationQueueState, action: ModerationQueueAction): ModerationQueueState => {
  if (action.type === 'setStatusFilter') return { ...state, statusFilter: action.payload };
  if (action.type === 'openDecisionDialog')
    return {
      ...state,
      selectedReport: action.payload.report,
      decisionStatus: action.payload.status,
      decisionReason: action.payload.report.decisionReason ?? ''
    };
  if (action.type === 'closeDecisionDialog') return { ...state, selectedReport: null };
  if (action.type === 'setDecisionReason') return { ...state, decisionReason: action.payload };
  return state;
};

export const previewText = (value: string, max = 220): string => (value.length > max ? `${value.slice(0, max)}...` : value);

export function useQueuePage() {
  const { t } = useTranslation();
  const [state, dispatch] = useReducer(moderationQueueReducer, INITIAL_STATE);

  const reportsQuery = useModerationReportsQuery(state.statusFilter);
  const moderateMutation = useModerateReportMutation();

  const reports = useMemo(() => reportsQuery.data?.reports ?? [], [reportsQuery.data?.reports]);

  const openDecisionDialog = (report: ModerationReport, status: DecisionStatus) => {
    dispatch({ type: 'openDecisionDialog', payload: { report, status } });
  };

  const closeDecisionDialog = () => {
    if (moderateMutation.isPending) return;
    dispatch({ type: 'closeDecisionDialog' });
  };

  const submitDecision = () => {
    if (!state.selectedReport) return;

    const reason = state.decisionReason.trim();
    if (!reason) {
      notifyError(t('mod.queue.notify.reasonRequired', 'Vui lòng nhập lý do cho quyết định kiểm duyệt.'));
      return;
    }

    moderateMutation.mutate(
      { reportId: state.selectedReport.id, status: state.decisionStatus, reason },
      {
        onSuccess: () => {
          notifySuccess(
            t('mod.queue.notify.decisionSuccess', 'Đã {{action}} nội dung.', {
              action: getModerationReportDecisionLabel(state.decisionStatus).toLowerCase()
            })
          );
          dispatch({ type: 'closeDecisionDialog' });
        },
        onError: (error: unknown) => {
          const parsed = parseApiError(error, t('mod.queue.notify.decisionError', 'Không thể cập nhật quyết định kiểm duyệt.'));
          notifyError(parsed.message);
        }
      }
    );
  };

  return { state, dispatch, reports, reportsQuery, moderateMutation, openDecisionDialog, closeDecisionDialog, submitDecision };
}
