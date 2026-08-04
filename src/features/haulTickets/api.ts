import { delay } from '../../lib/fakeApi';
import { haulTicketsFixture, reconciliationItemsFixture } from '../../mocks/fixtures/haulTickets';
import type {
  DisposalSection,
  HaulTicket,
  LoadSection,
  MeasureSection,
  ReconciliationItem,
  TicketReviewStatus,
} from './types';
import type { GeoLocation, Photo } from '../../types/domain';
import { deriveHaulTicketStatus } from './statusLogic';
import { getTrucks } from '../trucks/api';

const haulTickets: HaulTicket[] = [...haulTicketsFixture];
const reconciliationItems: ReconciliationItem[] = [...reconciliationItemsFixture];

let reconciliationIdCounter = 1000;

export async function getHaulTickets(): Promise<HaulTicket[]> {
  return delay([...haulTickets]);
}

export async function getHaulTicket(id: string): Promise<HaulTicket | undefined> {
  return delay(haulTickets.find((t) => t.id === id));
}

export async function updateHaulTicketReviewStatus(
  id: string,
  reviewStatus: TicketReviewStatus,
): Promise<HaulTicket> {
  const ticket = haulTickets.find((t) => t.id === id);
  if (!ticket) throw new Error(`Haul ticket ${id} not found`);
  ticket.reviewStatus = reviewStatus;
  return delay(ticket);
}

/** Suggests the next sequential paper ticket number — the Field Monitor can still edit it. */
export function getSuggestedPaperTicketBarcode(): string {
  const numbers = haulTickets
    .map((t) => /^PT-(\d+)$/.exec(t.paperTicketBarcode))
    .filter((m): m is RegExpExecArray => Boolean(m))
    .map((m) => parseInt(m[1], 10));
  const next = (numbers.length ? Math.max(...numbers) : 450) + 1;
  return `PT-${String(next).padStart(6, '0')}`;
}

async function computeQuantity(ticket: HaulTicket): Promise<number | undefined> {
  if (!ticket.loadSection || !ticket.measureSection) return undefined;
  const trucks = await getTrucks();
  const truck = trucks.find((t) => t.id === ticket.loadSection?.truckId);
  if (!truck) return undefined;
  return Number(((truck.certifiedCapacityCyd * ticket.measureSection.fullPercent) / 100).toFixed(2));
}

function openReconciliationFor(haulTicketId: string, reason: string) {
  reconciliationIdCounter += 1;
  reconciliationItems.push({
    id: `recon-${reconciliationIdCounter}`,
    haulTicketIds: [haulTicketId],
    reason,
    suggestedMatch: false,
    status: 'Open',
  });
}

export interface StartLoadInput {
  projectId: string;
  paperTicketBarcode: string;
  truckId: string;
  debrisTypeId: string;
  location: GeoLocation;
  monitor: string;
  photos: Photo[];
  signature: string;
}

/** Field Monitor, roadside — Load section (doc §"Workflow 3", Part 1). */
export async function startLoad(input: StartLoadInput): Promise<HaulTicket> {
  const loadSection: LoadSection = {
    monitor: input.monitor,
    truckId: input.truckId,
    debrisTypeId: input.debrisTypeId,
    location: input.location,
    photos: input.photos,
    signature: input.signature,
    timestamp: new Date().toISOString(),
  };

  // "It does not matter which arrives first — they are matched up once both
  // are in hand." If a Measure/Disposal half already showed up under this
  // exact barcode (waiting, or even already flagged for reconciliation
  // because it looked orphaned), attach to it now instead of creating a
  // duplicate — an exact barcode match means it was never actually a typo.
  const existingOrphan = haulTickets.find(
    (t) =>
      t.paperTicketBarcode === input.paperTicketBarcode &&
      t.projectId === input.projectId &&
      !t.loadSection,
  );

  if (existingOrphan) {
    existingOrphan.loadSection = loadSection;
    existingOrphan.computedQuantityCyd = await computeQuantity(existingOrphan);
    existingOrphan.status = deriveHaulTicketStatus(existingOrphan);
    for (const item of reconciliationItems) {
      if (item.status === 'Open' && item.haulTicketIds.includes(existingOrphan.id)) {
        item.status = 'Resolved';
        item.resolvedBy = 'System — barcode matched automatically';
        item.resolvedAt = new Date().toISOString();
      }
    }
    return delay(existingOrphan);
  }

  const ticket: HaulTicket = {
    id: `haul-${Date.now()}`,
    paperTicketBarcode: input.paperTicketBarcode,
    projectId: input.projectId,
    status: deriveHaulTicketStatus({ loadSection }),
    loadSection,
    reviewStatus: 'Pending',
  };
  haulTickets.push(ticket);
  return delay(ticket);
}

/** Read-only lookup used by the Measure screen before submitting. */
export async function findTicketAwaitingMeasure(
  paperTicketBarcode: string,
): Promise<HaulTicket | undefined> {
  return delay(
    haulTickets.find(
      (t) => t.paperTicketBarcode === paperTicketBarcode && t.loadSection && !t.measureSection,
    ),
  );
}

/** Read-only lookup used by the Disposal screen before submitting. */
export async function findTicketAwaitingDisposal(
  paperTicketBarcode: string,
): Promise<HaulTicket | undefined> {
  return delay(
    haulTickets.find(
      (t) =>
        t.paperTicketBarcode === paperTicketBarcode &&
        t.loadSection &&
        t.measureSection &&
        !t.disposalSection,
    ),
  );
}

export interface SubmitMeasureInput {
  projectId: string;
  fullPercent: number;
  location?: GeoLocation;
  dumpSiteId?: string;
  monitor: string;
  photos: Photo[];
  signature: string;
}

export interface SubmitSectionResult {
  matched: boolean;
  ticket: HaulTicket;
}

/**
 * Tower Monitor, dump site — Measure section (doc §"Workflow 3", Part 2).
 * A barcode that doesn't match any ticket awaiting Measure is exactly the
 * doc's "hand-typed number... mistyped" case — rather than fail, it opens a
 * Reconciliation item so a manager can join it by hand.
 */
export async function submitMeasure(
  paperTicketBarcode: string,
  input: SubmitMeasureInput,
): Promise<SubmitSectionResult> {
  const measureSection: MeasureSection = {
    monitor: input.monitor,
    fullPercent: input.fullPercent,
    location: input.location,
    dumpSiteId: input.dumpSiteId,
    photos: input.photos,
    signature: input.signature,
    timestamp: new Date().toISOString(),
  };

  const existing = haulTickets.find(
    (t) => t.paperTicketBarcode === paperTicketBarcode && t.loadSection && !t.measureSection,
  );

  if (existing) {
    existing.measureSection = measureSection;
    existing.computedQuantityCyd = await computeQuantity(existing);
    existing.status = deriveHaulTicketStatus(existing);
    return delay({ matched: true, ticket: existing });
  }

  const orphan: HaulTicket = {
    id: `haul-${Date.now()}`,
    paperTicketBarcode,
    projectId: input.projectId,
    status: 'ReconciliationRequired',
    measureSection,
    reviewStatus: 'Pending',
  };
  haulTickets.push(orphan);
  openReconciliationFor(
    orphan.id,
    `Paper ticket ${paperTicketBarcode} has a Measure record but no matching Load record — likely a mistyped barcode.`,
  );
  return delay({ matched: false, ticket: orphan });
}

export interface SubmitDisposalInput {
  projectId: string;
  monitor: string;
  photos: Photo[];
  signature: string;
}

/** Tower Monitor, leaving the dump site — Disposal section (doc §"Workflow 3", Part 3). */
export async function submitDisposal(
  paperTicketBarcode: string,
  input: SubmitDisposalInput,
): Promise<SubmitSectionResult> {
  const disposalSection: DisposalSection = {
    monitor: input.monitor,
    photos: input.photos,
    signature: input.signature,
    timestamp: new Date().toISOString(),
  };

  const existing = haulTickets.find(
    (t) =>
      t.paperTicketBarcode === paperTicketBarcode &&
      t.loadSection &&
      t.measureSection &&
      !t.disposalSection,
  );

  if (existing) {
    existing.disposalSection = disposalSection;
    existing.status = deriveHaulTicketStatus(existing);
    return delay({ matched: true, ticket: existing });
  }

  const orphan: HaulTicket = {
    id: `haul-${Date.now()}`,
    paperTicketBarcode,
    projectId: input.projectId,
    status: 'ReconciliationRequired',
    disposalSection,
    reviewStatus: 'Pending',
  };
  haulTickets.push(orphan);
  openReconciliationFor(
    orphan.id,
    `Paper ticket ${paperTicketBarcode} has a Disposal record but no matching Load/Measure record — likely a mistyped barcode.`,
  );
  return delay({ matched: false, ticket: orphan });
}

/**
 * Amends a section after a manager requests a Correction. The superseded
 * section is kept on `previousVersions`, not discarded — "any correction
 * creates a new version of the record... nothing is ever quietly
 * overwritten or deleted" (doc §"Workflow 5").
 */
export async function amendLoadSection(
  ticketId: string,
  patch: Omit<LoadSection, 'timestamp'>,
): Promise<HaulTicket> {
  const ticket = haulTickets.find((t) => t.id === ticketId);
  if (!ticket) throw new Error(`Haul ticket ${ticketId} not found`);
  if (ticket.loadSection) {
    ticket.previousVersions = [
      ...(ticket.previousVersions ?? []),
      {
        section: 'load',
        data: ticket.loadSection,
        supersededAt: new Date().toISOString(),
        supersededBy: patch.monitor,
      },
    ];
  }
  ticket.loadSection = { ...patch, timestamp: new Date().toISOString() };
  ticket.status = deriveHaulTicketStatus(ticket);
  ticket.reviewStatus = 'Pending';
  return delay(ticket);
}

export async function amendMeasureSection(
  ticketId: string,
  patch: Omit<MeasureSection, 'timestamp'>,
): Promise<HaulTicket> {
  const ticket = haulTickets.find((t) => t.id === ticketId);
  if (!ticket) throw new Error(`Haul ticket ${ticketId} not found`);
  if (ticket.measureSection) {
    ticket.previousVersions = [
      ...(ticket.previousVersions ?? []),
      {
        section: 'measure',
        data: ticket.measureSection,
        supersededAt: new Date().toISOString(),
        supersededBy: patch.monitor,
      },
    ];
  }
  ticket.measureSection = { ...patch, timestamp: new Date().toISOString() };
  ticket.computedQuantityCyd = await computeQuantity(ticket);
  ticket.status = deriveHaulTicketStatus(ticket);
  ticket.reviewStatus = 'Pending';
  return delay(ticket);
}

export async function amendDisposalSection(
  ticketId: string,
  patch: Omit<DisposalSection, 'timestamp'>,
): Promise<HaulTicket> {
  const ticket = haulTickets.find((t) => t.id === ticketId);
  if (!ticket) throw new Error(`Haul ticket ${ticketId} not found`);
  if (ticket.disposalSection) {
    ticket.previousVersions = [
      ...(ticket.previousVersions ?? []),
      {
        section: 'disposal',
        data: ticket.disposalSection,
        supersededAt: new Date().toISOString(),
        supersededBy: patch.monitor,
      },
    ];
  }
  ticket.disposalSection = { ...patch, timestamp: new Date().toISOString() };
  ticket.status = deriveHaulTicketStatus(ticket);
  ticket.reviewStatus = 'Pending';
  return delay(ticket);
}

export async function getReconciliationItems(): Promise<ReconciliationItem[]> {
  return delay([...reconciliationItems]);
}

/** Manager attaches a second, manually-found ticket to an item that only has one orphan so far. */
export async function addReconciliationCandidate(
  itemId: string,
  ticketId: string,
): Promise<ReconciliationItem> {
  const item = reconciliationItems.find((r) => r.id === itemId);
  if (!item) throw new Error(`Reconciliation item ${itemId} not found`);
  if (!item.haulTicketIds.includes(ticketId)) item.haulTicketIds.push(ticketId);
  return delay(item);
}

/**
 * Merges every ticket listed on a reconciliation item into one canonical
 * record (the first one), deleting the rest — "the manager ... joins them"
 * (doc §"What can go wrong, and how the system handles it").
 */
export async function joinReconciliationTickets(
  itemId: string,
  resolvedBy: string,
): Promise<ReconciliationItem> {
  const item = reconciliationItems.find((r) => r.id === itemId);
  if (!item) throw new Error(`Reconciliation item ${itemId} not found`);
  if (item.haulTicketIds.length < 2) {
    throw new Error('Add a second matching ticket before joining.');
  }

  const [primaryId, ...restIds] = item.haulTicketIds;
  const primary = haulTickets.find((t) => t.id === primaryId);
  if (!primary) throw new Error(`Ticket ${primaryId} not found`);

  for (const id of restIds) {
    const other = haulTickets.find((t) => t.id === id);
    if (!other) continue;
    primary.loadSection = primary.loadSection ?? other.loadSection;
    primary.measureSection = primary.measureSection ?? other.measureSection;
    primary.disposalSection = primary.disposalSection ?? other.disposalSection;
    const index = haulTickets.indexOf(other);
    if (index >= 0) haulTickets.splice(index, 1);
  }

  primary.computedQuantityCyd = await computeQuantity(primary);
  primary.status = deriveHaulTicketStatus(primary);

  item.haulTicketIds = [primary.id];
  item.status = 'Resolved';
  item.resolvedBy = resolvedBy;
  item.resolvedAt = new Date().toISOString();

  return delay(item);
}
