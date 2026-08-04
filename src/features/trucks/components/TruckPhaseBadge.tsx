import type { ChipProps } from '@mui/material';
import { StatusChip } from '../../../components/StatusChip';
import type { TruckPhase } from '../lastActivity';

const PHASE_COLOR: Record<TruckPhase, ChipProps['color']> = {
  Load: 'info',
  Measure: 'warning',
  Disposal: 'success',
};

const PHASE_LABEL: Record<TruckPhase, string> = {
  Load: 'Load — Roadside',
  Measure: 'Measure — Dump Site',
  Disposal: 'Disposal — Dump Site',
};

export function TruckPhaseBadge({ phase }: { phase: TruckPhase }) {
  return <StatusChip label={PHASE_LABEL[phase]} color={PHASE_COLOR[phase]} />;
}
