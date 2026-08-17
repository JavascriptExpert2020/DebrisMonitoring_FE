import { apiClient } from '../../lib/apiClient';
import { isNotFoundError } from '../../lib/errorMessage';
import type { HtsTicket, HtsTicketType, StumpFill } from './types';
import type { GeoLocation, Photo } from '../../types/domain';

export async function getHtsTickets(): Promise<HtsTicket[]> {
  const { data } = await apiClient.get<{ htsTickets: HtsTicket[] }>('/hts-tickets');
  return data.htsTickets;
}

export async function getHtsTicket(id: string): Promise<HtsTicket | undefined> {
  try {
    const { data } = await apiClient.get<{ htsTicket: HtsTicket }>(`/hts-tickets/${id}`);
    return data.htsTicket;
  } catch (error) {
    if (isNotFoundError(error)) return undefined;
    throw error;
  }
}

export async function getSuggestedHtsPaperTicketBarcode(): Promise<string> {
  const { data } = await apiClient.get<{ paperTicketBarcode: string }>(
    '/hts-tickets/suggested-barcode',
  );
  return data.paperTicketBarcode;
}

export interface CreateHtsTicketInput {
  projectId: string;
  paperTicketBarcode: string;
  type: HtsTicketType;
  hazardPhoto: Photo;
  threatPhoto: Photo;
  sizePhoto: Photo;
  diameterInches: number;
  location: GeoLocation;
  debrisTypeId: string;
  monitor: string;
  signature: string;
}

/** HTS Monitor — documents the hazard before the crew cuts (doc §"Workflow 4"). */
export async function createHtsTicket(input: CreateHtsTicketInput): Promise<HtsTicket> {
  const { data } = await apiClient.post<{ htsTicket: HtsTicket }>('/hts-tickets', input);
  return data.htsTicket;
}

/** The doc's "extra step" for stumps — done after the stump is pulled and the hole filled. */
export async function addStumpFill(ticketId: string, fill: StumpFill): Promise<HtsTicket> {
  const { data } = await apiClient.post<{ htsTicket: HtsTicket }>(
    `/hts-tickets/${ticketId}/stump-fill`,
    fill,
  );
  return data.htsTicket;
}

export interface AmendHtsTicketInput {
  hazardPhoto: Photo;
  threatPhoto: Photo;
  sizePhoto: Photo;
  diameterInches: number;
  location: GeoLocation;
  debrisTypeId: string;
  monitor: string;
}

/**
 * Amends the ticket after a manager requests a Correction — the superseded
 * fields are kept on `previousVersions`, never overwritten (doc §"Workflow 5").
 */
export async function amendHtsTicket(ticketId: string, patch: AmendHtsTicketInput): Promise<HtsTicket> {
  const { data } = await apiClient.patch<{ htsTicket: HtsTicket }>(`/hts-tickets/${ticketId}`, patch);
  return data.htsTicket;
}
