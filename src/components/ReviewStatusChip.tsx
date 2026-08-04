import type { ChipProps } from '@mui/material';
import { StatusChip } from './StatusChip';
import type { TicketReviewStatus } from '../features/haulTickets/types';

const COLOR: Record<TicketReviewStatus, ChipProps['color']> = {
  Pending: 'default',
  Approved: 'success',
  Rejected: 'error',
  Flagged: 'warning',
  Closed: 'default',
};

export function ReviewStatusChip({ status }: { status: TicketReviewStatus }) {
  return <StatusChip label={status} color={COLOR[status]} />;
}
