// Shared cross-feature domain types, derived from the Debris Monitoring understanding doc.

export type Role =
  | 'Administrator'
  | 'ProjectManager'
  | 'TruckCertifier'
  | 'FieldMonitor'
  | 'TowerMonitor'
  | 'HtsMonitor'
  | 'ClientViewer';

/** Every role in the system, in the order they're introduced in the doc's §"The People Who Use It". */
export const ALL_ROLES: Role[] = [
  'Administrator',
  'ProjectManager',
  'TruckCertifier',
  'FieldMonitor',
  'TowerMonitor',
  'HtsMonitor',
  'ClientViewer',
];

export interface Photo {
  id: string;
  url: string;
  caption?: string;
  takenAt: string;
}

export interface GeoLocation {
  lat: number;
  lng: number;
  address?: string;
}

export type HaulTicketStatus = 'Complete' | 'TowerPending' | 'ReconciliationRequired';

export type ReviewAction = 'Approve' | 'Reject' | 'Correction' | 'Flag' | 'Close';

export type ReviewableRecordType = 'HaulTicket' | 'HtsTicket';

export interface ReviewHistoryEntry {
  id: string;
  recordType: ReviewableRecordType;
  recordId: string;
  action: ReviewAction;
  actor: string;
  timestamp: string;
  note?: string;
}
