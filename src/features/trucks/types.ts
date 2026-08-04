import type { GeoLocation, Photo } from '../../types/domain';

export interface TruckReduction {
  reason: string;
  percent: number;
}

export const TRUCK_TYPES = [
  'Dump Truck',
  'Trailer — Dump',
  'Trailer — Flatbed',
  'Roll-Off',
  'Knuckleboom',
  'Other',
] as const;

export type TruckType = (typeof TRUCK_TYPES)[number];

export interface Truck {
  id: string;
  barcode: string;
  contractor: string;
  truckType: TruckType;
  bedLengthFt: number;
  bedWidthFt: number;
  bedDepthFt: number;
  /** Odd-shaped beds (cone dumps, angled sides) make the L×W×D formula unreliable. */
  isIrregularBed: boolean;
  bedShapeNotes?: string;
  certifiedCapacityCyd: number;
  reductions: TruckReduction[];
  photos: Photo[];
  location?: GeoLocation;
  /** Truck Certifier's digital signature completing the certification form. */
  signature: string;
  certifiedAt: string;
  certifiedBy: string;
  projectId: string;
}
