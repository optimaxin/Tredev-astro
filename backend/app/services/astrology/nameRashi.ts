import { RASHIS } from './zodiac.ts';

// Traditional "guess the Rashi from the first sound of the name" convention
// — used when the exact birth time isn't known, since the Moon-sign-from-
// ephemeris calculation elsewhere in this app substitutes the current clock
// time for an unknown birth time (see BirthDetailsForm.tsx's `timeUnknown`),
// which can occasionally land in the wrong Rashi near a sign-change day.
// This table is independent of that calculation (deliberately NOT applied
// to the underlying chart — Nakshatra/houses/Dasha/doshas all still come
// from the best-effort computed chart) — it only supplies an alternate
// value for the single "Moon Sign" display (see calculators.routes.ts's
// POST /kundli-full and KundliSection.tsx).
//
// Where two Rashis share a letter in the source table (e.g. "T" for both
// Leo and Libra, "SH" for both Virgo and Aquarius — the real classical
// table disambiguates these further by vowel sound, not captured here),
// the first Rashi listed below wins; the duplicate entry is otherwise
// unreachable.
const NAME_RASHI_TABLE: { rashi: (typeof RASHIS)[number]; codes: string[] }[] = [
  { rashi: 'Aries', codes: ['A', 'L', 'E'] },
  { rashi: 'Gemini', codes: ['K', 'CHH', 'GH'] },
  { rashi: 'Cancer', codes: ['H', 'DD'] },
  { rashi: 'Leo', codes: ['M', 'T'] },
  { rashi: 'Virgo', codes: ['P', 'SH', 'TH'] },
  { rashi: 'Libra', codes: ['R', 'T'] },
  { rashi: 'Scorpio', codes: ['N', 'Y'] },
  { rashi: 'Sagittarius', codes: ['BH', 'DH', 'PH'] },
  { rashi: 'Capricorn', codes: ['KH', 'J'] },
  { rashi: 'Aquarius', codes: ['G', 'S', 'SH'] },
  { rashi: 'Pisces', codes: ['D', 'CH', 'Z'] },
];

// Flattened once, longest code first (so "CHH" is tried before "CH" before
// a bare "C" — there is no bare "C" in this table) and de-duplicated,
// keeping only the first (highest-priority) Rashi for a repeated code.
const CODE_TO_RASHI: { code: string; rashi: (typeof RASHIS)[number] }[] = (() => {
  const seen = new Set<string>();
  const flat: { code: string; rashi: (typeof RASHIS)[number] }[] = [];
  for (const { rashi, codes } of NAME_RASHI_TABLE) {
    for (const code of codes) {
      if (seen.has(code)) continue;
      seen.add(code);
      flat.push({ code, rashi });
    }
  }
  return flat.sort((a, b) => b.code.length - a.code.length);
})();

export function rashiFromName(name: string): (typeof RASHIS)[number] | null {
  const upper = name.trim().toUpperCase();
  if (!upper) return null;
  for (const { code, rashi } of CODE_TO_RASHI) {
    if (upper.startsWith(code)) return rashi;
  }
  return null;
}
