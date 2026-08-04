import { delay } from '../../lib/fakeApi';
import { htsTicketsFixture } from '../../mocks/fixtures/htsTickets';
import type { HtsTicket, HtsTicketType, StumpFill } from './types';
import type { TicketReviewStatus } from '../haulTickets/types';
import type { GeoLocation, Photo } from '../../types/domain';
import { getSizeBracketLabel } from './sizeBracket';

const htsTickets: HtsTicket[] = [...htsTicketsFixture];

let barcodeCounter = 8900;
function nextHtsPaperTicketBarcode() {
  barcodeCounter += 1;
  return `PT-HTS-${barcodeCounter}`;
}

export async function getHtsTickets(): Promise<HtsTicket[]> {
  return delay([...htsTickets]);
}

export async function getHtsTicket(id: string): Promise<HtsTicket | undefined> {
  return delay(htsTickets.find((t) => t.id === id));
}

export async function updateHtsTicketReviewStatus(
  id: string,
  reviewStatus: TicketReviewStatus,
): Promise<HtsTicket> {
  const ticket = htsTickets.find((t) => t.id === id);
  if (!ticket) throw new Error(`HTS ticket ${id} not found`);
  ticket.reviewStatus = reviewStatus;
  return delay(ticket);
}

export function getSuggestedHtsPaperTicketBarcode(): string {
  return nextHtsPaperTicketBarcode();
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
  const ticket: HtsTicket = {
    id: `hts-${Date.now()}`,
    paperTicketBarcode: input.paperTicketBarcode,
    projectId: input.projectId,
    type: input.type,
    hazardPhoto: input.hazardPhoto,
    threatPhoto: input.threatPhoto,
    sizePhoto: input.sizePhoto,
    diameterInches: input.diameterInches,
    sizeBracket: getSizeBracketLabel(input.diameterInches),
    location: input.location,
    debrisTypeId: input.debrisTypeId,
    monitor: input.monitor,
    timestamp: new Date().toISOString(),
    signature: input.signature,
    reviewStatus: 'Pending',
  };
  htsTickets.push(ticket);
  return delay(ticket);
}

/** The doc's "extra step" for stumps — done after the stump is pulled and the hole filled. */
export async function addStumpFill(ticketId: string, fill: StumpFill): Promise<HtsTicket> {
  const ticket = htsTickets.find((t) => t.id === ticketId);
  if (!ticket) throw new Error(`HTS ticket ${ticketId} not found`);
  ticket.stumpFill = fill;
  return delay(ticket);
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
  const ticket = htsTickets.find((t) => t.id === ticketId);
  if (!ticket) throw new Error(`HTS ticket ${ticketId} not found`);
  ticket.previousVersions = [
    ...(ticket.previousVersions ?? []),
    {
      data: {
        hazardPhoto: ticket.hazardPhoto,
        threatPhoto: ticket.threatPhoto,
        sizePhoto: ticket.sizePhoto,
        diameterInches: ticket.diameterInches,
        sizeBracket: ticket.sizeBracket,
        location: ticket.location,
        debrisTypeId: ticket.debrisTypeId,
      },
      supersededAt: new Date().toISOString(),
      supersededBy: patch.monitor,
    },
  ];
  ticket.hazardPhoto = patch.hazardPhoto;
  ticket.threatPhoto = patch.threatPhoto;
  ticket.sizePhoto = patch.sizePhoto;
  ticket.diameterInches = patch.diameterInches;
  ticket.sizeBracket = getSizeBracketLabel(patch.diameterInches);
  ticket.location = patch.location;
  ticket.debrisTypeId = patch.debrisTypeId;
  ticket.reviewStatus = 'Pending';
  return delay(ticket);
}
