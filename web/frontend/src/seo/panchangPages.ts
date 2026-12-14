// Daily city panchang pages: ids, metadata and the HTML body.
//
// Pure TypeScript (no browser/React/Node imports): the build plugin
// (seoPlugin.ts) computes each day with the backend panchang engine and bakes
// the HTML in; the SPA (CityPanchangPage) re-renders the SAME string from the
// JSON embedded in the page, so what crawlers read and what users see match.

import { CITIES, CITY_BY_SLUG } from './cities.ts';
import type { City } from './cities.ts';

export interface Span { start: string; end: string }
export interface ChoghadiyaSeg { name: string; auspicious: boolean; start: string; end: string }
/** The subset of the backend PanchangResult these pages use. */
export interface PanchangData {
  date: string;
  vara: string;
  tithi: { name: string; paksha: string; number: number; start: string; end: string };
  nakshatra: { name: string; pada: number; start: string; end: string };
  yoga: string;
  karana: string;
  moonRashi: string;
  sunRashi: string;
  maas: string;
  ritu: string;
  samvat: { vikram: number; shaka: number };
  sunrise: string | null;
  sunset: string | null;
  moonrise: string | null;
  moonset: string | null;
  rahuKaal: Span | null;
  yamagandaKaal: Span | null;
  gulikaKaal: Span | null;
  abhijitMuhurat: Span | null;
  vijayaMuhurat: Span | null;
  amritKaal: Span | null;
  sarvarthaSiddhiYoga: boolean;
  choghadiya: { day: ChoghadiyaSeg[]; night: ChoghadiyaSeg[] } | null;
}

export interface PanchangHtmlOptsData { upcomingDates?: string[]; prevDate?: string | null; nextDate?: string | null; hub?: boolean }
export interface EmbeddedPanchang { city: string; date: string; data: PanchangData; opts: PanchangHtmlOptsData }

// ── ids: `delhi` (city hub, build date) or `delhi-2026-12-14` ──────────────
const ID_RE = /^([a-z]+)(?:-(\d{4}-\d{2}-\d{2}))?$/;

export function parseCityPanchangId(id: string): { city: City; date: string | null } | null {
  const m = ID_RE.exec(id);
  if (!m) return null;
  const city = CITY_BY_SLUG.get(m[1]);
  if (!city) return null;
  if (m[2]) {
    const d = new Date(m[2] + 'T00:00:00Z');
    if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== m[2]) return null;
  }
  return { city, date: m[2] ?? null };
}

export const cityPanchangPath = (slug: string, date?: string) => `/panchang/${slug}${date ? '-' + date : ''}`;

// ── formatting (IST) ────────────────────────────────────────────────────────
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const IST_MS = 5.5 * 3600_000;
const ist = (iso: string) => new Date(new Date(iso).getTime() + IST_MS);
const pad = (n: number) => String(n).padStart(2, '0');

export function fmtDate(date: string): string {
  const d = new Date(date + 'T00:00:00Z');
  return `${DAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
export const fmtDateShort = (date: string) => {
  const d = new Date(date + 'T00:00:00Z');
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCFullYear()}`;
};

function clock(iso: string): string {
  const d = ist(iso);
  const h = d.getUTCHours();
  return `${pad(h % 12 || 12)}:${pad(d.getUTCMinutes())} ${h < 12 ? 'AM' : 'PM'}`;
}
/** Time, with the date added when it falls on a different IST day than `base`. */
function when(iso: string, base: string): string {
  const d = ist(iso);
  const day = d.toISOString().slice(0, 10);
  return day === base ? clock(iso) : `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()].slice(0, 3)}, ${clock(iso)}`;
}
/** Abhijit Muhurat is traditionally not observed on Wednesdays. */
const abhijit = (d: PanchangData, base: string) =>
  d.vara === 'Wednesday' ? 'Not observed on Wednesdays' : range(d.abhijitMuhurat, base);
const range = (s: Span | null, base: string) => (s ? `${when(s.start, base)} – ${when(s.end, base)}` : 'Not available');

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ── metadata (data-free, so the SPA can derive it from the id alone) ────────
export function cityPanchangMeta(city: City, date: string | null): { title: string; description: string } {
  if (!date) {
    return {
      title: `Aaj Ka Panchang ${city.name} — Tithi, Nakshatra & Rahu Kaal`,
      description: `Today’s panchang for ${city.name}, ${city.state}: tithi, nakshatra, yoga, karana, sunrise, sunset, Rahu Kaal, Abhijit Muhurat and choghadiya timings in IST.`,
    };
  }
  return {
    title: `Panchang ${city.name} ${fmtDateShort(date)} — Tithi, Rahu Kaal & Choghadiya`,
    description: `Panchang for ${city.name} on ${fmtDate(date)}: tithi, nakshatra, yoga, karana, sunrise, sunset, Rahu Kaal, Abhijit Muhurat and choghadiya timings in IST.`,
  };
}

const row = (k: string, v: string) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`;
const table = (rows: string[]) => `<table><tbody>${rows.join('')}</tbody></table>`;

function choghadiyaTable(label: string, segs: ChoghadiyaSeg[], base: string): string {
  return `<h3>${label}</h3><table><thead><tr><th scope="col">Period</th><th scope="col">Time</th><th scope="col">Nature</th></tr></thead><tbody>${segs
    .map(s => `<tr><td>${esc(s.name)}</td><td>${esc(range(s, base))}</td><td>${s.auspicious ? 'Auspicious' : 'Avoid for new beginnings'}</td></tr>`)
    .join('')}</tbody></table>`;
}

export interface PanchangHtmlOpts {
  /** Hub page (today as of build) also lists the upcoming days. */
  upcomingDates?: string[];
  prevDate?: string | null;
  nextDate?: string | null;
  /** Whether this is the city hub page. */
  hub?: boolean;
}

export function cityPanchangHtml(city: City, date: string, d: PanchangData, o: PanchangHtmlOpts = {}): string {
  const base = date;
  const where = `${city.name}, ${city.state}`;
  const intro =
    `On ${fmtDate(date)} in ${where}, the tithi is ${d.tithi.paksha} paksha ${d.tithi.name} (until ${when(d.tithi.end, base)}), ` +
    `the nakshatra is ${d.nakshatra.name}, pada ${d.nakshatra.pada} (until ${when(d.nakshatra.end, base)}), the yoga is ${d.yoga} and the karana is ${d.karana}. ` +
    `The Sun rises at ${d.sunrise ? clock(d.sunrise) : '—'} and sets at ${d.sunset ? clock(d.sunset) : '—'} (IST). ` +
    `Rahu Kaal is ${range(d.rahuKaal, base)} and Abhijit Muhurat is ${d.vara === 'Wednesday' ? 'not observed on Wednesdays' : range(d.abhijitMuhurat, base)}.`;

  const nav: string[] = [];
  if (o.prevDate) nav.push(`<a href="${cityPanchangPath(city.slug, o.prevDate)}">← ${esc(fmtDateShort(o.prevDate))}</a>`);
  if (!o.hub) nav.push(`<a href="${cityPanchangPath(city.slug)}">Today in ${esc(city.name)}</a>`);
  if (o.nextDate) nav.push(`<a href="${cityPanchangPath(city.slug, o.nextDate)}">${esc(fmtDateShort(o.nextDate))} →</a>`);

  const upcoming = o.upcomingDates?.length
    ? `<h2>Upcoming days in ${esc(city.name)}</h2><ul>${o.upcomingDates
        .map(x => `<li><a href="${cityPanchangPath(city.slug, x)}">Panchang for ${esc(city.name)} on ${esc(fmtDate(x))}</a></li>`)
        .join('')}</ul>`
    : '';

  const others = CITIES.filter(c => c.slug !== city.slug)
    .map(c => `<a href="${cityPanchangPath(c.slug, o.hub ? undefined : date)}">${esc(c.name)}</a>`)
    .join(' · ');

  return [
    `<h1>Panchang for ${esc(city.name)} — ${esc(fmtDate(date))}</h1>`,
    `<p>${esc(intro)}</p>`,
    nav.length ? `<p>${nav.join(' &nbsp; ')}</p>` : '',
    `<h2>Five limbs of the day (Panchang)</h2>`,
    table([
      row('Tithi', `${d.tithi.paksha} ${d.tithi.name} — until ${when(d.tithi.end, base)}`),
      row('Nakshatra', `${d.nakshatra.name} (pada ${d.nakshatra.pada}) — until ${when(d.nakshatra.end, base)}`),
      row('Yoga', d.yoga),
      row('Karana', d.karana),
      row('Vara (weekday)', d.vara),
      row('Moon sign (Rashi)', d.moonRashi),
      row('Sun sign', d.sunRashi),
      row('Lunar month (Amanta)', d.maas),
      row('Ritu (season)', d.ritu),
      row('Vikram Samvat / Shaka Samvat', `${d.samvat.vikram} / ${d.samvat.shaka}`),
    ]),
    `<h2>Sun and Moon timings in ${esc(city.name)}</h2>`,
    table([
      row('Sunrise', d.sunrise ? clock(d.sunrise) : 'Not available'),
      row('Sunset', d.sunset ? clock(d.sunset) : 'Not available'),
      row('Moonrise', d.moonrise ? when(d.moonrise, base) : 'Not available'),
      row('Moonset', d.moonset ? when(d.moonset, base) : 'Not available'),
    ]),
    `<h2>Auspicious and inauspicious timings</h2>`,
    table([
      row('Abhijit Muhurat', abhijit(d, base)),
      row('Vijaya Muhurat', range(d.vijayaMuhurat, base)),
      row('Amrit Kaal', range(d.amritKaal, base)),
      row('Sarvartha Siddhi Yoga', d.sarvarthaSiddhiYoga ? 'Yes, today' : 'No'),
      row('Rahu Kaal', range(d.rahuKaal, base)),
      row('Yamaganda Kaal', range(d.yamagandaKaal, base)),
      row('Gulika Kaal', range(d.gulikaKaal, base)),
    ]),
    d.choghadiya
      ? `<h2>Choghadiya for ${esc(city.name)}</h2>${choghadiyaTable('Day choghadiya', d.choghadiya.day, base)}${choghadiyaTable('Night choghadiya', d.choghadiya.night, base)}`
      : '',
    upcoming,
    `<h2>How this panchang is calculated</h2>`,
    `<p>Timings are computed from astronomical Sun and Moon positions for ${esc(where)} (${city.lat.toFixed(2)}°N, ${city.lon.toFixed(2)}°E) and shown in Indian Standard Time. ` +
      `Tithi, nakshatra, yoga and karana are read at local sunrise, the traditional almanac convention, with the moment each one ends shown beside it. ` +
      `A day can contain more than one tithi or nakshatra, so check the end times (they can differ from other almanacs by a few minutes). Small differences from other almanacs are normal and come from the ayanamsa, the sunrise definition and the city used, so follow your family or priest’s tradition for religious observances.</p>`,
    `<p>See also the <a href="/panchang">live panchang tool</a>, <a href="/choghadiya">choghadiya</a>, <a href="/abhijit-muhurat">Abhijit Muhurat</a> and <a href="/muhurat-finder">muhurat finder</a>.</p>`,
    `<h2>Panchang in other cities</h2><p>${others}</p>`,
  ].join('');
}
