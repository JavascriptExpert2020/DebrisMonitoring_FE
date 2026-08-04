import type { HaulTicket, ReconciliationItem } from '../../features/haulTickets/types';
import { placeholderPhotoUrl } from '../../lib/placeholderImage';

function photo(seed: string, label: string, takenAt: string) {
  return { id: seed, url: placeholderPhotoUrl(seed, label), caption: label, takenAt };
}

export const haulTicketsFixture: HaulTicket[] = [
  {
    id: 'haul-1',
    paperTicketBarcode: 'PT-000451',
    projectId: 'project-1',
    status: 'Complete',
    reviewStatus: 'Approved',
    loadSection: {
      monitor: 'Sam Okafor',
      truckId: 'truck-1',
      debrisTypeId: 'debris-veg-p1',
      location: { lat: 27.9512, lng: -82.4561, address: '412 Palm St, Coastal County, FL' },
      photos: [photo('haul-1-load', 'Load — Palm St pile', '2026-07-20T08:12:00Z')],
      signature: 'S. Okafor',
      timestamp: '2026-07-20T08:12:00Z',
    },
    measureSection: {
      monitor: 'Lena Brooks',
      fullPercent: 75,
      photos: [photo('haul-1-measure', 'Truck bed at 75%', '2026-07-20T08:47:00Z')],
      signature: 'L. Brooks',
      timestamp: '2026-07-20T08:47:00Z',
    },
    disposalSection: {
      monitor: 'Lena Brooks',
      photos: [photo('haul-1-disposal', 'Empty bed after dump', '2026-07-20T08:52:00Z')],
      signature: 'L. Brooks',
      timestamp: '2026-07-20T08:52:00Z',
    },
    computedQuantityCyd: 22.5,
  },
  {
    id: 'haul-2',
    paperTicketBarcode: 'PT-000452',
    projectId: 'project-1',
    status: 'Complete',
    reviewStatus: 'Pending',
    loadSection: {
      monitor: 'Sam Okafor',
      truckId: 'truck-2',
      debrisTypeId: 'debris-cd-p1',
      location: { lat: 27.9518, lng: -82.4549, address: '88 Marina Ave, Coastal County, FL' },
      photos: [photo('haul-2-load', 'Load — Marina Ave debris', '2026-07-20T09:05:00Z')],
      signature: 'S. Okafor',
      timestamp: '2026-07-20T09:05:00Z',
    },
    measureSection: {
      monitor: 'Lena Brooks',
      fullPercent: 100,
      photos: [photo('haul-2-measure', 'Truck bed at 100%', '2026-07-20T09:40:00Z')],
      signature: 'L. Brooks',
      timestamp: '2026-07-20T09:40:00Z',
    },
    disposalSection: {
      monitor: 'Lena Brooks',
      photos: [photo('haul-2-disposal', 'Empty bed after dump', '2026-07-20T09:45:00Z')],
      signature: 'L. Brooks',
      timestamp: '2026-07-20T09:45:00Z',
    },
    computedQuantityCyd: 21.6,
  },
  {
    id: 'haul-3',
    paperTicketBarcode: 'PT-000453',
    projectId: 'project-1',
    status: 'TowerPending',
    reviewStatus: 'Pending',
    loadSection: {
      monitor: 'Sam Okafor',
      truckId: 'truck-3',
      debrisTypeId: 'debris-veg-p1',
      location: { lat: 27.9530, lng: -82.4570, address: '201 Bayshore Dr, Coastal County, FL' },
      photos: [photo('haul-3-load', 'Load — Bayshore Dr pile', '2026-07-20T10:15:00Z')],
      signature: 'S. Okafor',
      timestamp: '2026-07-20T10:15:00Z',
    },
  },
  {
    id: 'haul-4',
    paperTicketBarcode: 'PT-000454',
    projectId: 'project-1',
    status: 'ReconciliationRequired',
    reviewStatus: 'Pending',
    loadSection: {
      monitor: 'Sam Okafor',
      truckId: 'truck-1',
      debrisTypeId: 'debris-veg-p1',
      location: { lat: 27.9540, lng: -82.4580, address: '55 Harbor Rd, Coastal County, FL' },
      photos: [photo('haul-4-load', 'Load — Harbor Rd pile', '2026-07-20T11:00:00Z')],
      signature: 'S. Okafor',
      timestamp: '2026-07-20T11:00:00Z',
    },
  },
  {
    id: 'haul-5',
    paperTicketBarcode: 'PT-000459',
    projectId: 'project-1',
    status: 'ReconciliationRequired',
    reviewStatus: 'Pending',
    measureSection: {
      monitor: 'Lena Brooks',
      fullPercent: 50,
      photos: [photo('haul-5-measure', 'Truck bed at 50%', '2026-07-20T11:35:00Z')],
      signature: 'L. Brooks',
      timestamp: '2026-07-20T11:35:00Z',
    },
  },
  {
    id: 'haul-6',
    paperTicketBarcode: 'PT-000460',
    projectId: 'project-2',
    status: 'Complete',
    reviewStatus: 'Flagged',
    loadSection: {
      monitor: 'Sam Okafor',
      truckId: 'truck-4',
      debrisTypeId: 'debris-cd-p2',
      location: { lat: 30.4520, lng: -91.1860, address: '77 Levee Rd, Inland Parish, LA' },
      photos: [photo('haul-6-load', 'Load — Levee Rd debris', '2026-07-19T13:20:00Z')],
      signature: 'S. Okafor',
      timestamp: '2026-07-19T13:20:00Z',
    },
    measureSection: {
      monitor: 'Lena Brooks',
      fullPercent: 25,
      photos: [photo('haul-6-measure', 'Truck bed at 25%', '2026-07-19T13:55:00Z')],
      signature: 'L. Brooks',
      timestamp: '2026-07-19T13:55:00Z',
    },
    disposalSection: {
      monitor: 'Lena Brooks',
      photos: [photo('haul-6-disposal', 'Empty bed after dump', '2026-07-19T14:00:00Z')],
      signature: 'L. Brooks',
      timestamp: '2026-07-19T14:00:00Z',
    },
    computedQuantityCyd: 5.5,
  },
];

export const reconciliationItemsFixture: ReconciliationItem[] = [
  {
    id: 'recon-1',
    haulTicketIds: ['haul-4', 'haul-5'],
    reason: 'Paper ticket numbers differ by one digit (PT-000454 vs PT-000459) — likely a mistyped barcode.',
    suggestedMatch: true,
    status: 'Open',
  },
];
