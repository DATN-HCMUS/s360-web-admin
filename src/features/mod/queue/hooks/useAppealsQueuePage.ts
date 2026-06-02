import { useMemo, useReducer } from 'react';
import { useTranslation } from 'react-i18next';
import { notifyError, notifySuccess } from 'utils/notification';
import { parseApiError } from 'shared/api/error';
import { useDebouncedValue } from 'shared/hooks';
import { useModerationAppealsQuery } from './useModerationAppealsQuery';
import { useReviewModerationAppealMutation } from './useModerationMutations';
import type { ModerationAppeal, ModerationAppealStatusFilter, ReviewModerationAppealInput } from '../model/types';

type AppealDecision = ReviewModerationAppealInput['decision'];

interface AppealsQueueState {
  statusFilter: ModerationAppealStatusFilter;
  keyword: string;
  selectedAppeal: ModerationAppeal | null;
  decision: AppealDecision;
  reviewNote: string;
}

type AppealsQueueAction =
  | { type: 'setStatusFilter'; payload: ModerationAppealStatusFilter }
  | { type: 'setKeyword'; payload: string }
  | { type: 'openReviewDialog'; payload: { appeal: ModerationAppeal; decision: AppealDecision } }
  | { type: 'closeReviewDialog' }
  | { type: 'setReviewNote'; payload: string };

const INITIAL_STATE: AppealsQueueState = {
  statusFilter: 'pending',
  keyword: '',
  selectedAppeal: null,
  decision: 'approve',
  reviewNote: ''
};

function appealsQueueReducer(state: AppealsQueueState, action: AppealsQueueAction): AppealsQueueState {
  if (action.type === 'setStatusFilter') return { ...state, statusFilter: action.payload };
  if (action.type === 'setKeyword') return { ...state, keyword: action.payload };
  if (action.type === 'openReviewDialog') {
    return { ...state, selectedAppeal: action.payload.appeal, decision: action.payload.decision, reviewNote: '' };
  }
  if (action.type === 'closeReviewDialog') return { ...state, selectedAppeal: null };
  if (action.type === 'setReviewNote') return { ...state, reviewNote: action.payload };
  return state;
}

export function useAppealsQueuePage() {
  const { t } = useTranslation();
  const [state, dispatch] = useReducer(appealsQueueReducer, INITIAL_STATE);
  const debouncedKeyword = useDebouncedValue(state.keyword, 400);

  const appealsQuery = useModerationAppealsQuery(state.statusFilter, debouncedKeyword);
  const reviewAppealMutation = useReviewModerationAppealMutation();

  const appeals = useMemo(() => appealsQuery.data?.appeals ?? [], [appealsQuery.data?.appeals]);

  const openReviewDialog = (appeal: ModerationAppeal, nextDecision: AppealDecision) => {
    dispatch({ type: 'openReviewDialog', payload: { appeal, decision: nextDecision } });
  };

  const closeReviewDialog = () => {
    if (reviewAppealMutation.isPending) return;
    dispatch({ type: 'closeReviewDialog' });
  };

  const submitReview = () => {
    if (!state.selectedAppeal) return;

    const trimmedNote = state.reviewNote.trim();
    if (trimmedNote.length > 0 && trimmedNote.length < 3) {
      notifyError(t('mod.queue.notify.noteMinLength', 'Ghi chú cần tối thiểu 3 ký tự nếu được nhập.'));
      return;
    }

    reviewAppealMutation.mutate(
      { appealId: state.selectedAppeal.id, decision: state.decision, note: trimmedNote || undefined },
      {
        onSuccess: () => {
          notifySuccess(
            state.decision === 'approve'
              ? t('mod.queue.notify.appealApproved', 'Đã duyệt kháng nghị thành công.')
              : t('mod.queue.notify.appealRejected', 'Đã từ chối kháng nghị thành công.')
          );
          dispatch({ type: 'closeReviewDialog' });
        },
        onError: (error: unknown) => {
          const parsed = parseApiError(error, t('mod.queue.notify.appealError', 'Không thể xử lý kháng nghị lúc này.'));
          notifyError(parsed.message);
        }
      }
    );
  };

  return { state, dispatch, appeals, appealsQuery, reviewAppealMutation, openReviewDialog, closeReviewDialog, submitReview };
}
