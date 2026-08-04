import type { HtsTicket } from '../../features/htsTickets/types';
import { placeholderPhotoUrl } from '../../lib/placeholderImage';

function photo(seed: string, label: string, takenAt: string) {
  return { id: seed, url: placeholderPhotoUrl(seed, label), caption: label, takenAt };
}

export const htsTicketsFixture: HtsTicket[] = [
  {
    id: 'hts-1',
    paperTicketBarcode: 'PT-HTS-8801',
    projectId: 'project-1',
    type: 'HazardousTree',
    hazardPhoto: photo('hts-1-hazard', 'Leaning oak over road', '2026-07-21T08:00:00Z'),
    threatPhoto: photo('hts-1-threat', 'Public road below', '2026-07-21T08:01:00Z'),
    sizePhoto: photo('hts-1-size', 'Tape measure at trunk — 28 in', '2026-07-21T08:01:30Z'),
    diameterInches: 28,
    sizeBracket: '24"-36"',
    location: { lat: 27.9550, lng: -82.4590, address: 'Oak Ridge Rd, Coastal County, FL' },
    debrisTypeId: 'debris-hts-p1',
    monitor: 'Theo Kim',
    timestamp: '2026-07-21T08:02:00Z',
    signature: 'T. Kim',
    reviewStatus: 'Pending',
  },
  {
    id: 'hts-2',
    paperTicketBarcode: 'PT-HTS-8802',
    projectId: 'project-1',
    type: 'Limb',
    hazardPhoto: photo('hts-2-hazard', 'Hanging limb over path', '2026-07-21T09:10:00Z'),
    threatPhoto: photo('hts-2-threat', 'Footpath below limb', '2026-07-21T09:11:00Z'),
    sizePhoto: photo('hts-2-size', 'Tape measure at limb — 10 in', '2026-07-21T09:11:30Z'),
    diameterInches: 10,
    sizeBracket: '6"-12"',
    location: { lat: 27.9561, lng: -82.4602, address: 'Cypress Trail, Coastal County, FL' },
    debrisTypeId: 'debris-limb-p1',
    monitor: 'Theo Kim',
    timestamp: '2026-07-21T09:12:00Z',
    signature: 'T. Kim',
    reviewStatus: 'Approved',
  },
  {
    id: 'hts-3',
    paperTicketBarcode: 'PT-HTS-8803',
    projectId: 'project-2',
    type: 'Stump',
    hazardPhoto: photo('hts-3-hazard', 'Stump beside driveway', '2026-07-19T15:00:00Z'),
    threatPhoto: photo('hts-3-threat', 'Driveway access blocked', '2026-07-19T15:01:00Z'),
    sizePhoto: photo('hts-3-size', 'Tape measure at stump — 32 in', '2026-07-19T15:01:30Z'),
    diameterInches: 32,
    sizeBracket: '24"-36"',
    location: { lat: 30.4530, lng: -91.1870, address: 'Levee Rd, Inland Parish, LA' },
    debrisTypeId: 'debris-stump-p2',
    monitor: 'Theo Kim',
    timestamp: '2026-07-19T15:02:00Z',
    signature: 'T. Kim',
    stumpFill: {
      photo: photo('hts-3-fill', 'Hole filled and leveled', '2026-07-19T15:40:00Z'),
      dirtVolumeCyd: 1.2,
    },
    reviewStatus: 'Pending',
  },
];
