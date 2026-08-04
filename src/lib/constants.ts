export const DEBRIS_CATEGORIES = [
  'Vegetative',
  'Construction & Demolition',
  'Hazardous Tree',
  'Limb',
  'Stump',
] as const;

export type DebrisCategory = (typeof DEBRIS_CATEGORIES)[number];

/** Trunk/limb diameter brackets used to price hazardous tree work (doc §7). */
export const HTS_SIZE_BRACKETS = [
  { label: '6"-12"', minInches: 6, maxInches: 12 },
  { label: '12"-24"', minInches: 12, maxInches: 24 },
  { label: '24"-36"', minInches: 24, maxInches: 36 },
  { label: '36"+', minInches: 36, maxInches: null },
] as const;

export const DEFAULT_FULL_PERCENT = 75;
