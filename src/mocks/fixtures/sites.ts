import type { Site } from '../../features/setup/types';

export const sitesFixture: Site[] = [
  {
    id: 'site-1',
    name: 'Zone 4 — Riverside District',
    type: 'WorkZone',
    projectId: 'project-1',
    location: { lat: 27.9506, lng: -82.4572, address: 'Riverside District, Coastal County, FL' },
  },
  {
    id: 'site-2',
    name: 'County Road 12 Debris Yard',
    type: 'DumpSite',
    projectId: 'project-1',
    location: { lat: 27.9701, lng: -82.4321, address: 'County Road 12, Coastal County, FL' },
  },
  {
    id: 'site-3',
    name: 'Zone 1 — Parish Central',
    type: 'WorkZone',
    projectId: 'project-2',
    location: { lat: 30.4515, lng: -91.1871, address: 'Parish Central, Inland Parish, LA' },
  },
  {
    id: 'site-4',
    name: 'Route 8 Temporary Dump Site',
    type: 'DumpSite',
    projectId: 'project-2',
    location: { lat: 30.4602, lng: -91.1544, address: 'Route 8, Inland Parish, LA' },
  },
];
