import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppContext } from '../../context/AppContext';
import CelestialBackdrop from '../../components/CelestialBackdrop/CelestialBackdrop';
import AncientDatePicker from '../../components/AncientDatePicker/AncientDatePicker';
import { calculatorService, CalculatorApiError } from '../../services/calculatorService';
import type { PanchangResult } from '../../services/calculatorService';
import { contentService } from '../../services/contentService';
import type { DailyShlok } from '../../services/contentService';
import { istHourFraction } from '../../utils/istTime';
import { hindiTime24, isValidInterval } from '../../utils/panchangHindi';
import { PANCHANG_LANGS, panchangDayLabel, formatPanchangTransition, panchangLocale, pn, toPanchangLang } from '../../utils/panchangI18n';
import type { PanchangLang } from '../../utils/panchangI18n';
import { panchangText } from '../../utils/panchangText';
import PanchangSharePoster from './PanchangSharePoster';
import styles from './Panchang.module.css';

function todayDateString(): string {
  return new Date().toISOString().slice(0, 10);
}

// Sun/moon position arc spanning the FULL 24-hour day-night cycle (not just
// daylight) — during the day the Sun moves left-to-right along the arc,
// Rise-to-Set; after sunset the Moon takes over the SAME arc, moving
// Set-to-(next)Rise, so the marker always reflects the real current time
// instead of parking at one end all night. Also names the current Prahar —
// each of day and night classically divides into 4 equal Prahars.
function SunArc({ sunriseHour, sunsetHour, moonPhase, lang }: { sunriseHour: number; sunsetHour: number; moonPhase: number; lang: PanchangLang }) {
  const currentHour = istHourFraction(new Date().toISOString());
  const dayLength = Math.max(0.01, sunsetHour - sunriseHour);
  const nightLength = Math.max(0.01, 24 - dayLength);
  const isDay = currentHour >= sunriseHour && currentHour < sunsetHour;

  const progress = isDay
    ? (currentHour - sunriseHour) / dayLength
    : (((currentHour >= sunsetHour ? currentHour - sunsetHour : currentHour + 24 - sunsetHour)) / nightLength);
  const praharNumber = Math.min(4, Math.floor(progress * 4) + 1);
  const praharLabel = panchangText(lang)[isDay ? 'praharDay' : 'praharNight'].replace('{n}', String(praharNumber));

  const angle = Math.PI * Math.min(1, Math.max(0, progress));
  const cx = 20 + Math.cos(Math.PI - angle) * 80;
  const cy = 105 - Math.sin(angle) * 70;

  const moonX = 170;
  const moonY = 30;

  return (
      <svg viewBox="0 0 200 120" className={styles.arc}>
        <defs>
          <linearGradient id="sunArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--gold-primary)" stopOpacity="0.15" />
            <stop offset="50%" stopColor="var(--gold-primary)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--sacred-accent)" stopOpacity="0.15" />
          </linearGradient>
          <linearGradient id="moonGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--gold-primary)" stopOpacity="0.8" />
            <stop offset="100%" stopColor="var(--gold-primary)" stopOpacity="0.3" />
          </linearGradient>
          <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--gold-primary)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--gold-primary)" stopOpacity="0" />
          </radialGradient>
          {/* Was a hardcoded cream (#F1E9DC) — that's this site's dark-theme
              --text-primary, so it read fine on the dark card background but
              vanished into the light theme's near-white card. --gold-primary
              (already used for the Sun marker above) stays visible on both
              themes' card backgrounds. */}
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--gold-primary)" stopOpacity="0.35" />
            <stop offset="100%" stopColor="var(--gold-primary)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ground line */}
        <line x1="10" y1="108" x2="190" y2="108" stroke="rgba(181,138,59,0.18)" strokeWidth="1" />

        {/* Day/night arc — same path, walked by Sun by day and Moon by night */}
        <path
          d="M 20 108 Q 100 20 180 108"
          fill="none"
          stroke="url(#sunArcGrad)"
          strokeWidth="1.5"
          strokeDasharray="3 2"
        />

        {isDay ? (
          <>
            <ellipse cx={cx} cy={cy} rx="12" ry="12" fill="url(#sunGlow)" />
            <circle cx={cx} cy={cy} r="5" fill="none" stroke="var(--gold-primary)" strokeWidth="1.2" />
            <circle cx={cx} cy={cy} r="2.5" fill="var(--gold-primary)" opacity="0.85" />
          </>
        ) : (
          <>
            <ellipse cx={cx} cy={cy} rx="12" ry="12" fill="url(#moonGlow)" />
            <circle cx={cx} cy={cy} r="4.5" fill="var(--gold-primary)" opacity="0.9" />
          </>
        )}

        {/* Rise/Set labels */}
        <text x="18" y="119" fontSize="7" fill="rgba(181,138,59,0.5)" fontFamily="DM Sans, sans-serif">Rise</text>
        <text x="170" y="119" fontSize="7" fill="rgba(181,138,59,0.5)" fontFamily="DM Sans, sans-serif">Set</text>

        {/* Prahar label */}
        <text x="100" y="14" textAnchor="middle" fontSize="8" fill="var(--gold-primary)" fontFamily="DM Sans, sans-serif" fontWeight="600">{praharLabel}</text>

        {/* Tithi-based moon phase (independent of time of day/night) — uses
            --gold-primary rather than a hardcoded cream so it stays visible
            on the light theme's card background too (see moonGlow above). */}
        <circle cx={moonX} cy={moonY} r="10" fill="var(--gold-primary)" fillOpacity="0.08" stroke="var(--gold-primary)" strokeOpacity="0.4" strokeWidth="0.75" />
        <path
          d={`M ${moonX} ${moonY - 10} A 10 10 0 0 1 ${moonX} ${moonY + 10} A ${10 * (0.5 - moonPhase) * 2} 10 0 0 0 ${moonX} ${moonY - 10}`}
          fill="var(--gold-primary)"
          fillOpacity="0.65"
        />
        <text x={moonX} y={moonY + 18} fontSize="7" fill="var(--gold-primary)" fillOpacity="0.6" fontFamily="DM Sans, sans-serif" textAnchor="middle">☽</text>
      </svg>
  );
}

export default function Panchang() {
  const { isLoggedIn, setShowLoginModal, setPendingAction, pendingAction, t, currentUser, theme, language: siteLanguage } = useAppContext();
  // Starts in sync with the site-wide language picker (any of the six site
  // languages), but stays a separate bit of local state so the language
  // selector on this card can still change just this card on its own.
  // `translate="no"` on the card (see the render below) still matters for the
  // non-English languages — a visitor's own browser translate feature would
  // otherwise re-translate this card's real text as if it were garbled English.
  const [lang, setLang] = useState<PanchangLang>(toPanchangLang(siteLanguage));
  useEffect(() => { setLang(toPanchangLang(siteLanguage)); }, [siteLanguage]);
  const T = panchangText(lang);
  const [location, setLocation] = useState('New Delhi, India');
  const [inputValue, setInputValue] = useState('');
  const [showInput, setShowInput] = useState(false);
  const [selectedDate, setSelectedDate] = useState(todayDateString());
  const [data, setData] = useState<PanchangResult | null>(null);
  // The day's shlok, set by staff in the admin console (Daily Shlok page).
  // Null is the normal "nothing queued for this date" state — the footer
  // then keeps its own built-in line.
  const [shlok, setShlok] = useState<DailyShlok | null>(null);
  const [error, setError] = useState('');
  const [changing, setChanging] = useState(false);
  const [sharing, setSharing] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  // The shared image is deliberately NOT a screenshot of the on-page card —
  // it captures PanchangSharePoster instead, an off-screen traditional
  // almanac-poster layout built for sharing. The site keeps its own
  // dashboard look; only what leaves the site changes.
  const posterRef = useRef<HTMLDivElement>(null);

  const shareCard = useCallback(async () => {
    if (!posterRef.current) return;
    setSharing(true);
    try {
      const { default: html2canvas } = await import('html2canvas');
      // Fixed 900px-wide poster, so no windowWidth override is needed — it
      // lays out identically on phone and desktop. The explicit opaque
      // background still matters: backgroundColor: null once produced a
      // fully transparent PNG here, since html2canvas won't reliably paint
      // a background it didn't capture itself — and it has to match the
      // poster's own theme, not a fixed colour.
      // scale 2 on a 900x1240 poster is a 1800x2480 canvas — around 4.5M
      // pixels held twice over (canvas + JPEG encode). That is what a phone
      // runs out of memory on, and the slower render also outlives the
      // user-activation window share() needs (see below). 1.5 still lands
      // ~1350px wide, past what WhatsApp and Instagram re-encode to anyway.
      const canvas = await html2canvas(posterRef.current, {
        scale: 1.5,
        backgroundColor: theme === 'light' ? '#faf5e9' : '#1a0c04',
      });
      const blob: Blob | null = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.92));
      // Was a bare `return` — on the browsers where toBlob gives up on a
      // large canvas, the button just went quiet with nothing shown.
      if (!blob) throw new Error('canvas.toBlob returned null');

      const saveToDevice = () => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `panchang-${data?.date ?? todayDateString()}.jpg`;
        // In the document and revoked later, not detached and revoked in the
        // same tick: a detached anchor's click is ignored outright by
        // Firefox, and revoking immediately can pull the blob out from under
        // a download the browser hasn't started reading yet — between them
        // that's a Save button that silently does nothing.
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      };

      const file = new File([blob], 'panchang.jpg', { type: 'image/jpeg' });
      const nav = navigator as Navigator & { canShare?: (data: { files: File[] }) => boolean; share?: (data: { files: File[]; title?: string }) => Promise<void> };
      if (nav.canShare?.({ files: [file] }) && nav.share) {
        try {
          await nav.share({ files: [file], title: T.sacredPanchang });
        } catch (shareErr) {
          // Dismissing the share sheet rejects with AbortError. That's the
          // user saying no, not a failure — telling them the image couldn't
          // be created is both wrong and alarming.
          if ((shareErr as Error)?.name === 'AbortError') return;
          // Everything else here is the browser refusing the share rather
          // than the image being bad: Chrome drops the transient user
          // activation share() requires a few seconds after the tap, and
          // rendering this poster regularly takes longer than that on a
          // phone (NotAllowedError). The image exists either way, so hand
          // it over as a download instead of reporting a failure.
          console.warn('[panchang-share] share sheet unavailable, saving instead:', shareErr);
          saveToDevice();
        }
      } else {
        saveToDevice();
      }
    } catch (err) {
      // Logged, not just swallowed — html2canvas fails for reasons the user
      // can do nothing about (an unsupported CSS colour function, a tainted
      // image), and without this the only evidence left is the generic
      // message below.
      console.error('[panchang-share] could not render the poster:', err);
      setError('Could not create the shareable image. Please try again.');
    } finally {
      setSharing(false);
    }
  }, [data, T, theme]);

  const loadFor = useCallback((place: string, date: string) => {
    setChanging(true);
    setError('');
    calculatorService.geocode(place)
      .then(geo => calculatorService.panchang(date, geo.latitude, geo.longitude).then(result => ({ geo, result })))
      .then(({ geo, result }) => {
        setData(result);
        setLocation(geo.displayName);
      })
      .catch(err => setError(err instanceof CalculatorApiError ? err.message : 'Could not load that Panchang. Please try again.'))
      .finally(() => setChanging(false));
  }, []);

  useEffect(() => { loadFor(location, selectedDate); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Keyed to the date alone, not the location: the shlok is the same
  // everywhere, so browsing to another city shouldn't refetch it. A failure
  // here is deliberately silent — the footer just keeps its default line
  // rather than showing an error over a decorative line.
  useEffect(() => {
    let stale = false;
    contentService.getDailyShlok(selectedDate)
      .then(result => { if (!stale) setShlok(result); })
      .catch(() => { if (!stale) setShlok(null); });
    return () => { stale = true; };
  }, [selectedDate]);

  const handleDateChange = (val: string) => {
    setSelectedDate(val);
    loadFor(location, val);
  };

  useEffect(() => {
    if (isLoggedIn && pendingAction === 'panchang-location') {
      setShowInput(true);
      setPendingAction(null);
    }
  }, [isLoggedIn, pendingAction]);

  const applyLocation = useCallback(() => {
    if (!isLoggedIn) {
      setPendingAction('panchang-location');
      setShowLoginModal(true);
      setShowInput(false);
      return;
    }
    if (!inputValue.trim()) return;
    loadFor(inputValue.trim(), selectedDate);
    setShowInput(false);
    setInputValue('');
  }, [inputValue, isLoggedIn, setPendingAction, setShowLoginModal, loadFor, selectedDate]);

  const handleChangeLocation = () => {
    if (!isLoggedIn) {
      setPendingAction('panchang-location');
      setShowLoginModal(true);
      return;
    }
    setShowInput(true);
  };

  const fullTithiNumber = data ? (data.tithi.paksha === 'Shukla' ? data.tithi.number : data.tithi.number + 15) : 1;
  const moonPhase = ((fullTithiNumber - 0.5) * 12) / 360; // 0 = new moon, 0.5 = full moon — derived from the real tithi, not hardcoded

  // A window that crosses midnight (the Tithi range regularly does) reads as
  // a same-day few-minute gap without something marking that the end time is
  // actually the next day — "7:09 AM to 7:46 AM" looks like a 37-minute
  // window instead of the ~24 hours it really spans. Both ends go through the
  // one shared transition formatter (utils/panchangHindi) so the card, the
  // share poster and anything else added later all mark a rollover the same
  // way, and all of them compare real instants rather than clock strings.
  const toRange = (start: string, end: string) => {
    if (!isValidInterval(start, end)) return '—';
    const from = formatPanchangTransition(start, selectedDate, lang);
    const to = formatPanchangTransition(end, selectedDate, lang);
    // En dash rather than the word "to" in English: same meaning, two
    // characters shorter, which is what lets the muhurat pills sit two per
    // row on a phone without their text wrapping. The other languages keep
    // their own word for "to" — "–" between two non-Latin-formatted times
    // reads as a typo there.
    return `${from} ${T.rangeTo} ${to}`;
  };
  // Staff's shlok for this date when there is one, otherwise the line this
  // card has always carried.
  // Staff only write the shlok in English and Devanagari, so the other
  // languages show the Devanagari text (it is Sanskrit) rather than English.
  const shlokLine = (lang === 'en' ? shlok?.textEn : (shlok?.textHi || shlok?.textEn)) || T.defaultShlok;
  const paksha = data ? pn(lang, 'paksha', data.tithi.paksha) : '';
  // The 3 fields people glance at first, called out as bigger hero chips
  // above the denser field grid instead of competing equally with everything else.
  // Sub-block under the Tithi tile — the tithi shown is the one active RIGHT
  // NOW (not a fixed "as of sunrise" value that could already be stale by
  // the time someone's looking at this), so the window it's valid for is
  // shown alongside it rather than left implicit. Two columns (start date
  // over start time on the left, end date over end time on the right)
  // instead of one run-on "from – to" string — a Tithi typically starts
  // today and ends tomorrow, and this puts each day's own date directly
  // above its own time instead of interleaving both days on one line.
  const tithiSub = data && isValidInterval(data.tithi.start, data.tithi.end) ? (
    <span className={styles.panchangDashTithiRange}>
      <span className={styles.panchangDashTithiRangeCol}>
        <span>{panchangDayLabel(data.tithi.start, selectedDate, lang)}</span>
        <span>{hindiTime24(data.tithi.start)}</span>
      </span>
      <span className={styles.panchangDashTithiRangeArrow} aria-hidden="true">→</span>
      <span className={styles.panchangDashTithiRangeCol}>
        <span>{panchangDayLabel(data.tithi.end, selectedDate, lang)}</span>
        <span>{hindiTime24(data.tithi.end)}</span>
      </span>
    </span>
  ) : '—';
  const HERO_FIELDS = data ? [
    { icon: '☽', label: T.tithi, value: `${pn(lang, 'tithi', data.tithi.name)} (${paksha})`, sub: tithiSub as React.ReactNode },
    { icon: '✦', label: T.nakshatra, value: pn(lang, 'nakshatra', data.nakshatra.name), sub: undefined as React.ReactNode },
    { icon: '☾', label: T.moonRashi, value: pn(lang, 'rashi', data.moonRashi), sub: undefined as React.ReactNode },
  ] : [];
  const HINDI_FIELDS = data ? [
    { icon: '◈', label: T.vara, value: pn(lang, 'weekday', data.vara) },
    { icon: '◎', label: T.yoga, value: pn(lang, 'yoga', data.yoga) },
    // A day runs through several karanas — this tile shows the one prevailing
    // at the instant the angas were read (now, or sunrise for a browsed date),
    // so the label says which rather than implying it covers the whole day.
    {
      icon: '✧',
      label: data.angaReference === 'now' ? T.karanaNow : T.karanaSunrise,
      value: pn(lang, 'karana', data.karana),
    },
    { icon: '☉', label: T.sunRashi, value: pn(lang, 'rashi', data.sunRashi) },
  ] : [];
  const brandTagline = T.tagline;
  const SHUBH_FIELDS = data ? [
    { label: T.abhijit, value: data.abhijitMuhurat ? toRange(data.abhijitMuhurat.start, data.abhijitMuhurat.end) : null },
    { label: T.vijaya, value: data.vijayaMuhurat ? toRange(data.vijayaMuhurat.start, data.vijayaMuhurat.end) : null },
    { label: T.amritKaal, value: data.amritKaal ? toRange(data.amritKaal.start, data.amritKaal.end) : null },
    { label: T.sarvarthaSiddhi, value: data.sarvarthaSiddhiYoga ? T.sarvarthaToday : null },
  ].filter(f => f.value) : [];
  const ASHUBH_FIELDS = data ? [
    { label: T.rahuKaal, value: data.rahuKaal ? toRange(data.rahuKaal.start, data.rahuKaal.end) : null },
    { label: T.yamagandaKaal, value: data.yamagandaKaal ? toRange(data.yamagandaKaal.start, data.yamagandaKaal.end) : null },
  ].filter(f => f.value) : [];

  return (
    <section className={styles.section} id="panchang" aria-label="Today's Panchang">
      <CelestialBackdrop variant="surya_chandra" intensity="subtle" />
      <div className="section-container" style={{ position: 'relative', zIndex: 1 }}>
        {/* Section Header */}
        <div className="section-header-split">
          <div className="header-left">
            <span className="section-eyebrow-gold">Panchangam</span>
            <h2 className="section-title-serif">{t('section_panchang_title')}</h2>
            <p className="section-desc-sans">{t('section_panchang_desc')}</p>
          </div>
        </div>

        <motion.div
          className={styles.card}
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          {/* Left: Header + Sun/Moon Visual */}
          <div className={styles.left}>
            {/* One selector for all six site languages (was an English/Hindi toggle). */}
            <select
              className={`${styles.changeLocationBtn} ${styles.langToggleBtn} ${styles.langSelect}`}
              value={lang}
              onChange={e => setLang(toPanchangLang(e.target.value))}
              title={T.switchLang}
              aria-label={T.switchLang}
              translate="no"
            >
              {PANCHANG_LANGS.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
            </select>
            <div className={styles.arcWrap}>
              <SunArc
                sunriseHour={data?.sunrise ? istHourFraction(data.sunrise) : 6}
                sunsetHour={data?.sunset ? istHourFraction(data.sunset) : 18}
                moonPhase={moonPhase}
                lang={lang}
              />
            </div>

            <p className={styles.date}>{data ? `${pn(lang, 'weekday', data.vara)}, ${new Date(data.date + 'T00:00:00Z').toLocaleDateString(panchangLocale(lang), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}` : T.loading}</p>

            {/* Date picker — check any day's Panchang, not just today */}
            <div className={styles.locationWrap} style={{ marginTop: '4px' }}>
              <AncientDatePicker className={styles.cityInput} value={selectedDate} onChange={handleDateChange} placeholder={T.selectDate} />
              {selectedDate !== todayDateString() && (
                <button className={styles.cancelBtn} onClick={() => handleDateChange(todayDateString())} title={T.backToToday}>{T.today}</button>
              )}
            </div>

            {/* Location */}
            <div className={styles.locationWrap}>
              <span className={styles.locationPin}>◈</span>
              <span className={styles.locationName}>{location}</span>
            </div>

            {/* Change Location */}
            <AnimatePresence mode="wait">
              {showInput ? (
                <motion.div
                  className={styles.locationInput}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                >
                  <input
                    type="text"
                    className={styles.cityInput}
                    placeholder={T.enterCity}
                    value={inputValue}
                    onChange={e => setInputValue(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && inputValue && applyLocation()}
                    autoFocus
                  />
                  <button
                    className={styles.applyBtn}
                    onClick={applyLocation}
                    disabled={!inputValue}
                  >
                    {T.apply}
                  </button>
                  <button
                    className={styles.cancelBtn}
                    onClick={() => { setShowInput(false); setInputValue(''); }}
                  >
                    ✕
                  </button>
                  <div className={styles.cityHints}>
                    {T.cityHint}
                  </div>
                </motion.div>
              ) : (
                <motion.button
                  className={styles.changeLocationBtn}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={handleChangeLocation}
                >
                  {T.changeLocation}
                </motion.button>
              )}
            </AnimatePresence>

            {error && <p style={{ color: '#d64545', fontSize: '13px', marginTop: '12px' }}>{error}</p>}
          </div>

          {/* Right: Panchang dashboard — a clean, always-light "printed
              almanac" card (white bordered tiles, gold accents), matching a
              direct reference. Deliberately fixed/not theme-adaptive; see
              .panchangDash in the CSS module for why. */}
          <AnimatePresence mode="wait">
            <motion.div
              key={location}
              className={styles.right}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: changing ? 0.3 : 1, x: 0 }}
              transition={{ duration: 0.4 }}
            >
              {/* translate="no" only while this card is showing its own real
                  non-English text — Google would otherwise re-translate it as
                  if it were English and mangle it. In English it translates
                  with the rest of the page like normal content. */}
              <div className={styles.panchangDash} ref={cardRef} lang={lang} translate={lang === 'en' ? undefined : 'no'}>
                <img src="/logo.png" alt="" aria-hidden="true" width={512} height={512} className={styles.panchangDashWatermark} />
                <div className={styles.panchangDashContent}>
                <div className={styles.panchangDashBrandBlock}>
                  <img src="/logo-96.webp" alt="" aria-hidden="true" width={34} height={34} className={styles.panchangDashBrandLogo} />
                  <p className={styles.panchangDashBrandName}>{T.brand}</p>
                  <p className={styles.panchangDashBrandTagline}>{brandTagline}</p>
                </div>

                <div className={styles.panchangDashHeader}>
                  <div>
                    <p className={styles.panchangDashDate}>{data ? pn(lang, 'weekday', data.vara) : '...'}</p>
                    <p className={styles.panchangDashBrand}>{T.sacredPanchang}{currentUser ? ` · ${currentUser.name}` : ''}</p>
                  </div>
                  <img src="/images/acharya.webp" alt="" aria-hidden="true" width={112} height={150} className={styles.panchangDashFigure} />
                </div>

                <div className={styles.panchangDashHeroRow}>
                  {HERO_FIELDS.map(f => (
                    <div key={f.label} className={styles.panchangDashHeroTile}>
                      <span className={styles.panchangDashHeroIcon}>{f.icon}</span>
                      <span className={styles.panchangDashHeroLabel}>{f.label}</span>
                      <span className={styles.panchangDashHeroValue}>{f.value}</span>
                      {f.sub && <div className={styles.panchangDashHeroSub}>{f.sub}</div>}
                    </div>
                  ))}
                </div>

                <div className={styles.panchangDashDetailGrid}>
                  {HINDI_FIELDS.map(f => (
                    <div key={f.label} className={styles.panchangDashDetailTile}>
                      <span className={styles.panchangDashDetailIcon}>{f.icon}</span>
                      <div>
                        <span className={styles.panchangDashDetailLabel}>{f.label}</span>
                        <span className={styles.panchangDashDetailValue}>{f.value}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className={styles.panchangDashRiseSetRow}>
                  <div className={styles.panchangDashRiseSetBox}>
                    <span className={styles.panchangDashRiseSetTitle}>☀ {T.sunriseSunset}</span>
                    <div className={styles.panchangDashRiseSetPair}>
                      <div><span className={styles.panchangDashDetailLabel}>{T.sunrise}</span><span className={styles.panchangDashDetailValue}>{data ? hindiTime24(data.sunrise) : '—'}</span></div>
                      <div><span className={styles.panchangDashDetailLabel}>{T.sunset}</span><span className={styles.panchangDashDetailValue}>{data ? hindiTime24(data.sunset) : '—'}</span></div>
                    </div>
                  </div>
                  <div className={styles.panchangDashRiseSetBox}>
                    <span className={styles.panchangDashRiseSetTitle}>☾ {T.moonriseMoonset}</span>
                    <div className={styles.panchangDashRiseSetPair}>
                      <div><span className={styles.panchangDashDetailLabel}>{T.moonrise}</span><span className={styles.panchangDashDetailValue}>{data ? hindiTime24(data.moonrise) : '—'}</span></div>
                      <div><span className={styles.panchangDashDetailLabel}>{T.moonset}</span><span className={styles.panchangDashDetailValue}>{data?.moonset ? hindiTime24(data.moonset) : T.none}</span></div>
                    </div>
                  </div>
                </div>

                <div className={styles.panchangDashMuhuratRow}>
                  <div className={styles.panchangDashMuhuratCol}>
                    {SHUBH_FIELDS.map(f => (
                      <span key={f.label} className={styles.panchangDashPill}>{f.label} · {f.value}</span>
                    ))}
                  </div>
                  <div className={styles.panchangDashMuhuratCol}>
                    {ASHUBH_FIELDS.map(f => (
                      <span key={f.label} className={styles.panchangDashPill}>{f.label} · {f.value}</span>
                    ))}
                  </div>
                </div>

                {/* Only the shlok itself is staff-editable — the brand and
                    the IST note stay, so a custom line can't quietly drop
                    the timezone the whole card is computed in. */}
                <p className={styles.panchangDashFooter}>
                  {shlokLine} · {T.brand} · {T.istNote}
                </p>
                </div>
              </div>

              <button className={styles.shareButton} onClick={shareCard} disabled={!data || sharing}>
                <span aria-hidden="true">↗</span> {sharing ? T.preparing : T.share}
              </button>

              {data && <PanchangSharePoster data={data} lang={lang} location={location} theme={theme} posterRef={posterRef} shlok={shlokLine} />}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
