# Panchang accuracy check: generated pages vs Drik Panchang

Source for all 8 samples: drikpanchang.com day-panchang (WebFetch, per-city geoname-id, page header confirmed city and date).
Ours = dist/panchang/<city>-<date>/index.html (IST). Diff = ours minus Drik, in minutes. Drik times read via WebFetch summary, not visually checked.
Geoname ids: New Delhi 1261481, Mumbai 1275339, Kolkata 1275004, Bengaluru 1277333, Chennai 1264527, Varanasi 1253405, Ahmedabad 1279233, Ujjain 1253914.
Note: the first Varanasi (1273294) and Ujjain (1253184) ids I tried returned Delhi and Vijayawada. Those results were discarded and both cities refetched with correct ids.

## Timing diffs (min, ours - Drik)
| Sample | Sunrise | Sunset | Rahu Kaal start/end | Abhijit start/end | Tithi end | Nakshatra end |
|---|---|---|---|---|---|---|
| delhi 20 Dec 26 | -1 (07:08/07:09) | 0 | -1/0 | -1/0 | +2 (20:16/20:14) | +1 (14:56/14:55) |
| mumbai 25 Dec 26 | -1 | 0 | 0/-1 | -1/-1 | +3 (23:28/23:25) | +1 |
| kolkata 30 Dec 26 | -1 | 0 | -1/-1 | ours 11:17-12:00, Drik "None" | +2 (12:38/12:36) | +1 |
| bengaluru 5 Jan 27 | 0 | -1 | -1/0 | 0/-1 | +3 (20:42/20:39) | +1 |
| chennai 10 Jan 27 | 0 | -1 | -1/0 | -1/0 | +2 (07:09/07:07) | +1 |
| varanasi 14 Jan 27 | 0 | -1 | 0/-1 | -1/0 | +2 (14:00/13:58) | +1 |
| ahmedabad 20 Jan 27 | -1 | -1 | -1/-1 | ours 12:28-13:12, Drik "None" | +2 (01:13/01:11) | +1 |
| ujjain 25 Jan 27 | 0 | 0 | -1/0 | 0/0 | +2 (08:12/08:10) | +1 |

## Names at sunrise (tithi / nakshatra / yoga / karana)
All 8 samples match Drik on all four names:
Delhi Ekadashi(S)/Ashwini/Parigha/Vanija; Mumbai Dwitiya(K)/Punarvasu/Brahma/Taitila; Kolkata Saptami(K)/Uttara Phalguni/Saubhagya/Bava;
Bengaluru Trayodashi(K)/Jyeshtha/Ganda/Gara (Drik spells it "Garaja", same karana); Chennai Dwitiya(S)/Shravana/Vajra/Kaulava;
Varanasi Shashthi(S)/Uttara Bhadrapada/Parigha/Taitila; Ahmedabad Trayodashi(S)/Mrigashira/Indra/Kaulava; Ujjain Tritiya(K)/Purva Phalguni/Shobhana/Vishti.
Paksha matched where Drik showed it (Delhi, Mumbai, Chennai). Our pages show no yoga or karana end times, so those could not be compared.

## Flags (>3 min for sunrise/sunset/Rahu/Abhijit)
- No sunrise, sunset or Rahu Kaal difference exceeds 1 minute in any sample (max 1 min).
- Abhijit Muhurat: Drik shows "None" for Kolkata (Wednesday) and Ahmedabad (Wednesday) while we print a normal 43-44 min window.
  Both samples are Wednesdays; Drik apparently omits Abhijit on Wednesday (traditional rule: it is considered inauspicious/void on Wednesday).
  This is an inference from two samples, not confirmed from Drik documentation. Our other 6 samples are non-Wednesday and match within 1 min.
  Action to consider: suppress or caveat Abhijit on Wednesdays, or note it in the page copy.
- Largest numeric gap: tithi end +3 min (Mumbai, Bengaluru). Nothing else above 3.

## Likely reasons for the small residuals
- Sunrise/sunset/Rahu/Abhijit are systematically 0 to -1 min: consistent with a slightly different sunrise definition or refraction/rounding
  (upper limb with refraction vs. our value) or truncation vs. rounding of seconds. Not a bug at this scale.
- Tithi end is consistently +2/+3 min late and nakshatra end +1 min late: points to ayanamsa/Moon-longitude model differences (Drik uses Lahiri with its own ephemeris) or
  a coarser root-finding step in our solver. The bias is one-sided (always later), so it is worth checking the solver tolerance in backend/app/services/astrology/panchang.ts (not inspected). Not verified.
- Names agree because no sample had a tithi/nakshatra boundary within a few minutes of sunrise; a boundary case would be the real risk and was not tested.

## Not verified
- Choghadiya first day slot: Drik page does not expose slot times via WebFetch, so no independent comparison was possible.
  Internal check only: first slot starts at our sunrise in every sample, and the first day names (Delhi Udveg Sun, Mumbai Chal Fri, Kolkata Labh Wed,
  Bengaluru Rog Tue, Chennai Udveg Sun, Varanasi Shubh Thu, Ahmedabad Labh Wed, Ujjain Amrit Mon) follow the standard weekday sequence from my own knowledge, not a fetched source.
- Yoga and karana end times (not shown on our pages).
- Drik values were relayed through WebFetch summarization; spot re-check in a browser is advisable before acting on 1-minute differences.
- Single source only; prokerala not used since Drik was available for every sample.
