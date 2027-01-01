import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { AstrologyReport } from '../services/contentService';
import styles from './ManuscriptBook.module.css';
import cover from './PageRenderer.module.css';

// Illustrative chapter names per report category. They describe what a report of
// this type covers; the real report content is generated after purchase.
const CHAPTERS: Record<string, string[]> = {
  Love: ['Your Venus placement', '7th house & partnership', 'Moon & emotional needs', 'Compatibility factors', 'Dasha timing for love', 'Remedies & guidance', 'Summary & next steps'],
  Career: ['10th house & career path', 'Planets that drive your work', 'Mahadasha influence', 'Strengths & blind spots', 'Best timing for change', 'Remedies & guidance', 'Summary & next steps'],
  Marriage: ['Navamsha chart', '7th house & spouse', 'Mangal Dosha assessment', 'Compatibility factors', 'Marriage timing windows', 'Remedies & guidance', 'Summary & next steps'],
};
const GENERIC = ['Your birth chart', 'Key planetary placements', 'Dasha periods', 'Gochara transits', 'Strengths & challenges', 'Remedies & guidance', 'Summary & next steps'];

// Designed full-page artwork for the inside pages, keyed by report title or, failing that,
// category. Reports without artwork fall back to the generated text pages below.
const PAGE_IMAGES: Record<string, { src: string; alt: string }[]> = {
  'Premium Kundli': [
    { src: '/images/kundli-report-pages/1-cosmic-blueprint.png', alt: 'Sample page: Your Cosmic Blueprint' },
    { src: '/images/kundli-report-pages/universe.png', alt: 'A spiral galaxy surrounded by planets and stars' },
    { src: '/images/kundli-report-pages/2-disclaimer.png', alt: 'Sample page: Disclaimer' },
    { src: '/images/kundli-report-pages/3-astrologer-message.png', alt: 'Sample page: A message from the astrologer' },
  ],
  'Year Ahead': [
    { src: '/images/year-ahead-report-pages/1-love-relationships.png', alt: 'Sample page: Love and relationships' },
    { src: '/images/year-ahead-report-pages/2-health-wellbeing.png', alt: 'Sample page: Health and well-being' },
    { src: '/images/year-ahead-report-pages/3-education-opportunities.png', alt: 'Sample page: Education and opportunities' },
  ],
  Career: [
    { src: '/images/career-report-pages/1-note-about-report.png', alt: 'Sample page: A note about this report' },
    { src: '/images/career-report-pages/2-ascent.png', alt: 'A figure climbing stairs into a beam of light' },
    { src: '/images/career-report-pages/3-career-at-a-glance.png', alt: 'Sample page: Your career at a glance' },
  ],
  Finance: [
    { src: '/images/fortune-report-pages/1-map-to-prosperity.png', alt: 'Sample page: A map to prosperity' },
    { src: '/images/fortune-report-pages/2-peacock.png', alt: 'A peacock on a lotus before a sacred mandala' },
    { src: '/images/fortune-report-pages/3-wealth-combinations.png', alt: 'Sample page: Wealth combinations' },
  ],
  Spirituality: [
    { src: '/images/soul-purpose-report-pages/1-note-for-you.png', alt: 'Sample page: A note for you' },
    { src: '/images/soul-purpose-report-pages/2-soul-essence.png', alt: 'Sample page: Your soul essence' },
    { src: '/images/soul-purpose-report-pages/3-life-phases.png', alt: 'Sample page: Life phases and personal evolution' },
  ],
  Love: [
    { src: '/images/love-report-pages/2-love-blueprint.png', alt: 'Sample page: Your Love Blueprint' },
    { src: '/images/love-report-pages/1-shiva-parvati.png', alt: 'Shiva and Parvati in meditation' },
    { src: '/images/love-report-pages/3-planets-of-love.png', alt: 'Sample page: Planets of Love' },
  ],
};

function chapterList(category: string, count: number): string[] {
  const base = CHAPTERS[category] ?? GENERIC;
  const n = Math.max(1, Math.min(count || base.length, 12));
  return Array.from({ length: n }, (_, i) => base[i] ?? `Chapter ${i + 1}`);
}

export default function ManuscriptBook({ report }: { report: AstrologyReport }) {
  // t = how many leaves (cover first, then each page) have been turned over to the left.
  const [t, setT] = useState(0);
  const [scale, setScale] = useState(1);
  // Each cover image keeps its own proportions, so the book matches it instead of stretching it.
  const [ratio, setRatio] = useState(595 / 841);
  const wrapRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const chapters = chapterList(report.category, report.sections);
  const hasArt = !!report.coverImage;

  const cssVars = {
    '--cover-color': report.coverColor || undefined,
    ...(hasArt ? { '--cover-bg': `url(${report.coverImage})` } : {}),
  } as CSSProperties;

  const art = PAGE_IMAGES[report.title] ?? PAGE_IMAGES[report.category];
  const pages = art ? art.map(a => <img key={a.src} src={a.src} alt={a.alt} className={styles.pageImg} draggable={false} />) : [
    <>
      <p className={styles.pageKicker}>Contents</p>
      <h3 className={styles.pageTitle}>{report.title}</h3>
      <ol className={styles.toc}>
        {chapters.map((c, i) => (
          <li key={c}><span className={styles.num}>{i + 1}</span><span>{c}</span><span className={styles.dots} /></li>
        ))}
      </ol>
      <p className={styles.pageFoot}>— i —</p>
    </>,
    <>
      <p className={styles.pageKicker}>A glimpse inside</p>
      <h3 className={styles.pageTitle}>{chapters[0]}</h3>
      <p>{report.description}</p>
      <div className={styles.lines}>
        {[100, 94, 98, 82, 96, 70].map((w, i) => <div key={i} className={styles.line} style={{ width: `${w}%` }} />)}
      </div>
      <div className={styles.lockNote}>🔒 Your own chart’s analysis is written after purchase, from your birth details.</div>
      <p className={styles.pageFoot}>— ii —</p>
    </>,
    <>
      <p className={styles.pageKicker}>What you receive</p>
      <h3 className={styles.pageTitle}>Your personal manuscript</h3>
      <div className={styles.facts}>
        <div className={styles.fact}><strong>{report.pages}</strong>pages</div>
        <div className={styles.fact}><strong>{report.sections}</strong>chapters</div>
      </div>
      <ul className={styles.tick}>
        <li>Computed from classical Vedic texts</li>
        <li>Dashboard view plus a PDF to keep</li>
        <li>Remedies tailored to your chart</li>
      </ul>
      <p className={styles.pageFoot}>— iii —</p>
    </>,
  ];

  const last = pages.length;           // furthest the book opens: last page on the right
  const open = t > 0;

  // The open book is two pages wide: shrink it to fit the space it has.
  useEffect(() => {
    const fit = () => {
      const w = wrapRef.current?.clientWidth ?? 0, b = bookRef.current?.offsetWidth ?? 0;
      if (w && b) setScale(Math.min(1, (w - 12) / (2 * b)));
    };
    fit();
    const ro = new ResizeObserver(fit);
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (!report.coverImage) return;
    const img = new Image();
    img.onload = () => { if (img.naturalWidth && img.naturalHeight) setRatio(img.naturalWidth / img.naturalHeight); };
    img.src = report.coverImage;
  }, [report.coverImage]);
  useEffect(() => () => window.clearInterval(timer.current), []);

  const stop = () => window.clearInterval(timer.current);
  const turnTo = (n: number) => { stop(); setT(Math.max(0, Math.min(last, n))); };
  // Closing lets the pages fall back one after another instead of all at once.
  const closeBook = () => {
    stop();
    timer.current = window.setInterval(() => {
      setT(x => { if (x <= 1) { window.clearInterval(timer.current); return 0; } return x - 1; });
    }, 260);
  };

  const leaves = [null, ...pages];     // leaf 0 is the cover
  const total = leaves.length;

  const bookStyle = {
    ...cssVars,
    aspectRatio: hasArt ? String(ratio) : '3 / 4',
    '--s': open ? scale : 1,
  } as CSSProperties;

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <div className={`${styles.book} ${open ? styles.open : ''}`} style={bookStyle} ref={bookRef}>
        <div className={styles.spine} />
        <div className={styles.backCover} />
        {leaves.map((content, i) => {
          const turned = i < t;
          const isCover = i === 0;
          // Turned leaves stack with the latest on top; waiting leaves with the next one on top.
          const z = (turned ? i + 1 : total - i) * 0.8;
          const visibleRight = i === t;
          return (
            <div
              key={i}
              className={`${styles.leaf} ${turned ? styles.leafTurned : ''}`}
              style={{ transform: `translateZ(${z}px) rotateY(${turned ? -180 : 0}deg)` }}
            >
              {isCover ? (
                <button
                  type="button"
                  className={`${styles.face} ${styles.coverFront} ${hasArt ? styles.coverFrontArt : styles.coverFrontPlain}`}
                  onClick={() => !open && turnTo(1)}
                  aria-label={open ? `${report.title} cover` : `Open the ${report.title} book`}
                  tabIndex={open ? -1 : 0}
                >
                  {!hasArt && (<>
                    <h2 className={cover.manuscriptTitle}>{report.title}</h2>
                    <img src="/logo.png" alt="" className={cover.manuscriptLogoImg} />
                    <div className={cover.manuscriptBottom}>
                      <span className={cover.manuscriptLogo}>✦</span>
                      <div className={cover.manuscriptSeal}>TREDEVAASTRO GRANTH</div>
                    </div>
                  </>)}
                </button>
              ) : (
                <div className={`${styles.face} ${styles.page} ${art ? styles.pageArt : ''}`} aria-hidden={!visibleRight}>
                  {content}
                </div>
              )}
              {/* Reverse side — seen on the left once the leaf has turned. */}
              <div className={`${styles.face} ${styles.faceBack} ${isCover ? styles.endpaper : `${styles.blankPage} ${report.category === 'Love' ? styles.blankPageLove : ''}`}`} aria-hidden="true" />
            </div>
          );
        })}
      </div>

      <div className={styles.controls}>
        {open ? (<>
          <button type="button" className={styles.ctl} onClick={() => turnTo(t - 1)}>← Prev</button>
          <div className={styles.dots2}>{pages.map((_, i) => <span key={i} className={`${styles.dot} ${i === t - 1 ? styles.dotOn : ''}`} />)}</div>
          {t < last
            ? <button type="button" className={styles.ctl} onClick={() => turnTo(t + 1)}>Next →</button>
            : <button type="button" className={styles.ctl} onClick={closeBook}>Close book</button>}
        </>) : (
          <p className={cover.reviewText} style={{ color: 'var(--color-text-dark-2)', margin: 0 }}>✦ Tap the book to peek inside ✦</p>
        )}
      </div>
    </div>
  );
}
