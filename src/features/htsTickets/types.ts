import type { GeoLocation, Photo } from '../../types/domain';
import type { TicketReviewStatus } from '../haulTickets/types';

export interface StumpFill {
  photo: Photo;
  dirtVolumeCyd: number;
}

export type HtsTicketType = 'HazardousTree' | 'Limb' | 'Stump';

/** A superseded snapshot of the ticket's core fields — kept so a Correction never quietly overwrites anything. */
export interface HtsTicketVersion {
  data: Pick<
    HtsTicket,
    | 'hazardPhoto'
    | 'threatPhoto'
    | 'sizePhoto'
    | 'diameterInches'
    | 'sizeBracket'
    | 'location'
    | 'debrisTypeId'
  >;
  supersededAt: string;
  supersededBy: string;
}

export interface HtsTicket {
  id: string;
  paperTicketBarcode: string;
  projectId: string;
  type: HtsTicketType;
  hazardPhoto: Photo;
  threatPhoto: Photo;
  /** Photo showing the actual size measurement (e.g. tape against the trunk). */
  sizePhoto: Photo;
  diameterInches: number;
  sizeBracket: string;
  location: GeoLocation;
  debrisTypeId: string;
  monitor: string;
  timestamp: string;
  signature: string;
  stumpFill?: StumpFill;
  reviewStatus: TicketReviewStatus;
  previousVersions?: HtsTicketVersion[];
}
