import type { Project } from '../../features/setup/types';

export const projectsFixture: Project[] = [
  {
    id: 'project-1',
    name: 'Hurricane Elena Recovery — Coastal County',
    region: 'Coastal County, FL',
    status: 'Active',
    projectManagerIds: ['user-2'],
    createdAt: '2026-06-02T08:00:00Z',
    contracts: [
      {
        id: 'contract-1',
        contractNumber: 'FEMA-2026-0417',
        contractor: 'Beacon Debris Removal LLC',
        awardedAt: '2026-06-05T00:00:00Z',
      },
      {
        id: 'contract-2',
        contractNumber: 'FEMA-2026-0418',
        contractor: 'Southline Hauling Co.',
        awardedAt: '2026-06-05T00:00:00Z',
      },
    ],
  },
  {
    id: 'project-2',
    name: 'Tropical Storm Marisol — Inland Parish',
    region: 'Inland Parish, LA',
    status: 'Active',
    projectManagerIds: ['user-3'],
    createdAt: '2026-07-01T08:00:00Z',
    contracts: [
      {
        id: 'contract-3',
        contractNumber: 'FEMA-2026-0512',
        contractor: 'Parish Rapid Response',
        awardedAt: '2026-07-03T00:00:00Z',
      },
    ],
  },
];
