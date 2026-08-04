import type { HaulTicket } from '../haulTickets/types';
import type { GeoLocation } from '../../types/domain';

export type TruckPhase = 'Load' | 'Measure' | 'Disposal';

export interface TruckScanEvent {
  phase: TruckPhase;
  timestamp: string;
  monitor: string;
  haulTicketId: string;
  paperTicketBarcode: string;
  /** Only the Load phase carries a GPS point per the doc — Measure/Disposal don't. */
  location?: GeoLocation;
}

/**
 * Every individual scan a truck has been part of, across every haul ticket
 * that references it — one entry per section (Load/Measure/Disposal) that
 * has actually arrived, newest first. Nothing here is newly captured; it
 * just surfaces timestamps already stored on each ticket's own sections.
 */
export function getTruckScanHistory(truckId: string, tickets: HaulTicket[]): TruckScanEvent[] {
  const events: TruckScanEvent[] = [];

  for (const ticket of tickets) {
    if (ticket.loadSection?.truckId !== truckId) continue;

    if (ticket.loadSection) {
      events.push({
        phase: 'Load',
        timestamp: ticket.loadSection.timestamp,
        monitor: ticket.loadSection.monitor,
        haulTicketId: ticket.id,
        paperTicketBarcode: ticket.paperTicketBarcode,
        location: ticket.loadSection.location,
      });
    }
    if (ticket.measureSection) {
      events.push({
        phase: 'Measure',
        timestamp: ticket.measureSection.timestamp,
        monitor: ticket.measureSection.monitor,
        haulTicketId: ticket.id,
        paperTicketBarcode: ticket.paperTicketBarcode,
      });
    }
    if (ticket.disposalSection) {
      events.push({
        phase: 'Disposal',
        timestamp: ticket.disposalSection.timestamp,
        monitor: ticket.disposalSection.monitor,
        haulTicketId: ticket.id,
        paperTicketBarcode: ticket.paperTicketBarcode,
      });
    }
  }

  return events.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}

/** Most recent scan only — a thin convenience wrapper over the full history. */
export function getTruckLastActivity(
  truckId: string,
  tickets: HaulTicket[],
): TruckScanEvent | undefined {
  return getTruckScanHistory(truckId, tickets)[0];
}
