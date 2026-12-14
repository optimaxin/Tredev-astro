import { cityPanchangHtml, fmtDate, parseCityPanchangId } from '../../seo/panchangPages';
import type { EmbeddedPanchang } from '../../seo/panchangPages';
import styles from './CityPanchang.module.css';

// The build bakes both the page HTML and its source data (#panchang-data) into
// each /panchang/<city>[-date] shell. This re-renders the same HTML string from
// that data, so the page a visitor sees is exactly what crawlers read.
function readEmbedded(): EmbeddedPanchang | null {
  try {
    const el = document.getElementById('panchang-data');
    return el?.textContent ? (JSON.parse(el.textContent) as EmbeddedPanchang) : null;
  } catch {
    return null;
  }
}

const istToday = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);

export default function CityPanchangPage({ id }: { id: string | number | null }) {
  const parsed = id != null ? parseCityPanchangId(String(id)) : null;
  const e = readEmbedded();
  if (!parsed || !e || e.city !== parsed.city.slug) {
    return (
      <div className={styles.wrap}>
        <h1>Panchang</h1>
        <p>This panchang page isn’t available. <a href="/panchang">Open today’s live panchang</a>.</p>
      </div>
    );
  }
  const stale = e.opts.hub && e.date !== istToday();
  return (
    <div className={styles.wrap}>
      {stale && (
        <p className={styles.notice}>
          This page shows {fmtDate(e.date)}. <a href="/panchang">Open the live panchang for today</a>.
        </p>
      )}
      <div dangerouslySetInnerHTML={{ __html: cityPanchangHtml(parsed.city, e.date, e.data, e.opts) }} />
    </div>
  );
}
