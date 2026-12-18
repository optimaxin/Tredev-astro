import React, { useState, useEffect } from 'react';
import { useAppContext } from '../../context/AppContext';
import CelestialBackdrop from '../../components/CelestialBackdrop/CelestialBackdrop';
import PlanetIcon from '../../components/PlanetIcon/PlanetIcon';
import { PLANET_META } from '../../data/planetMeta';
import { HOUSE_MEANINGS } from '../../data/mockData';
import { HINDI_RASHI, HINDI_PLANET, HINDI_PLANET_QUALITY, HOUSE_MEANINGS_HI } from '../../utils/panchangHindi';
import { calculatorService, CalculatorApiError } from '../../services/calculatorService';
import type { DailyHoroscopeResult } from '../../services/calculatorService';
import styles from './Horoscope.module.css';

const RASHIS = [
  { name: 'Mesha', eng: 'Aries' },
  { name: 'Vrishabha', eng: 'Taurus' },
  { name: 'Mithuna', eng: 'Gemini' },
  { name: 'Karka', eng: 'Cancer' },
  { name: 'Simha', eng: 'Leo' },
  { name: 'Kanya', eng: 'Virgo' },
  { name: 'Tula', eng: 'Libra' },
  { name: 'Vrischika', eng: 'Scorpio' },
  { name: 'Dhanu', eng: 'Sagittarius' },
  { name: 'Makara', eng: 'Capricorn' },
  { name: 'Kumbha', eng: 'Aquarius' },
  { name: 'Meena', eng: 'Pisces' },
];

// Real-photo icons used in the focus line instead of the generic planet icon.
// The moon is cropped to a circle; Uranus keeps its rings (transparent cutout).
const PHOTO_ICONS: Record<string, { src: string; size: number }> = {
  moon: { src: '/images/planets/moon-photo.webp', size: 28 },
  uranus: { src: '/images/planets/uranus-photo.webp', size: 34 },
  mars: { src: '/images/planets/mars-photo.webp', size: 28 },
  venus: { src: '/images/planets/venus-photo.webp', size: 28 },
  mercury: { src: '/images/planets/mercury-photo.webp', size: 28 },
  sun: { src: '/images/planets/sun-photo.webp', size: 32 },
  pluto: { src: '/images/planets/pluto-photo.webp', size: 28 },
};

// Homepage teaser for the full Horoscope page (see
// pages/calculators/CalculatorPages.tsx's HoroscopePage) — a compact rashi
// picker plus the same "Today's Focus" line (1st-house transit) that page
// already computes, not a re-implementation of its full zodiac wheel.
export default function Horoscope() {
  const { setPage, t, language } = useAppContext();
  const isHindi = language === 'hi';
  const [active, setActive] = useState(0);
  const [data, setData] = useState<DailyHoroscopeResult | null>(null);
  const [error, setError] = useState('');

  const current = RASHIS[active];

  useEffect(() => {
    setError('');
    setData(null);
    calculatorService.dailyHoroscope(current.eng)
      .then(setData)
      .catch(err => setError(err instanceof CalculatorApiError ? err.message : "Could not load today's horoscope."));
  }, [current.eng]);

  // Today's most relevant transit for this rashi. A 1st-house (Self) transit
  // is the headline when there is one, but most signs have none on any given
  // day — Aries included — and this used to fall through to a bare "See the
  // full planetary transit breakdown" placeholder, so the homepage card
  // showed no actual reading at all for them. The Moon is the fallback
  // because it's the fastest graha and the one daily readings hinge on, then
  // the Sun, then whatever the day's chart does have.
  const focusPlanet = data && (
    data.transits.find(tr => tr.house === 1)
    ?? data.transits.find(tr => tr.id === 'moon')
    ?? data.transits.find(tr => tr.id === 'sun')
    ?? data.transits[0]
  );
  // HOUSE_MEANINGS entries read "5th House — Creativity, children, ..." —
  // the two halves give both the ordinal house name and a one-word theme
  // without needing a separate ordinal() helper here. HOUSE_MEANINGS_HI
  // mirrors it one-for-one for the Hindi half of the sentence below.
  const [focusHouseName, focusHouseTheme] = focusPlanet
    ? (HOUSE_MEANINGS[focusPlanet.house] ?? '').split('—').map(part => part.trim())
    : [];
  const [focusHouseNameHi, focusHouseThemeHi] = focusPlanet
    ? (HOUSE_MEANINGS_HI[focusPlanet.house] ?? '').split('—').map(part => part.trim())
    : [];

  const explore = () => { setPage('horoscope'); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  return (
    <section className={styles.section} id="horoscope">
      <CelestialBackdrop variant="rashi" intensity="subtle" />
      <div className="section-container" style={{ position: 'relative', zIndex: 1 }}>
        <div className="section-header-split">
          <div className="header-left">
            <span className="section-eyebrow-gold">{t('seek_eyebrow')}</span>
            <h2 className="section-title-serif">{t('section_horoscope_title')}</h2>
            <p className="section-desc-sans">{t('section_horoscope_desc')}</p>
          </div>
          <button className="section-explore-link" onClick={explore}>
            {t('cta_explore_horoscopes')} →
          </button>
        </div>

        <div className={styles.card}>
          {/* Wrapper carries the fade-out edge hint (a plain overflow-x:auto
              row gave no visual sign there were more signs to scroll to on
              mobile — it just looked cut off mid-button) — the scroll
              container itself stays plain so scroll-snap on its children
              isn't affected by the mask. */}
          <div className={styles.rashiRowWrap}>
            <div className={styles.rashiRow}>
              {RASHIS.map((r, i) => (
                <button
                  key={r.eng}
                  type="button"
                  className={`${styles.rashiBtn} ${i === active ? styles.rashiBtnActive : ''}`}
                  onClick={() => setActive(i)}
                  title={r.eng}
                >
                  <img src={`/images/zodiac/${r.eng}.png`} alt="" width={26} height={26} />
                  <span>{isHindi ? HINDI_RASHI[r.eng] || r.eng : r.eng}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.preview} onClick={explore} role="button" tabIndex={0}>
            {error && <p className={styles.error}>{error}</p>}
            {!error && !data && (
              <p className={styles.loading}>
                {t('horoscope_loading').replace('{rashi}', isHindi ? HINDI_RASHI[current.eng] || current.eng : current.eng)}
              </p>
            )}
            {data && focusPlanet && (
              <p className={styles.focusLine}>
                {PHOTO_ICONS[focusPlanet.id] ? (
                  <img
                    src={PHOTO_ICONS[focusPlanet.id].src}
                    alt={PLANET_META[focusPlanet.id]?.name}
                    width={PHOTO_ICONS[focusPlanet.id].size}
                    height={PHOTO_ICONS[focusPlanet.id].size}
                    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
                  />
                ) : (
                  <PlanetIcon id={focusPlanet.id} size={24} />
                )}
                <span>
                  <strong className={styles.focusRashi}>
                    {isHindi ? HINDI_RASHI[current.eng] || current.name : current.name} ({current.eng}):
                  </strong>{' '}
                  {isHindi ? HINDI_PLANET[focusPlanet.id] || PLANET_META[focusPlanet.id]?.name : PLANET_META[focusPlanet.id]?.name}
                  {isHindi ? ' आपके ' : ' is transiting your '}{isHindi ? (focusHouseNameHi || focusHouseName) : focusHouseName}
                  {isHindi
                    ? (focusHouseThemeHi ? ` (${focusHouseThemeHi.split(',')[0]})` : '')
                    : (focusHouseTheme ? ` (${focusHouseTheme.split(',')[0]})` : '')}
                  {isHindi ? ' में, राशि: ' : ' in '}{isHindi ? HINDI_RASHI[focusPlanet.rashi] || focusPlanet.rashi : focusPlanet.rashi}
                  {focusPlanet.retrograde ? (isHindi ? ' — वक्री' : ' — Retrograde') : ''} — {isHindi ? (HINDI_PLANET_QUALITY[focusPlanet.id] || PLANET_META[focusPlanet.id]?.quality) : PLANET_META[focusPlanet.id]?.quality}.
                </span>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
