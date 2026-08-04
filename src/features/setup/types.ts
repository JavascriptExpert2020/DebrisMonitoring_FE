import type { GeoLocation, Role } from '../../types/domain';
import type { DebrisCategory } from '../../lib/constants';

export interface Contract {
  id: string;
  contractNumber: string;
  contractor: string;
  awardedAt: string;
}

export interface Project {
  id: string;
  name: string;
  region: string;
  status: 'Active' | 'Closed';
  contracts: Contract[];
  /** Users (role ProjectManager) assigned to run this project day to day. */
  projectManagerIds: string[];
  createdAt: string;
}

export interface DebrisType {
  id: string;
  name: string;
  category: DebrisCategory;
  unit: 'cubic yard' | 'tree' | 'linear foot';
  unitRate: number;
  /** Pricing is set per project — the same category can pay a different rate on a different contract. */
  projectId: string;
}

export interface Site {
  id: string;
  name: string;
  type: 'WorkZone' | 'DumpSite';
  projectId: string;
  location: GeoLocation;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
  /** Which projects this user can work. Ignored for Administrator, who always sees every project. */
  projectIds: string[];
  /** Captured once and reused — "tap to sign" on every form instead of redrawing. */
  signatureDataUrl?: string;
}
