import type { ChipProps } from '@mui/material';
import { StatusChip } from '../../../components/StatusChip';
import type { HaulTicketStatus } from '../../../types/domain';

const STATUS_COLOR: Record<HaulTicketStatus, ChipProps['color']> = {
  Complete: 'success',
  TowerPending: 'warning',
  ReconciliationRequired: 'error',
};

const STATUS_LABEL: Record<HaulTicketStatus, string> = {
  Complete: 'Complete',
  TowerPending: 'Tower Pending',
  ReconciliationRequired: 'Reconciliation Required',
};

export function TicketStatusBadge({ status }: { status: HaulTicketStatus }) {
  return <StatusChip label={STATUS_LABEL[status]} color={STATUS_COLOR[status]} />;
}
