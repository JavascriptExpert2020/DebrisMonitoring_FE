import type { HaulTicketStatus } from '../../types/domain';

interface TicketSectionsPresence {
  loadSection?: unknown;
  measureSection?: unknown;
  disposalSection?: unknown;
}

/**
 * Derives a ticket's status from which of its three sections have arrived.
 * `ReconciliationRequired` is intentionally out of scope here — it's a
 * cross-record condition (two tickets whose barcodes don't match) that gets
 * set directly on the record once detected, not derived from one ticket's
 * own sections.
 */
export function deriveHaulTicketStatus(ticket: TicketSectionsPresence): HaulTicketStatus {
  const hasAllSections = Boolean(
    ticket.loadSection && ticket.measureSection && ticket.disposalSection,
  );
  return hasAllSections ? 'Complete' : 'TowerPending';
}
