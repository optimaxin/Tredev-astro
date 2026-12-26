import { RAGHAV_EN } from './en';
import { RAGHAV_HI } from './hi';
import { RAGHAV_MR } from './mr';
import { RAGHAV_BN } from './bn';
import { RAGHAV_TA } from './ta';
import { RAGHAV_TE } from './te';

// Per-language string packs for the Raghav booking flow, merged into
// AppContext's TRANSLATIONS so they go through the normal t() lookup (and
// admin content overrides) like every other page.
export const RAGHAV_TRANSLATIONS: Record<string, Record<string, string>> = {
  en: RAGHAV_EN,
  hi: RAGHAV_HI,
  mr: RAGHAV_MR,
  bn: RAGHAV_BN,
  ta: RAGHAV_TA,
  te: RAGHAV_TE,
};
