import type { GeoLocation, HaulTicketStatus, Photo } from '../../types/domain';

interface TicketSectionCommon {
  monitor: string;
  photos: Photo[];
  signature: string;
  timestamp: string;
}

export interface LoadSection extends TicketSectionCommon {
  truckId: string;
  debrisTypeId: string;
  location: GeoLocation;
}

export interface MeasureSection extends TicketSectionCommon {
  fullPercent: number;
  location?: GeoLocation;
  dumpSiteId?: string;
}

export type DisposalSection = TicketSectionCommon;

export type TicketReviewStatus = 'Pending' | 'Approved' | 'Rejected' | 'Flagged' | 'Closed';

export type HaulTicketSectionName = 'load' | 'measure' | 'disposal';

/** A superseded copy of a section — kept so a Correction never quietly overwrites anything. */
export interface SectionVersion {
  section: HaulTicketSectionName;
  data: LoadSection | MeasureSection | DisposalSection;
  supersededAt: string;
  supersededBy: string;
}

export interface HaulTicket {
  id: string;
  paperTicketBarcode: string;
  projectId: string;
  status: HaulTicketStatus;
  loadSection?: LoadSection;
  measureSection?: MeasureSection;
  disposalSection?: DisposalSection;
  computedQuantityCyd?: number;
  reviewStatus: TicketReviewStatus;
  previousVersions?: SectionVersion[];
}

export interface ReconciliationItem {
  id: string;
  haulTicketIds: string[];
  reason: string;
  suggestedMatch: boolean;
  status: 'Open' | 'Resolved';
  resolvedBy?: string;
  resolvedAt?: string;
}
