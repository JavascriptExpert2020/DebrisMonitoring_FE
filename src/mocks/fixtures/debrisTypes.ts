import type { DebrisType } from '../../features/setup/types';

// Pricing is set per project (doc §"Workflow 1"), so the same debris category
// can carry a different rate on a different contract.
export const debrisTypesFixture: DebrisType[] = [
  // Project 1 — Hurricane Elena Recovery
  { id: 'debris-veg-p1', projectId: 'project-1', name: 'Vegetative Debris', category: 'Vegetative', unit: 'cubic yard', unitRate: 8.5 },
  { id: 'debris-cd-p1', projectId: 'project-1', name: 'Construction & Demolition', category: 'Construction & Demolition', unit: 'cubic yard', unitRate: 11.25 },
  { id: 'debris-hts-p1', projectId: 'project-1', name: 'Hazardous Tree', category: 'Hazardous Tree', unit: 'tree', unitRate: 350 },
  { id: 'debris-limb-p1', projectId: 'project-1', name: 'Hanging Limb', category: 'Limb', unit: 'tree', unitRate: 175 },
  { id: 'debris-stump-p1', projectId: 'project-1', name: 'Stump Removal', category: 'Stump', unit: 'tree', unitRate: 225 },

  // Project 2 — Tropical Storm Marisol (negotiated at slightly different rates)
  { id: 'debris-veg-p2', projectId: 'project-2', name: 'Vegetative Debris', category: 'Vegetative', unit: 'cubic yard', unitRate: 9.0 },
  { id: 'debris-cd-p2', projectId: 'project-2', name: 'Construction & Demolition', category: 'Construction & Demolition', unit: 'cubic yard', unitRate: 12.0 },
  { id: 'debris-hts-p2', projectId: 'project-2', name: 'Hazardous Tree', category: 'Hazardous Tree', unit: 'tree', unitRate: 365 },
  { id: 'debris-limb-p2', projectId: 'project-2', name: 'Hanging Limb', category: 'Limb', unit: 'tree', unitRate: 180 },
  { id: 'debris-stump-p2', projectId: 'project-2', name: 'Stump Removal', category: 'Stump', unit: 'tree', unitRate: 240 },
];
