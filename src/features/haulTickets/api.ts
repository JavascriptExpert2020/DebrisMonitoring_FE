import { apiClient } from '../../lib/apiClient';
import { isNotFoundError } from '../../lib/errorMessage';
import type {
  DisposalSection,
  HaulTicket,
  LoadSection,
  MeasureSection,
  ReconciliationItem,
} from './types';
import type { GeoLocation, Photo } from '../../types/domain';

export async function getHaulTickets(): Promise<HaulTicket[]> {
  const { data } = await apiClient.get<{ haulTickets: HaulTicket[] }>('/haul-tickets');
  return data.haulTickets;
}

export async function getHaulTicket(id: string): Promise<HaulTicket | undefined> {
  try {
    const { data } = await apiClient.get<{ haulTicket: HaulTicket }>(`/haul-tickets/${id}`);
    return data.haulTicket;
  } catch (error) {
    if (isNotFoundError(error)) return undefined;
    throw error;
  }
}

/** Suggests the next sequential paper ticket number — the Field Monitor can still edit it. */
export async function getSuggestedPaperTicketBarcode(): Promise<string> {
  const { data } = await apiClient.get<{ paperTicketBarcode: string }>(
    '/haul-tickets/suggested-barcode',
  );
  return data.paperTicketBarcode;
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
  const { data } = await apiClient.post<{ haulTicket: HaulTicket }>('/haul-tickets/load', input);
  return data.haulTicket;
}

/** Read-only lookup used by the Measure screen before submitting. */
export async function findTicketAwaitingMeasure(
  paperTicketBarcode: string,
): Promise<HaulTicket | undefined> {
  const { data } = await apiClient.get<{ haulTicket: HaulTicket | null }>(
    '/haul-tickets/awaiting-measure',
    { params: { paperTicketBarcode } },
  );
  return data.haulTicket ?? undefined;
}

/** Read-only lookup used by the Disposal screen before submitting. */
export async function findTicketAwaitingDisposal(
  paperTicketBarcode: string,
): Promise<HaulTicket | undefined> {
  const { data } = await apiClient.get<{ haulTicket: HaulTicket | null }>(
    '/haul-tickets/awaiting-disposal',
    { params: { paperTicketBarcode } },
  );
  return data.haulTicket ?? undefined;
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
  const { data } = await apiClient.post<SubmitSectionResult>(
    `/haul-tickets/${encodeURIComponent(paperTicketBarcode)}/measure`,
    input,
  );
  return data;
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
  const { data } = await apiClient.post<SubmitSectionResult>(
    `/haul-tickets/${encodeURIComponent(paperTicketBarcode)}/disposal`,
    input,
  );
  return data;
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
  const { data } = await apiClient.patch<{ haulTicket: HaulTicket }>(
    `/haul-tickets/${ticketId}/load`,
    patch,
  );
  return data.haulTicket;
}

export async function amendMeasureSection(
  ticketId: string,
  patch: Omit<MeasureSection, 'timestamp'>,
): Promise<HaulTicket> {
  const { data } = await apiClient.patch<{ haulTicket: HaulTicket }>(
    `/haul-tickets/${ticketId}/measure`,
    patch,
  );
  return data.haulTicket;
}

export async function amendDisposalSection(
  ticketId: string,
  patch: Omit<DisposalSection, 'timestamp'>,
): Promise<HaulTicket> {
  const { data } = await apiClient.patch<{ haulTicket: HaulTicket }>(
    `/haul-tickets/${ticketId}/disposal`,
    patch,
  );
  return data.haulTicket;
}

export async function getReconciliationItems(): Promise<ReconciliationItem[]> {
  const { data } = await apiClient.get<{ reconciliationItems: ReconciliationItem[] }>(
    '/reconciliation',
  );
  return data.reconciliationItems;
}

/** Manager attaches a second, manually-found ticket to an item that only has one orphan so far. */
export async function addReconciliationCandidate(
  itemId: string,
  ticketId: string,
): Promise<ReconciliationItem> {
  const { data } = await apiClient.post<{ reconciliationItem: ReconciliationItem }>(
    `/reconciliation/${itemId}/candidates`,
    { ticketId },
  );
  return data.reconciliationItem;
}

/**
 * Merges every ticket listed on a reconciliation item into one canonical
 * record (the first one), deleting the rest — "the manager ... joins them"
 * (doc §"What can go wrong, and how the system handles it").
 */
export async function joinReconciliationTickets(itemId: string): Promise<ReconciliationItem> {
  const { data } = await apiClient.post<{ reconciliationItem: ReconciliationItem }>(
    `/reconciliation/${itemId}/join`,
  );
  return data.reconciliationItem;
}
