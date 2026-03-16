import type { HrScholarshipApplicationItem } from './types';

export const mapApplicationStatusToUi = (status: string): HrScholarshipApplicationItem['status'] => {
  if (status === 'reviewing') {
    return 'under_review';
  }

  return status as HrScholarshipApplicationItem['status'];
};

