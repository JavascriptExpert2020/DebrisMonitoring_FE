import type { ReviewableRecordType } from '../../types/domain';

export interface ReviewQueueItem {
  recordId: string;
  recordType: ReviewableRecordType;
  paperTicketBarcode: string;
  projectId: string;
  submittedAt: string;
  summary: string;
}
