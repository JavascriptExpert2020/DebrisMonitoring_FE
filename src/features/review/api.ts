import { delay } from '../../lib/fakeApi';
import { reviewHistoryFixture } from '../../mocks/fixtures/reviewHistory';
import type { ReviewAction, ReviewHistoryEntry, ReviewableRecordType } from '../../types/domain';
import type { ReviewQueueItem } from './types';
import { getHaulTickets, updateHaulTicketReviewStatus } from '../haulTickets/api';
import { getHtsTickets, updateHtsTicketReviewStatus } from '../htsTickets/api';
import { debrisTypesFixture } from '../../mocks/fixtures/debrisTypes';

const reviewHistory: ReviewHistoryEntry[] = [...reviewHistoryFixture];

let idCounter = 0;
function nextId() {
  idCounter += 1;
  return `review-action-${idCounter}`;
}

function debrisTypeName(id: string): string {
  return debrisTypesFixture.find((d) => d.id === id)?.name ?? id;
}

/** Records pending review (reviewStatus === 'Pending') across both ticket types. */
export async function getReviewQueue(): Promise<ReviewQueueItem[]> {
  const [haulTickets, htsTickets] = await Promise.all([getHaulTickets(), getHtsTickets()]);

  const haulItems: ReviewQueueItem[] = haulTickets
    .filter((t) => t.reviewStatus === 'Pending')
    .map((t) => ({
      recordId: t.id,
      recordType: 'HaulTicket' as ReviewableRecordType,
      paperTicketBarcode: t.paperTicketBarcode,
      projectId: t.projectId,
      submittedAt:
        t.disposalSection?.timestamp ?? t.measureSection?.timestamp ?? t.loadSection?.timestamp ?? '',
      summary: t.loadSection ? `${debrisTypeName(t.loadSection.debrisTypeId)} — ${t.status}` : t.status,
    }));

  const htsItems: ReviewQueueItem[] = htsTickets
    .filter((t) => t.reviewStatus === 'Pending')
    .map((t) => ({
      recordId: t.id,
      recordType: 'HtsTicket' as ReviewableRecordType,
      paperTicketBarcode: t.paperTicketBarcode,
      projectId: t.projectId,
      submittedAt: t.timestamp,
      summary: `${t.type} — ${t.sizeBracket}`,
    }));

  return delay(
    [...haulItems, ...htsItems].sort((a, b) => a.submittedAt.localeCompare(b.submittedAt)),
  );
}

export async function getReviewHistory(recordId: string): Promise<ReviewHistoryEntry[]> {
  return delay(reviewHistory.filter((h) => h.recordId === recordId));
}

/** Bulk lookup used by the reimbursement export to bundle full history for every included record. */
export async function getReviewHistoryForRecords(recordIds: string[]): Promise<ReviewHistoryEntry[]> {
  const idSet = new Set(recordIds);
  return delay(reviewHistory.filter((h) => idSet.has(h.recordId)));
}

interface SubmitReviewActionInput {
  recordId: string;
  recordType: ReviewableRecordType;
  action: ReviewAction;
  actor: string;
  note?: string;
}

const ACTION_TO_REVIEW_STATUS: Record<ReviewAction, string> = {
  Approve: 'Approved',
  Reject: 'Rejected',
  Correction: 'Pending',
  Flag: 'Flagged',
  Close: 'Closed',
};

/**
 * Appends an immutable history entry and updates the record's review status.
 * Nothing is ever overwritten or deleted — a correction just returns the
 * record to Pending for resubmission, per the doc's "nothing is quietly
 * overwritten" requirement.
 */
export async function submitReviewAction(input: SubmitReviewActionInput): Promise<ReviewHistoryEntry> {
  const entry: ReviewHistoryEntry = {
    id: nextId(),
    recordId: input.recordId,
    recordType: input.recordType,
    action: input.action,
    actor: input.actor,
    timestamp: new Date().toISOString(),
    note: input.note,
  };
  reviewHistory.push(entry);

  const nextStatus = ACTION_TO_REVIEW_STATUS[input.action] as
    | 'Pending'
    | 'Approved'
    | 'Rejected'
    | 'Flagged'
    | 'Closed';

  if (input.recordType === 'HaulTicket') {
    await updateHaulTicketReviewStatus(input.recordId, nextStatus);
  } else {
    await updateHtsTicketReviewStatus(input.recordId, nextStatus);
  }

  return delay(entry);
}
