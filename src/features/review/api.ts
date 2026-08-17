import { apiClient } from '../../lib/apiClient';
import type { ReviewAction, ReviewHistoryEntry, ReviewableRecordType } from '../../types/domain';
import type { ReviewQueueItem } from './types';

/** Records pending review (reviewStatus === 'Pending') across both ticket types, scoped to the caller's projects. */
export async function getReviewQueue(): Promise<ReviewQueueItem[]> {
  const { data } = await apiClient.get<{ reviewQueue: ReviewQueueItem[] }>('/review/queue');
  return data.reviewQueue;
}

export async function getReviewHistory(recordId: string): Promise<ReviewHistoryEntry[]> {
  const { data } = await apiClient.get<{ reviewHistory: ReviewHistoryEntry[] }>(
    `/review/history/${recordId}`,
  );
  return data.reviewHistory;
}

/** Bulk lookup used by the reimbursement export to bundle full history for every included record. */
export async function getReviewHistoryForRecords(recordIds: string[]): Promise<ReviewHistoryEntry[]> {
  const { data } = await apiClient.get<{ reviewHistory: ReviewHistoryEntry[] }>('/review/history', {
    params: { recordIds: recordIds.join(',') },
  });
  return data.reviewHistory;
}

interface SubmitReviewActionInput {
  recordId: string;
  recordType: ReviewableRecordType;
  action: ReviewAction;
  note?: string;
}

/**
 * Appends an immutable history entry and updates the record's review status
 * in one transactional backend call — nothing is ever overwritten or
 * deleted, a correction just returns the record to Pending for resubmission.
 */
export async function submitReviewAction(input: SubmitReviewActionInput): Promise<ReviewHistoryEntry> {
  const { data } = await apiClient.post<{ reviewHistoryEntry: ReviewHistoryEntry }>(
    '/review/actions',
    input,
  );
  return data.reviewHistoryEntry;
}
