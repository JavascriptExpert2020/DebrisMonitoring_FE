import type { ReviewHistoryEntry } from '../../types/domain';

export const reviewHistoryFixture: ReviewHistoryEntry[] = [
  {
    id: 'review-1',
    recordType: 'HaulTicket',
    recordId: 'haul-1',
    action: 'Approve',
    actor: 'Mo. S',
    timestamp: '2026-07-20T12:00:00Z',
    note: 'All three sections complete, photos clear.',
  },
  {
    id: 'review-2',
    recordType: 'HaulTicket',
    recordId: 'haul-2',
    action: 'Correction',
    actor: 'Jane Doe',
    timestamp: '2026-07-20T10:30:00Z',
    note: 'Load photo was blurry — resubmit with a clearer shot of the debris pile.',
  },
  {
    id: 'review-3',
    recordType: 'HaulTicket',
    recordId: 'haul-6',
    action: 'Flag',
    actor: 'Mo. S',
    timestamp: '2026-07-19T15:00:00Z',
    note: 'Fill percentage (25%) seems low relative to debris type — confirm with tower monitor before approving.',
  },
  {
    id: 'review-4',
    recordType: 'HtsTicket',
    recordId: 'hts-2',
    action: 'Approve',
    actor: 'Mo. S',
    timestamp: '2026-07-21T10:00:00Z',
    note: 'Threat photo clearly shows footpath — qualifies.',
  },
];
