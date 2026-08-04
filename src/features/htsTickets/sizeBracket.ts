import { HTS_SIZE_BRACKETS } from '../../lib/constants';

/** Maps a measured trunk/limb diameter to its pricing bracket (doc §"Workflow 4"). */
export function getSizeBracketLabel(diameterInches: number): string {
  const bracket = HTS_SIZE_BRACKETS.find(
    (b) => diameterInches >= b.minInches && (b.maxInches === null || diameterInches < b.maxInches),
  );
  if (bracket) return bracket.label;
  return diameterInches < HTS_SIZE_BRACKETS[0].minInches
    ? HTS_SIZE_BRACKETS[0].label
    : HTS_SIZE_BRACKETS[HTS_SIZE_BRACKETS.length - 1].label;
}
