import React, { useState, useEffect, lazy, Suspense } from 'react';
import { useAppContext } from '../context/AppContext';
import {
  PRODUCTS,
  COURSES,
} from '../data/mockData';
import { contentService, ContentApiError } from '../services/contentService';
import type { AstrologyReport, BlogPost, ReportBundle, ReportPurchase } from '../services/contentService';
import { NorthIndianChart, toChartPlanets, cap } from '../sections/KundliSection/KundliCharts';
import { useAstrologer } from '../hooks/useAstrologer';
import { authService, ApiRequestError } from '../services/authService';
import PasswordInput from '../components/PasswordInput/PasswordInput';
import { useSeoOverride } from '../seo/useSeo';
import BrandLoader from '../components/BrandLoader/BrandLoader';
import ManuscriptBook from './ManuscriptBook';
import styles from './PageRenderer.module.css';

// Import landing sections
import Hero from '../sections/Hero/Hero';
import CampaignBanner from '../sections/CampaignBanner/CampaignBanner';
// Pages the homepage never shows are split into their own chunks so the
// first load doesn't have to download and parse them (KundliSection alone
// pulls in the whole PDF template + chart code).
const KundliSection = lazy(() => import('../sections/KundliSection/KundliSection'));
import SeekGuidance from '../sections/SeekGuidance/SeekGuidance';
const FreeTools = lazy(() => import('../sections/FreeTools/FreeTools'));
const PanchangSection = lazy(() => import('../sections/Panchang/Panchang'));
const CityPanchangPage = lazy(() => import('./CityPanchang/CityPanchangPage'));
const HoroscopeSection = lazy(() => import('../sections/Horoscope/Horoscope'));
const AstrologersSection = lazy(() => import('../sections/Astrologers/Astrologers'));
const AIAstrology = lazy(() => import('../sections/AIAstrology/AIAstrology'));
const ReportsSection = lazy(() => import('../sections/Reports/Reports'));
const StoreSection = lazy(() => import('../sections/Store/Store'));
const PoojaSection = lazy(() => import('../sections/Pooja/Pooja'));
const AcademySection = lazy(() => import('../sections/Academy/Academy'));
const Testimonials = lazy(() => import('../sections/Testimonials/Testimonials'));
const WhyTredevAstro = lazy(() => import('../sections/WhyTredevAstro/WhyTredevAstro'));
const BlogSection = lazy(() => import('../sections/Blog/Blog'));
const AuthPage = lazy(() => import('./AuthPage/AuthPage'));
// Premium Report screens are their own chunks: the viewer alone pulls in the
// Markdown renderer + sanitizer, which no other page needs.
const PremiumReportPage = lazy(() => import('../sections/PremiumReport/PremiumReportPage'));
const PremiumReportViewer = lazy(() => import('../sections/PremiumReport/PremiumReportViewer'));
const MyPremiumReports = lazy(() => import('../sections/PremiumReport/MyPremiumReports'));
import BirthDetailsForm from '../components/BirthDetailsForm/BirthDetailsForm';
import type { BirthDetailsSubmitValue } from '../components/BirthDetailsForm/BirthDetailsForm';
const AstrologistDashboard = lazy(() => import('./AstrologistDashboard/AstrologistDashboard'));
const GuidanceInfoPage = lazy(() => import('./GuidanceInfoPage/GuidanceInfoPage'));
const LegalPage = lazy(() => import('./LegalPage/LegalPage'));
const RaghavBookingPage = lazy(() => import('./RaghavBookingPage/RaghavBookingPage'));
const ApplyAstrologerPage = lazy(() => import('./ApplyAstrologerPage/ApplyAstrologerPage'));
const AdminConsole = lazy(() => import('../admin/AdminConsole'));
import { useRealtime } from '../realtime/RealtimeContext';
import { calculatorService, CalculatorApiError } from '../services/calculatorService';
import type { KundliFullResult } from '../services/calculatorService';
import { toSavedBirthDetails } from '../utils/birthDetails';
// The calculator pages are ~1.8k lines and only render on their own routes, so
// each is its own lazy chunk instead of part of the entry bundle.
const HoroscopePage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.HoroscopePage })));
const ChoghadiyaPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.ChoghadiyaPage })));
const MuhuratFinderPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.MuhuratFinderPage })));
const AbhijitMuhuratPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.AbhijitMuhuratPage })));
const KundliMatchingPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.KundliMatchingPage })));
const NakshatraFinderPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.NakshatraFinderPage })));
const SadeSatiPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.SadeSatiPage })));
const LuckyPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.LuckyPage })));
const BabyNamePage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.BabyNamePage })));
const LalKitabPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.LalKitabPage })));
const KaalSarpDoshaPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.KaalSarpDoshaPage })));
const PitraDoshaPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.PitraDoshaPage })));
const RahuKetuTransitPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.RahuKetuTransitPage })));
const MoonSignPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.MoonSignPage })));
const AscendantPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.AscendantPage })));
const NumerologyPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.NumerologyPage })));
const LifePathNumberPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.LifePathNumberPage })));
const NameNumerologyPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.NameNumerologyPage })));
const NumerologyMatchPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.NumerologyMatchPage })));
const FlamesPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.FlamesPage })));
const ChineseZodiacPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.ChineseZodiacPage })));
const NumerologyHoroscopePage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.NumerologyHoroscopePage })));
const VastuCalculatorPage = lazy(() => import('./calculators/CalculatorPages').then(m => ({ default: m.VastuCalculatorPage })));
function ordinal(n: number): string {
  if (n % 10 === 1 && n !== 11) return 'st';
  if (n % 10 === 2 && n !== 12) return 'nd';
  if (n % 10 === 3 && n !== 13) return 'rd';
  return 'th';
}
import { astrologerService, AstrologerApiError } from '../services/astrologerService';
import type { EffectivePrice, Review, UiAstrologer } from '../services/astrologerService';
import { consultationService, ConsultationApiError } from '../services/consultationService';
import type { MyConsultation } from '../services/consultationService';
const ChatWindow = lazy(() => import('../components/ChatWindow/ChatWindow'));
const CallWindow = lazy(() => import('../components/CallWindow/CallWindow'));
import RechargeWalletModal from '../components/RechargeWalletModal/RechargeWalletModal';
import { orderService, OrderApiError } from '../services/orderService';
import type { Order } from '../services/orderService';
import { paymentService, PaymentApiError, USER_CANCELLED } from '../services/paymentService';

// `wash` is how strongly `tint` (white unless set, as "r,g,b") is laid over the picture.
// `strongText` prints black, medium-weight text for pictures that are hard to read over.
// `boldText` (with `strongText`) thickens it one step more.
const REPORT_CARD_BG: Record<string, { img: string; wash: number; tint?: string; strongText?: boolean; boldText?: boolean }> = {
  Love: { img: '/images/love-report-bg.png', wash: 0.78, tint: '232,220,220', strongText: true },
  Career: { img: '/images/career-report-bg-v2.jpg', wash: 0.4, tint: '220,206,184', strongText: true, boldText: true },
  // Keyed by title: other 'General' reports should keep the plain card.
  'Premium Kundli': { img: '/images/kundli-report-bg.png', wash: 0.55, tint: '232,215,180', strongText: true },
  'Fortune & Wealth': { img: '/images/fortune-report-bg.png', wash: 0.58, tint: '232,215,180', strongText: true },
  'Soul Purpose': { img: '/images/soul-report-bg.jpg', wash: 0.45, tint: '220,206,220', strongText: true, boldText: true },
  'Year Ahead': { img: '/images/year-report-bg.jpg', wash: 0.52, tint: '224,220,204', strongText: true, boldText: true },
};

const reportCardBg = (r: { title: string; category: string }) => REPORT_CARD_BG[r.title] ?? REPORT_CARD_BG[r.category];


export default function PageRenderer() {
  return (
    <Suspense fallback={<BrandLoader variant="page" />}>
      <PageContent />
    </Suspense>
  );
}

function PageContent() {
  const { page, setPage, selectedId, setSelectedId, cart, addToCart, removeFromCart, clearCart, birthProfile, currentUser, language } = useAppContext();

  // Scroll to top on page navigation
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [page]);

  // Render sub-page layout
  switch (page) {
    case 'auth':
    case 'login':
      return <AuthPage />;

    case 'home':
      return (
        <>
          <Hero />
          <CampaignBanner />
          <SeekGuidance />

          {/* Below-the-fold sections load as their own chunks so Hero paints first; the
              placeholder reserves height so the footer doesn't jump while they stream in. */}
          <Suspense fallback={<div style={{ minHeight: '100vh' }} aria-hidden />}>
          <div className="yantra-watermark-right">
            <ReportsSection featured />
          </div>

          <div className="yantra-watermark-left">
            <FreeTools featured />
          </div>

          <div className="yantra-watermark-right">
            <PanchangSection />
          </div>

          <div className="yantra-watermark-left">
            <HoroscopeSection />
          </div>

          <div className="yantra-watermark-right">
            <AstrologersSection featured />
          </div>

          <AIAstrology />

          <div className="yantra-watermark-left">
            <StoreSection featured />
          </div>

          <div className="yantra-watermark-right">
            <AcademySection featured />
          </div>

          <div className="yantra-watermark-left">
            <BlogSection />
          </div>

          <Testimonials />
          <WhyTredevAstro />
          </Suspense>
        </>
      );

    case 'free-kundli':
    case 'kundli-result':
      return (
        <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
          <div className={styles.container}>
            {/* serverPdfUrl (real Chromium print via backend/app/api/
                kundliPdf.routes.ts) is paused for now — the server launching
                Chromium per request was making the whole site heavy. Falls
                back to KundliSection's own client-side PDF generation until
                it's re-enabled — see docs/chromium-pdf-pause.md. */}
            <KundliSection />
          </div>
        </div>
      );

    case 'my-jyotish':
    case 'profile':
    case 'dashboard':
      return <DashboardEntry />;

    case 'horoscope':
      return <HoroscopePage language={language} />;

    case 'panchang':
      return (
        <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
          <div className={styles.container}>
            <PanchangSection />
          </div>
        </div>
      );

    case 'choghadiya':
      return <ChoghadiyaPage />;

    case 'muhurat-finder':
      return <MuhuratFinderPage />;

    case 'abhijit-muhurat':
      return <AbhijitMuhuratPage />;

    case 'kundli-matching':
      return <KundliMatchingPage />;

    case 'nakshatra-finder':
      return <NakshatraFinderPage currentUser={currentUser} />;


    case 'sade-sati':
      return <SadeSatiPage currentUser={currentUser} />;

    case 'kaal-sarp-dosha':
      return <KaalSarpDoshaPage currentUser={currentUser} />;

    case 'pitra-dosha':
      return <PitraDoshaPage currentUser={currentUser} />;

    case 'rahu-ketu-transit':
      return <RahuKetuTransitPage currentUser={currentUser} />;

    case 'moon-sign':
      return <MoonSignPage currentUser={currentUser} />;

    case 'ascendant':
      return <AscendantPage currentUser={currentUser} />;

    case 'numerology':
      return <NumerologyPage currentUser={currentUser} />;

    case 'life-path-number':
      return <LifePathNumberPage currentUser={currentUser} />;

    case 'name-numerology':
      return <NameNumerologyPage currentUser={currentUser} />;

    case 'numerology-match':
      return <NumerologyMatchPage />;

    case 'flames':
      return <FlamesPage />;

    case 'lucky':
      return <LuckyPage currentUser={currentUser} />;

    case 'baby-name':
      return <BabyNamePage currentUser={currentUser} />;

    case 'lal-kitab':
      return <LalKitabPage currentUser={currentUser} />;

    case 'chinese-zodiac':
      return <ChineseZodiacPage />;

    case 'vastu-calculator':
      return <VastuCalculatorPage currentUser={currentUser} />;

    case 'numerology-horoscope':
      return <NumerologyHoroscopePage currentUser={currentUser} />;

    case 'astrology-tools':
      return (
        <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
          <div className={styles.container}>
            <div className={styles.pageHeader}>
              <span className="section-eyebrow">Astrology Utilities</span>
              <h1 className={styles.pageTitle} style={{ color: 'var(--color-text-dark)' }}>Astrology Tools</h1>
              <div className={styles.divider}>✦ ❖ ✦</div>
              <p className={styles.pageSubtitle} style={{ color: 'var(--color-text-dark-2)' }}>
                Explore birth calculators, relationship matches, doshas, and daily timing utilities.
              </p>
            </div>
            <FreeTools />
          </div>
        </div>
      );

    case 'astrologers':
      return (
        <div className={`${styles.pageWrapper} ${styles.darkPage}`}>
          <div className={styles.container}>
            <AstrologersSection />
          </div>
        </div>
      );

    case 'pooja':
      return <PoojaSection />;

    case 'city-panchang':
      return <CityPanchangPage id={selectedId} />;

    case 'guidance-info':
      return <GuidanceInfoPage id={selectedId} />;

    case 'astrologer-profile':
      return <AstrologerProfilePage id={selectedId} />;

    case 'consultation-booking':
      return <ConsultationBookingPage id={selectedId} />;

    case 'consultation-waiting':
      return <ConsultationWaitingPage />;

    case 'reports':
      return (
        <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
          <div className={styles.container}>
            <ReportsSection />
          </div>
        </div>
      );

    case 'report-detail':
      return <ReportDetailPage id={selectedId} />;

    // ── Premium Report (Stage 6) ────────────────────────────────────────
    // The report id travels in `selectedId`, which AppContext already keeps
    // in history.state — so Back/Forward and a refresh all return to the
    // same report instead of losing it.
    case 'premium-report':
      return (
        <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
          <div className={styles.container}>
            <PremiumReportPage mode="create" />
          </div>
        </div>
      );

    case 'premium-report-status':
      return (
        <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
          <div className={styles.container}>
            <PremiumReportPage mode="status" />
          </div>
        </div>
      );

    case 'premium-report-view':
      // No .container wrapper: the viewer owns its own full-width layout
      // (sticky contents rail + reading column) and its print stylesheet.
      return (
        <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
          <PremiumReportViewer reportId={typeof selectedId === 'string' ? selectedId : null} />
        </div>
      );

    case 'my-premium-reports':
      return (
        <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
          <div className={styles.container}>
            <MyPremiumReports />
          </div>
        </div>
      );

    case 'store':
      return (
        <div className={`${styles.pageWrapper} ${styles.maroonPage}`}>
          <div className={styles.container}>
            <StoreSection />
          </div>
        </div>
      );

    case 'product-detail':
      return <ProductDetailPage id={selectedId} />;

    case 'cart':
      return <CartPage />;

    case 'checkout':
      return <CheckoutPage />;

    case 'academy':
      return (
        <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
          <div className={styles.container}>
            <AcademySection />
          </div>
        </div>
      );

    case 'course-detail':
      return <CourseDetailPage id={selectedId} />;

    case 'course-learning':
      return <CourseLearningPage id={selectedId} />;

    case 'ask-tredevastro':
      return (
        <div className={`${styles.pageWrapper} ${styles.darkPage}`}>
          <div className={styles.container}>
            <AIAstrology />
          </div>
        </div>
      );

    case 'my-reports':
      return <MyReportsPage />;

    case 'my-consultations':
      return <MyConsultationsPage />;

    case 'my-orders':
      return <MyOrdersPage />;

    case 'blog':
      return (
        <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
          <div className={styles.container}>
            <BlogSection />
          </div>
        </div>
      );

    case 'blog-detail':
      return <BlogDetailPage id={selectedId} />;

    case 'about':
      return <AboutPage />;

    case 'terms':
      return <LegalPage docId="terms" />;

    case 'privacy':
      return <LegalPage docId="privacy" />;

    case 'safety':
      return <LegalPage docId="safety" />;

    case 'our-approach':
      return <LegalPage docId="our-approach" />;

    case 'careers':
      return <LegalPage docId="careers" />;

    case 'press':
      return <LegalPage docId="press" />;

    case 'help-centre':
      return <LegalPage docId="help-centre" />;

    case 'contact-us':
      return <LegalPage docId="contact-us" />;

    case 'raghav-booking':
      return <RaghavBookingPage />;

    case 'apply-astrologer':
      return <ApplyAstrologerPage />;

    default:
      return (
        <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
          <div className={styles.container} style={{ textAlign: 'center' }}>
            <h2>Page Not Found</h2>
            <button className="btn btn-gold" onClick={() => setPage('home')}>Go Home</button>
          </div>
        </div>
      );
  }
}


// 3. Astrologer Profile Page
function AstrologerProfilePage({ id }: { id: any }) {
  const { setPage, isLoggedIn, setShowLoginModal, setPendingAction } = useAppContext();
  const { astrologer, loading, notFound } = useAstrologer(id);
  useSeoOverride(astrologer ? {
    title: `${astrologer.name} — ${astrologer.title}`,
    description: `Consult ${astrologer.name}, ${astrologer.title} with ${astrologer.experience}+ years of experience${astrologer.specialization.length ? ` in ${astrologer.specialization.slice(0, 3).join(', ')}` : ''}. Rated ${astrologer.rating}/5 by ${astrologer.reviews} clients. Chat, call or video from ₹${astrologer.price}/min.`,
    image: astrologer.avatar || undefined,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: astrologer.name,
      jobTitle: astrologer.title,
      description: astrologer.about?.slice(0, 300),
      knowsLanguage: astrologer.languages,
      knowsAbout: astrologer.specialization,
      ...(astrologer.reviews > 0 ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: astrologer.rating, reviewCount: astrologer.reviews } } : {}),
    },
  } : notFound ? { noindex: true } : null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    if (!astrologer) return;
    astrologerService.listReviews(astrologer.id).then(setReviews).catch(() => {});
    if (isLoggedIn) astrologerService.isFavorite(astrologer.id).then(r => setIsFav(r.favorited)).catch(() => {});
  }, [astrologer?.id, isLoggedIn]);

  // Optimistic: the heart flips the instant it's tapped; the request runs in
  // the background and the flip is undone (with a note) only if it fails.
  // Rapid taps are coalesced — each tap just sets the desired state, and a
  // single request loop reconciles the server to the latest one.
  const favWanted = React.useRef(false);
  const favInFlight = React.useRef(false);
  const [favError, setFavError] = useState('');
  const toggleFavorite = () => {
    if (!astrologer) return;
    if (!isLoggedIn) { setPendingAction('astrologers'); setShowLoginModal(true); return; }
    setFavError('');
    const before = isFav;
    favWanted.current = !isFav;
    setIsFav(favWanted.current);
    if (favInFlight.current) return;
    favInFlight.current = true;
    (async () => {
      let confirmed = before;
      try {
        while (confirmed !== favWanted.current) {
          const target = favWanted.current;
          if (target) await astrologerService.addFavorite(astrologer.id);
          else await astrologerService.removeFavorite(astrologer.id);
          confirmed = target;
        }
      } catch {
        favWanted.current = confirmed;
        setIsFav(confirmed);
        setFavError('Could not update your saved list. Please try again.');
      } finally {
        favInFlight.current = false;
      }
    })();
  };

  if (loading) return <div className={`${styles.pageWrapper} ${styles.darkPage}`} ><BrandLoader variant="page" /></div>;
  if (notFound || !astrologer) return <div className={`${styles.pageWrapper} ${styles.darkPage}`} style={{ textAlign: 'center', padding: '100px 20px' }}>Astrologer not found.</div>;

  return (
    <div className={`${styles.pageWrapper} ${styles.darkPage}`}>
      <div className={styles.container}>
        <div className={styles.profileGrid}>
          {/* Sidebar */}
          <div className={styles.profileSidebar}>
            <div className={styles.profileAvatar}>
              {astrologer.avatar ? (
                <img src={astrologer.avatar} alt={astrologer.name} className={styles.profileAvatarImg} />
              ) : (
                astrologer.name.charAt(0)
              )}
            </div>
            <h1 className={styles.sidebarName}>{astrologer.name}</h1>
            <p className={styles.sidebarTitle}>{astrologer.title}</p>

            <div className={styles.profileRating}>
              <span className={styles.starRating}>★ {astrologer.rating}</span>
              <span className={styles.reviewCount}>({astrologer.reviews.toLocaleString()} reviews)</span>
            </div>

            <div className={styles.sidebarStats}>
              <div className={styles.sidebarStatBox}>
                <span className={styles.statVal}>{astrologer.experience} yrs</span>
                <span className={styles.statLbl}>Experience</span>
              </div>
              <div className={styles.sidebarStatBox}>
                <span className={styles.statVal}>{astrologer.consultations.toLocaleString()}</span>
                <span className={styles.statLbl}>Consultations</span>
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <span className={styles.statLbl} style={{ display: 'block', marginBottom: '8px' }}>Languages</span>
              <div className={styles.rashiSpecs} style={{ gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                {astrologer.languages.map(l => (
                  <span key={l} className="badge" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(184,138,59,0.2)' }}>{l}</span>
                ))}
              </div>
            </div>

            <div style={{ color: 'var(--color-gold)', fontSize: '1.25rem', fontWeight: 500, marginBottom: '20px' }}>
              {astrologer.activeOfferPercent > 0 ? (
                <>
                  <span style={{ textDecoration: 'line-through', opacity: 0.5, fontSize: '0.75em', marginRight: 6 }}>₹{astrologer.price}</span>
                  ₹{Math.round(astrologer.price * (1 - astrologer.activeOfferPercent / 100))} / min
                  <span style={{ marginLeft: 8, fontSize: '0.6em', fontWeight: 700 }}>{astrologer.activeOfferPercent}% OFF</span>
                </>
              ) : (
                <>₹{astrologer.price} / min</>
              )}
            </div>

            <button className="btn btn-gold" style={{ width: '100%' }} onClick={() => setPage('consultation-booking')}>
              Book Consultation
            </button>
            <button
              className="btn btn-outline-gold"
              style={{ width: '100%', marginTop: '10px' }}
              aria-pressed={isFav}
              onClick={toggleFavorite}
            >
              {isFav ? '♥ Saved' : '♡ Save Astrologer'}
            </button>
            {favError && <p role="alert" style={{ color: 'var(--color-error, #c0392b)', fontSize: 'var(--text-xs)', marginTop: 6 }}>{favError}</p>}
          </div>

          {/* Content Card */}
          <div className={styles.profileContentCard}>
            <div className={styles.contentSection}>
              <h3 className={styles.contentSectionTitle}>About Astrologist</h3>
              <p className={styles.contentText}>{astrologer.about} Specialized in deep Vedic techniques including transit analysis, Ashtakavarga matrices, and divisional chart readings. Renders direct predictions and practical remedies to help navigate career transitions, marriages, and financial timings.</p>
            </div>

            <div className={styles.contentSection}>
              <h3 className={styles.contentSectionTitle}>Approach to Jyotish</h3>
              <p className={styles.contentText}>Jyotish is not about fixed fatalistic predictions. It is the science of light, illuminating the coordinates of your path so that you can exercise your karma with alignment and clarity. Every consultation details the active Dashas and suggests constructive remedies such as mantras, pujas, and yantras to mitigate challenges.</p>
            </div>

            <div className={styles.contentSection}>
              <h3 className={styles.contentSectionTitle}>Lineage &amp; Training</h3>
              <p className={styles.contentText}>Initiated into classical Vedic astrology under venerable gurus in Varanasi, following the Parashari system. Holds traditional shastri certifications with extensive research in Nakshatra-based predictive astrology.</p>
            </div>

            <div className={styles.contentSection}>
              <h3 className={styles.contentSectionTitle}>Client Reviews</h3>
              {reviews.length === 0 ? (
                <p className={styles.contentText} style={{ opacity: 0.7 }}>No reviews yet — be the first to consult and share your experience.</p>
              ) : (
                <div className={styles.reviewList}>
                  {reviews.map(r => (
                    <div key={r.id} className={styles.reviewItem}>
                      <div className={styles.reviewHeader}>
                        <span className={styles.reviewUser}>{r.authorName}</span>
                        <span className={styles.starRating}>★ {r.rating}</span>
                      </div>
                      {r.text && <p className={styles.reviewText}>"{r.text}"</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 4. Consultation Booking Page
function ConsultationBookingPage({ id }: { id: any }) {
  const { setPage, currentUser, setShowLoginModal, setPendingAction, walletBalance, saveBirthDetails } = useAppContext();
  const { publicStates, requestConsultation } = useRealtime();
  const [mode, setMode] = useState<'now' | 'schedule'>('now');
  const [activeType, setActiveType] = useState<'chat' | 'voice'>('chat');
  const [activeSlot, setActiveSlot] = useState(0);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showRecharge, setShowRecharge] = useState(false);
  const [savingBirthDetails, setSavingBirthDetails] = useState(false);
  const [birthDetailsError, setBirthDetailsError] = useState('');
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [bookingKundli, setBookingKundli] = useState<KundliFullResult | null>(null);
  const [bookingKundliLoading, setBookingKundliLoading] = useState(false);
  const { astrologer, loading: astrologerLoading, notFound } = useAstrologer(id);
  const [effectivePrice, setEffectivePrice] = useState<EffectivePrice | null>(null);

  // The real, offer/loyalty-adjusted price for this exact type — recomputed
  // whenever the user switches format, so what they see here always matches
  // what gets locked in the moment they actually start.
  useEffect(() => {
    if (!astrologer) return;
    let cancelled = false;
    setEffectivePrice(null);
    astrologerService.getEffectivePrice(astrologer.id, activeType).then(p => { if (!cancelled) setEffectivePrice(p); }).catch(() => {});
    return () => { cancelled = true; };
  }, [astrologer?.id, activeType]);

  const hasBirthDetails = !!(currentUser?.birthDate && currentUser?.birthTime && currentUser?.birthLatitude != null && currentUser?.birthLongitude != null && currentUser?.birthTimezoneOffsetMinutes != null);

  // Auto-compute Kundli preview when user has birth details saved
  useEffect(() => {
    if (!currentUser?.birthDate || !currentUser?.birthTime || currentUser?.birthLatitude == null || currentUser?.birthLongitude == null || currentUser?.birthTimezoneOffsetMinutes == null) {
      setBookingKundli(null);
      return;
    }
    let cancelled = false;
    setBookingKundliLoading(true);
    calculatorService.kundliFull({
      date: currentUser.birthDate,
      time: currentUser.birthTime,
      latitude: currentUser.birthLatitude,
      longitude: currentUser.birthLongitude,
      timezoneOffsetMinutes: currentUser.birthTimezoneOffsetMinutes,
    })
      .then(res => { if (!cancelled) setBookingKundli(res); })
      .catch(() => {})
      .finally(() => { if (!cancelled) setBookingKundliLoading(false); });
    return () => { cancelled = true; };
  }, [currentUser?.birthDate, currentUser?.birthTime, currentUser?.birthLatitude, currentUser?.birthLongitude, currentUser?.birthTimezoneOffsetMinutes]);

  if (astrologerLoading) return <div className={`${styles.pageWrapper} ${styles.darkPage}`} ><BrandLoader variant="page" /></div>;
  if (notFound || !astrologer) return <div className={`${styles.pageWrapper} ${styles.darkPage}`} style={{ textAlign: 'center', padding: '100px 20px' }}>Astrologer not found.</div>;

  const live = publicStates[astrologer.id];
  const liveLabel = !live ? null : live.status === 'ONLINE_AVAILABLE' ? '🟢 Available now' : live.status === 'ONLINE_BUSY' ? '🟡 Currently busy' : live.status === 'AWAY' ? '⚪ Away' : '⚪ Offline';
  const isUnavailable = live?.status === 'OFFLINE' || live?.status === 'AWAY';

  const handleSaveBirthDetails = async (details: BirthDetailsSubmitValue) => {
    setSavingBirthDetails(true);
    setBirthDetailsError('');
    const ok = await saveBirthDetails({
      birthDate: details.date,
      birthTime: details.time,
      birthPlace: details.placeName,
      birthLatitude: details.latitude,
      birthLongitude: details.longitude,
      birthTimezoneOffsetMinutes: details.timezoneOffsetMinutes,
    });
    if (!ok) {
      setBirthDetailsError('Could not save your birth details. Please try again.');
      setSavingBirthDetails(false);
      return;
    }
    try {
      const k = await calculatorService.kundliFull({
        date: details.date,
        time: details.time,
        latitude: details.latitude,
        longitude: details.longitude,
        timezoneOffsetMinutes: details.timezoneOffsetMinutes,
      });
      setBookingKundli(k);
    } catch {
      // Non-blocking fallback
    }
    setIsEditingDetails(false);
    setSavingBirthDetails(false);
  };

  const OPTIONS = [
    { type: 'chat', label: 'Live Chat', price: astrologer.price * 20, desc: 'Real-time text consultation' },
    { type: 'voice', label: 'Voice Call', price: astrologer.price * 25, desc: 'Live voice guidance call' },
  ];

  // Each format has its own real rate — chat and voice are genuinely
  // different prices, not the same number relabeled (see UiAstrologer's own
  // comment). Used by the format cards below; `effectivePrice` (fetched for
  // whichever format is actively selected) still overrides this with the
  // real offer/loyalty-adjusted figure once it loads.
  const basePriceFor = (type: string) => (type === 'voice' ? astrologer.callPrice : astrologer.price);

  const SLOTS = [
    'Today - 04:30 PM',
    'Today - 06:00 PM',
    'Today - 07:30 PM',
    'Tomorrow - 10:00 AM',
    'Tomorrow - 11:30 AM',
    'Tomorrow - 03:00 PM',
  ];

  const selectedOpt = OPTIONS.find(o => o.type === activeType)!;

  const handleStartNow = async () => {
    if (!currentUser) {
      setPendingAction('consultation-booking');
      setShowLoginModal(true);
      return;
    }
    if (!hasBirthDetails) {
      setIsEditingDetails(true);
      return;
    }
    if (!walletBalance || walletBalance <= 0) {
      setShowRecharge(true);
      return;
    }
    setStarting(true);
    setError(null);
    try {
      const category = astrologer.category[0] || astrologer.specialization[0];
      const kundliDetails = hasBirthDetails && currentUser ? {
        name: currentUser.name,
        date: currentUser.birthDate!,
        time: currentUser.birthTime || undefined,
        placeName: currentUser.birthPlace || undefined,
        latitude: currentUser.birthLatitude ?? undefined,
        longitude: currentUser.birthLongitude ?? undefined,
        timezoneOffsetMinutes: currentUser.birthTimezoneOffsetMinutes ?? undefined,
      } : undefined;
      const result = await requestConsultation(astrologer.id, category, activeType, undefined, kundliDetails);
      if (result.outcome === 'UNAVAILABLE') {
        setError(result.reason || 'This astrologer is unavailable right now.');
        setStarting(false);
        return;
      }
      setPage('consultation-waiting');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      setError((e as Error).message);
      setStarting(false);
    }
  };

  return (
    <div className={`${styles.pageWrapper} ${styles.darkPage}`}>
      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <span className="section-eyebrow">Secure Consultation Scheduler</span>
          <h1 className={styles.pageTitle}>Choose Your Guidance</h1>
          <div className={styles.divider}>✦ ❖ ✦</div>
          <p className={styles.pageSubtitle}>
            {astrologer.name}{liveLabel ? ` · ${liveLabel}` : ''}
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginBottom: '32px' }}>
          <button className={mode === 'now' ? 'btn btn-gold btn-sm' : 'btn btn-outline-light btn-sm'} onClick={() => setMode('now')}>Consult Now</button>
          <button className={mode === 'schedule' ? 'btn btn-gold btn-sm' : 'btn btn-outline-light btn-sm'} onClick={() => setMode('schedule')}>Schedule for Later</button>
        </div>

        {!currentUser ? (
          <div className={styles.bookingLayout}>
            <div className={styles.bookingOptionsCard} style={{ textAlign: 'center', padding: '48px 24px' }}>
              <div style={{ fontSize: '40px', marginBottom: '16px', color: 'var(--color-gold)' }}>✦</div>
              <h2 className={styles.contentSectionTitle} style={{ border: 'none', justifyContent: 'center', fontSize: '1.5rem', marginBottom: '12px' }}>
                Sign In to Prepare Your Kundli
              </h2>
              <p className={styles.reviewCount} style={{ maxWidth: '540px', margin: '0 auto 28px', lineHeight: 1.6, fontSize: '14px' }}>
                To connect with <strong>{astrologer.name}</strong>, your birth details (Date, Time, & Place of Birth) are required. TredevAstro automatically generates your Vedic Kundli so the astrologer can review your charts, dashas, and planetary placements live during your session.
              </p>
              <button
                className="btn btn-gold"
                style={{ padding: '12px 36px', fontSize: '15px' }}
                onClick={() => {
                  setPendingAction('consultation-booking');
                  setShowLoginModal(true);
                }}
              >
                Log In or Sign Up to Continue
              </button>
            </div>

            <div className={styles.profileSidebar} style={{ textAlign: 'left' }}>
              <h3 className={styles.sidebarName} style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Consultation Info</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                <span>Astrologist</span>
                <span style={{ color: 'var(--color-text-light)' }}>{astrologer.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                <span>Experience</span>
                <span style={{ color: 'var(--color-text-light)' }}>{astrologer.experience}+ Years</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', fontSize: '13px' }}>
                <span>Rate</span>
                <span style={{ color: 'var(--color-text-light)' }}>₹{astrologer.price}/min</span>
              </div>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                Sign in to view your real-time wallet balance and generate your Kundli for {astrologer.name}.
              </p>
            </div>
          </div>
        ) : mode === 'now' ? (
          <div className={styles.bookingLayout}>
            <div className={styles.bookingOptionsCard}>
              {/* Step 1: Format selection */}
              <div className={styles.contentSection}>
                <h3 className={styles.contentSectionTitle} style={{ border: 'none' }}>1. Select Consultation Format</h3>
                <div className={styles.optionSelectGrid}>
                  {OPTIONS.map(opt => (
                    <div
                      key={opt.type}
                      className={`${styles.optionSelector} ${activeType === opt.type ? styles.optionSelectorActive : ''}`}
                      onClick={() => setActiveType(opt.type as any)}
                    >
                      <span className={styles.optionName}>{opt.label}</span>
                      <span className={styles.optionPrice}>
                        {opt.type === activeType && effectivePrice && effectivePrice.appliedOfferPercent > 0 ? (
                          <>
                            <span style={{ textDecoration: 'line-through', opacity: 0.55, marginRight: 4 }}>₹{basePriceFor(opt.type)}</span>
                            ₹{effectivePrice.pricePerMin}/min
                          </>
                        ) : (
                          <>₹{basePriceFor(opt.type)}/min</>
                        )}
                      </span>
                    </div>
                  ))}
                </div>
                {effectivePrice && effectivePrice.appliedOfferPercent > 0 && (
                  <p className={styles.reviewCount} style={{ marginTop: '4px', color: 'var(--color-gold)' }}>
                    {effectivePrice.isLoyal ? `Loyalty discount applied — ${effectivePrice.appliedOfferPercent}% off` : `Offer applied — ${effectivePrice.appliedOfferPercent}% off`}
                  </p>
                )}
              </div>

              {/* Step 2: Birth Details & Kundli Generation */}
              <div className={styles.contentSection} style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--border-subtle, rgba(181, 138, 59, 0.2))' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 className={styles.contentSectionTitle} style={{ border: 'none', margin: 0 }}>2. Client Kundli & Birth Details</h3>
                  {hasBirthDetails && !isEditingDetails && (
                    <button
                      type="button"
                      className="btn btn-outline-light btn-sm"
                      style={{ fontSize: '12px', padding: '5px 14px', borderColor: 'var(--border-strong, #8F6A22)', color: 'var(--text-primary)', fontWeight: 500, borderRadius: '6px' }}
                      onClick={() => setIsEditingDetails(true)}
                    >
                      Change Details
                    </button>
                  )}
                </div>

                {!hasBirthDetails || isEditingDetails ? (
                  <div>
                    <p className={styles.reviewCount} style={{ marginBottom: '16px' }}>
                      {astrologer.name} needs your birth details to generate your Kundli chart. Saved once to your profile so it's ready for this and future consultations.
                    </p>
                    <BirthDetailsForm
                      onSubmit={handleSaveBirthDetails}
                      submitLabel={savingBirthDetails ? 'Generating Kundli…' : 'Generate Kundli for Consultation'}
                      idPrefix="consult-birth"
                      initialValues={toSavedBirthDetails(currentUser)}
                      showNameField={true}
                      showGenderField={true}
                    />
                    {isEditingDetails && hasBirthDetails && (
                      <button
                        type="button"
                        className="btn btn-outline-light btn-sm"
                        style={{ marginTop: '12px' }}
                        onClick={() => setIsEditingDetails(false)}
                      >
                        Cancel & Keep Saved Details
                      </button>
                    )}
                    {birthDetailsError && <p style={{ color: '#c0392b', fontSize: '12px', marginTop: '12px' }}>{birthDetailsError}</p>}
                  </div>
                ) : (
                  <div
                    style={{
                      background: 'var(--surface-elevated, #FAF7F0)',
                      border: '1.5px solid var(--border-strong, rgba(181, 138, 59, 0.35))',
                      borderRadius: '12px',
                      padding: '20px 22px',
                      boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
                      <div>
                        <div style={{ fontFamily: 'var(--font-serif)', fontSize: '1.25rem', fontWeight: 600, color: 'var(--gold-secondary, #8F6A22)' }}>
                          ✦ {currentUser.name || 'Client'}'s Kundli
                        </div>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary, #68717A)', marginTop: 4, fontWeight: 400 }}>
                          Born <strong>{currentUser.birthDate}</strong> at <strong>{currentUser.birthTime || 'Time not specified'}</strong> · {currentUser.birthPlace || 'Location specified'}
                        </div>
                      </div>
                      <div
                        style={{
                          fontSize: '11px',
                          background: 'rgba(46, 125, 50, 0.12)',
                          color: '#2e7d32',
                          border: '1px solid rgba(46, 125, 50, 0.3)',
                          padding: '4px 12px',
                          borderRadius: '999px',
                          fontWeight: 600,
                          letterSpacing: '0.02em',
                        }}
                      >
                        ✓ Kundli Ready for Review
                      </div>
                    </div>

                    {bookingKundliLoading ? (
                      <div style={{ fontSize: '13px', color: 'var(--text-muted, #8C8A84)', padding: '20px 0', textAlign: 'center' }}>
                        Computing astrological chart for {astrologer.name}…
                      </div>
                    ) : bookingKundli ? (
                      <div>
                        {(() => {
                          const moonSign = toChartPlanets(bookingKundli.kundli, bookingKundli.bhavChalit).find(p => p.id === 'moon')?.sign || '—';
                          const activeMaha = bookingKundli.mahadashaTimeline.find(m => m.active);
                          const doshas = [
                            bookingKundli.doshas.kaalSarp.isKaalSarp && 'Kaal Sarp Dosha',
                            bookingKundli.doshas.sadeSati.active && 'Sade Sati Active',
                          ].filter(Boolean);

                          const statBoxStyle: React.CSSProperties = {
                            background: 'var(--surface, #FAF7F0)',
                            padding: '10px 14px',
                            borderRadius: '8px',
                            border: '1px solid var(--border-subtle, rgba(181, 138, 59, 0.22))',
                            boxShadow: '0 1px 4px rgba(0,0,0,0.02)',
                          };

                          const labelStyle: React.CSSProperties = {
                            fontSize: '10.5px',
                            textTransform: 'uppercase',
                            letterSpacing: '0.06em',
                            fontWeight: 600,
                            color: 'var(--text-secondary, #68717A)',
                            marginBottom: '4px',
                          };

                          const valStyle: React.CSSProperties = {
                            fontSize: '14.5px',
                            fontWeight: 700,
                            color: 'var(--text-primary, #182333)',
                            letterSpacing: '0.01em',
                          };

                          return (
                            <div>
                              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, marginBottom: 14 }}>
                                <div style={statBoxStyle}>
                                  <div style={labelStyle}>Lagna (Ascendant)</div>
                                  <div style={valStyle}>{cap(bookingKundli.kundli.ascendant.rashi)}</div>
                                </div>
                                <div style={statBoxStyle}>
                                  <div style={labelStyle}>Chandra Rashi</div>
                                  <div style={valStyle}>{cap(moonSign)}</div>
                                </div>
                                <div style={statBoxStyle}>
                                  <div style={labelStyle}>Nakshatra</div>
                                  <div style={valStyle}>
                                    {bookingKundli.kundli.moonNakshatra.name} (Pada {bookingKundli.kundli.moonNakshatra.pada})
                                  </div>
                                </div>
                                {activeMaha && (
                                  <div style={statBoxStyle}>
                                    <div style={labelStyle}>Current Mahadasha</div>
                                    <div style={valStyle}>{cap(activeMaha.lord)}</div>
                                  </div>
                                )}
                              </div>

                              {doshas.length > 0 && (
                                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                                  {doshas.map(d => (
                                    <span
                                      key={String(d)}
                                      style={{
                                        fontSize: '11.5px',
                                        padding: '3px 12px',
                                        borderRadius: '999px',
                                        background: 'rgba(181, 138, 59, 0.12)',
                                        border: '1px solid var(--border-strong, rgba(181, 138, 59, 0.4))',
                                        color: 'var(--gold-secondary, #8F6A22)',
                                        fontWeight: 600,
                                      }}
                                    >
                                      {d}
                                    </span>
                                  ))}
                                </div>
                              )}

                              <div
                                style={{
                                  marginTop: '12px',
                                  padding: '10px 14px',
                                  background: 'rgba(181, 138, 59, 0.08)',
                                  border: '1px solid var(--border-subtle, rgba(181, 138, 59, 0.2))',
                                  borderRadius: '6px',
                                  color: 'var(--text-primary, #182333)',
                                  fontSize: '12px',
                                  lineHeight: 1.6,
                                  display: 'flex',
                                  alignItems: 'flex-start',
                                  gap: '8px',
                                }}
                              >
                                <span style={{ color: 'var(--gold-secondary, #8F6A22)', flexShrink: 0, fontSize: '13px' }}>✦</span>
                                <span>
                                  <strong>{astrologer.name}</strong> will review your complete Kundli, divisional placements (D1, D9, Bhav Chalit), and dashas inside the astrologer console during the consultation.
                                </span>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    ) : (
                      <p style={{ fontSize: '13px', color: 'var(--text-secondary, #68717A)', margin: 0 }}>
                        Your birth details are attached. {astrologer.name} will compute and review your Kundli as soon as you connect.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <p className={styles.reviewCount} style={{ marginTop: '20px' }}>
                This connects you to the astrologer's real-time queue. Once connected, your session bills per minute straight from your wallet and ends automatically if your balance runs out — top up any time, including mid-session.
              </p>
            </div>

            <div className={styles.profileSidebar} style={{ textAlign: 'left' }}>
              <h3 className={styles.sidebarName} style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Summary</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                <span>Astrologist</span>
                <span style={{ color: 'var(--color-text-light)' }}>{astrologer.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                <span>Format</span>
                <span style={{ color: 'var(--color-text-light)' }}>{selectedOpt.label}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', fontSize: '13px' }}>
                <span>Rate</span>
                <span style={{ color: 'var(--color-text-light)' }}>₹{effectivePrice?.pricePerMin ?? astrologer.price}/min</span>
              </div>
              <div style={{ borderTop: '1px solid rgba(184,138,59,0.15)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontWeight: 600, color: 'var(--color-gold)' }}>
                <span>Your Wallet Balance</span>
                <span>₹{walletBalance ?? 0}</span>
              </div>
              {(!walletBalance || walletBalance <= 0) && (
                <p style={{ color: '#c0392b', fontSize: '12px', marginTop: '12px' }}>
                  Your wallet is empty — recharge to start a consultation.
                </p>
              )}
              {error && <p style={{ color: '#c0392b', fontSize: '12px', marginTop: '12px' }}>{error}</p>}
              {isUnavailable && <p style={{ color: '#c0392b', fontSize: '12px', marginTop: '12px' }}>This astrologer appears to be unavailable right now.</p>}
              <button
                className="btn btn-gold"
                style={{ width: '100%', marginTop: '20px' }}
                disabled={starting || isUnavailable || !hasBirthDetails}
                onClick={handleStartNow}
              >
                {starting
                  ? 'Connecting…'
                  : !hasBirthDetails
                  ? 'Enter Birth Details to Continue'
                  : (!walletBalance || walletBalance <= 0)
                  ? 'Recharge Wallet'
                  : 'Start Consultation'}
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.bookingLayout}>
            <div className={styles.bookingOptionsCard}>
              <div className={styles.contentSection}>
                <h3 className={styles.contentSectionTitle} style={{ border: 'none' }}>1. Select Consultation Format</h3>
                <div className={styles.optionSelectGrid}>
                  {OPTIONS.map(opt => (
                    <div
                      key={opt.type}
                      className={`${styles.optionSelector} ${activeType === opt.type ? styles.optionSelectorActive : ''}`}
                      onClick={() => setActiveType(opt.type as any)}
                    >
                      <span className={styles.optionName}>{opt.label}</span>
                      <span className={styles.optionPrice}>₹{opt.price}</span>
                      <p className={styles.reviewCount} style={{ marginTop: '6px', fontSize: '9px', lineHeight: 1.2 }}>{opt.desc}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className={styles.slotsSection}>
                <h3 className={styles.contentSectionTitle} style={{ border: 'none' }}>2. Available Time Slots</h3>
                <p className={styles.reviewCount} style={{ marginBottom: '12px', color: '#c0392b' }}>
                  Scheduling a future slot isn't available yet — these times aren't real bookable slots. Use "Consult Now" above for an immediate session instead.
                </p>
                <div className={styles.slotsGrid}>
                  {SLOTS.map((s, idx) => (
                    <button
                      key={s}
                      className={`${styles.slotBtn} ${activeSlot === idx ? styles.slotBtnActive : ''}`}
                      onClick={() => setActiveSlot(idx)}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Pricing Summary Sidebar */}
            <div className={styles.profileSidebar} style={{ textAlign: 'left' }}>
              <h3 className={styles.sidebarName} style={{ fontSize: '1.25rem', marginBottom: '12px' }}>Summary</h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                <span>Astrologist</span>
                <span style={{ color: 'var(--color-text-light)' }}>{astrologer.name}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '13px' }}>
                <span>Format</span>
                <span style={{ color: 'var(--color-text-light)' }}>{selectedOpt.label}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', fontSize: '13px' }}>
                <span>Time Slot</span>
                <span style={{ color: 'var(--color-text-light)' }}>{SLOTS[activeSlot]}</span>
              </div>

              <div style={{ borderTop: '1px solid rgba(184,138,59,0.15)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontWeight: 600, color: 'var(--color-gold)' }}>
                <span>Total Fees</span>
                <span>₹{selectedOpt.price}</span>
              </div>

              <button className="btn btn-outline-light" disabled style={{ width: '100%', marginTop: '20px', cursor: 'not-allowed' }} title="Not available yet — use Consult Now instead">
                Not Available Yet
              </button>
            </div>
          </div>
        )}
      </div>
      {showRecharge && <RechargeWalletModal onClose={() => setShowRecharge(false)} />}
    </div>
  );
}

// 4b. Consultation Waiting / Queue Page — reflects the realtime backend's
// authoritative queue position and assignment state. Nothing here is
// computed client-side; it only renders what server/store.ts has decided.
function ConsultationWaitingPage() {
  const { setPage, setSelectedId, walletBalance, refreshWalletBalance } = useAppContext();
  const { userSync, recommendations, queueExpired, clearQueueExpired, cancelMyQueueEntry, endConsultationById, cancelConsultationById, expiringSoon } = useRealtime();
  const [cancellingRequest, setCancellingRequest] = useState(false);
  const [justReviewed, setJustReviewed] = useState(false);
  const [ending, setEnding] = useState(false);
  const [endError, setEndError] = useState('');
  const [countdown, setCountdown] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState('');
  const [showRecharge, setShowRecharge] = useState(false);

  // The consultation that just ended is the moment billing actually happened
  // (settleConsultationBilling, backend) — refresh the header's balance once
  // rather than on every tick.
  useEffect(() => {
    if (userSync?.consultation?.status === 'COMPLETED') refreshWalletBalance();
  }, [userSync?.consultation?.status, refreshWalletBalance]);

  // Running elapsed-time display for the user's side, mirroring the
  // astrologer-side one in AstrologistDashboard/sections/Overview.tsx's
  // LiveStatusCard — this app only had it on the astrologer's side before.
  useEffect(() => {
    const startedAt = userSync?.consultation?.startedAt;
    if (!startedAt) { setElapsed(''); return; }
    const tick = () => {
      const ms = Date.now() - startedAt;
      const mins = Math.floor(ms / 60000);
      const secs = Math.floor((ms % 60000) / 1000);
      setElapsed(`${mins}:${String(secs).padStart(2, '0')}`);
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [userSync?.consultation?.startedAt]);

  // expiringSoon starts at a fixed 60s from the server (see
  // realtimeStore.ts's scheduleExpiry) — ticked down client-side just for
  // a live-feeling countdown; the server's own end-timer is the real clock.
  useEffect(() => {
    if (!expiringSoon || expiringSoon.consultationId !== userSync?.consultation?.id) { setCountdown(null); return; }
    setCountdown(expiringSoon.remainingSeconds);
    const id = window.setInterval(() => setCountdown(s => (s !== null && s > 0 ? s - 1 : 0)), 1000);
    return () => window.clearInterval(id);
  }, [expiringSoon, userSync?.consultation?.id]);

  const astrologerId = userSync?.queueEntry?.astrologerId ?? userSync?.consultation?.astrologerId;
  const { astrologer } = useAstrologer(astrologerId);

  const goToAstrologer = (targetId: number) => {
    clearQueueExpired();
    setSelectedId(targetId);
    setPage('consultation-booking');
  };

  if (!userSync || (!userSync.queueEntry && !userSync.consultation)) {
    return (
      <div className={`${styles.pageWrapper} ${styles.darkPage}`}>
        <div className={styles.container} style={{ textAlign: 'center', padding: '100px 20px' }}>
          <h2>No active consultation request</h2>
          <button className="btn btn-gold" style={{ marginTop: '20px' }} onClick={() => setPage('astrologers')}>Browse Astrologers</button>
        </div>
      </div>
    );
  }

  const recsBlock = recommendations && recommendations.length > 0 && (
    <div style={{ marginTop: '32px' }}>
      <h3 className={styles.contentSectionTitle} style={{ border: 'none', textAlign: 'center' }}>Don't want to wait? Similar astrologers available now</h3>
      <div className={styles.optionSelectGrid} style={{ marginTop: '16px' }}>
        {recommendations.map(rec => (
          <div key={rec.id} className={styles.optionSelector} onClick={() => goToAstrologer(rec.id)} style={{ cursor: 'pointer' }}>
            <span className={styles.optionName}>{rec.name}</span>
            <p className={styles.reviewCount} style={{ margin: '4px 0' }}>{rec.category.join(', ')}</p>
            <span className={styles.optionPrice}>★ {rec.rating} · {rec.status === 'ONLINE_AVAILABLE' ? '🟢 Available now' : rec.status === 'ONLINE_BUSY' ? '🟡 Busy' : '⚪ Offline'} · ₹{rec.price}/min</span>
          </div>
        ))}
      </div>
    </div>
  );

  if (queueExpired) {
    return (
      <div className={`${styles.pageWrapper} ${styles.darkPage}`}>
        <div className={styles.container}>
          <div className={styles.pageHeader}>
            <h1 className={styles.pageTitle}>This consultation is taking longer than expected</h1>
            <p className={styles.pageSubtitle}>Your wait for {astrologer?.name || 'this astrologer'} timed out. Choose another astrologer below, or check back later.</p>
          </div>
          {/* recsBlock only renders once recommendations have actually
              loaded — without a real fallback, a visitor with none left this
              page with no in-page action at all. */}
          {!recsBlock && (
            <div style={{ textAlign: 'center' }}>
              <button className="btn btn-gold" onClick={() => setPage('astrologers')}>Browse Astrologers</button>
            </div>
          )}
          {recsBlock}
        </div>
      </div>
    );
  }

  if (userSync.queueEntry) {
    const { position, eta } = userSync;
    return (
      <div className={`${styles.pageWrapper} ${styles.darkPage}`}>
        <div className={styles.container}>
          <div className={styles.pageHeader}>
            <span className="section-eyebrow">Astrologer Currently Busy</span>
            <h1 className={styles.pageTitle}>{astrologer?.name || 'Your astrologer'} is consulting another client</h1>
            <p className={styles.pageSubtitle}>We'll notify you the instant they're ready — no need to refresh this page.</p>
          </div>
          <div className={styles.bookingOptionsCard} style={{ maxWidth: '480px', margin: '0 auto', textAlign: 'center' }}>
            <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--color-gold)' }}>
              {position === 1 ? "You're next" : `You're #${position}`}
            </div>
            {eta && <p className={styles.reviewCount} style={{ marginTop: '8px' }}>Estimated wait: {eta.minMinutes}-{eta.maxMinutes} min</p>}
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'center', marginTop: '24px' }}>
              <button className="btn btn-outline-light" onClick={() => cancelMyQueueEntry().then(() => setPage('astrologers'))}>Leave Queue</button>
            </div>
          </div>
          {recsBlock}
        </div>
      </div>
    );
  }

  const consultation = userSync.consultation!;
  if (consultation.status === 'ASSIGNED') {
    const handleCancelRequest = async () => {
      setCancellingRequest(true);
      try { await cancelConsultationById(consultation.id); } finally { setCancellingRequest(false); }
    };
    return (
      <div className={`${styles.pageWrapper} ${styles.darkPage}`}>
        <div className={styles.container} style={{ textAlign: 'center', padding: '80px 20px' }}>
          <h2>Connecting you to {astrologer?.name}…</h2>
          <p className={styles.reviewCount} style={{ marginTop: '8px' }}>Waiting for them to accept your request.</p>
          {/* Previously no way out at all if the astrologer never responds
              — reopening the app just landed back on this same screen. */}
          <button className="btn btn-outline-light" style={{ marginTop: '24px' }} disabled={cancellingRequest} onClick={handleCancelRequest}>
            {cancellingRequest ? 'Cancelling…' : 'Cancel Request'}
          </button>
        </div>
      </div>
    );
  }
  if (consultation.status === 'ACTIVE' || consultation.status === 'ACCEPTED') {
    const showLowBalance = countdown !== null && expiringSoon?.consultationId === consultation.id;
    // Live-feeling estimate only — the server's own deferred-billing settle
    // (settleConsultationBilling) is the real charge, computed once the
    // session actually ends, never ticked down client-side.
    const elapsedMinutes = consultation.startedAt ? (Date.now() - consultation.startedAt) / 60_000 : 0;
    const estimatedRemaining = walletBalance != null ? Math.max(0, walletBalance - consultation.pricePerMin * elapsedMinutes) : null;
    const handleEnd = async () => {
      setEnding(true);
      setEndError('');
      try {
        await endConsultationById(consultation.id);
      } catch (err) {
        console.error('Failed to end consultation:', err);
        setEndError((err as Error).message || 'Failed to end consultation.');
      } finally {
        setEnding(false);
      }
    };
    return (
      <div className={`${styles.pageWrapper} ${styles.darkPage}`}>
        <div className={styles.container} style={{ maxWidth: '600px' }}>
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <h2>Your consultation with {astrologer?.name} is now active</h2>
            <p className={styles.reviewCount} style={{ marginTop: '8px' }}>{consultation.category} · {consultation.type} · ₹{consultation.pricePerMin}/min</p>
            {elapsed && (
              <p style={{ marginTop: '8px', fontFamily: 'var(--font-sans)', fontWeight: 700, fontSize: '1.1rem', color: 'var(--color-gold)' }}>{elapsed}</p>
            )}
            {estimatedRemaining !== null && (
              <p style={{ marginTop: '4px', fontFamily: 'var(--font-sans)', fontSize: '0.8rem', color: 'var(--color-text-light)' }}>
                ~₹{Math.round(estimatedRemaining)} wallet balance remaining
              </p>
            )}
          </div>

          {showLowBalance && (
            <div style={{ border: '1px solid var(--color-gold)', background: 'rgba(184,138,59,0.08)', borderRadius: '8px', padding: '14px 16px', marginBottom: '16px', textAlign: 'center' }}>
              <p style={{ margin: '0 0 10px', fontSize: '14px' }}>
                Your balance runs out in <strong>{countdown}s</strong> — recharge to keep going.
              </p>
              <button className="btn btn-gold btn-sm" onClick={() => setShowRecharge(true)}>Recharge Wallet</button>
            </div>
          )}

          {consultation.type === 'voice' ? (
            <CallWindow consultationId={consultation.id} otherPartyName={astrologer?.name || 'your astrologer'} isInitiator />
          ) : (
            <ChatWindow consultationId={consultation.id} otherPartyName={astrologer?.name || 'your astrologer'} allowMediaUpload />
          )}
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', marginTop: '20px' }}>
            <button className="btn btn-outline-light" disabled={ending} onClick={handleEnd}>{ending ? 'Ending…' : 'End Consultation'}</button>
            {endError && <p style={{ color: 'var(--danger, #e05252)', fontSize: 13, margin: '4px 0 0' }}>{endError}</p>}
          </div>
        </div>
        {showRecharge && <RechargeWalletModal onClose={() => setShowRecharge(false)} />}
      </div>
    );
  }
  if (consultation.status === 'COMPLETED') {
    // ponytail: `justReviewed` is local-only, so navigating away and back to
    // this same completed consultation re-shows the form; submitting again
    // just surfaces the backend's ALREADY_REVIEWED error. Fine for now — a
    // real fix needs `reviewed` on the realtime Consultation type itself.
    const insufficientBalance = consultation.endReason === 'INSUFFICIENT_BALANCE';
    return (
      <div className={`${styles.pageWrapper} ${styles.darkPage}`}>
        <div className={styles.container} style={{ maxWidth: '480px', textAlign: 'center', padding: '60px 20px' }}>
          <h2>Your consultation with {astrologer?.name || 'your astrologer'} has ended</h2>
          <p className={styles.reviewCount} style={{ marginTop: '8px' }}>{consultation.category} · {consultation.type}</p>
          {insufficientBalance && (
            <div style={{ border: '1px solid var(--color-gold)', background: 'rgba(184,138,59,0.08)', borderRadius: '8px', padding: '14px 16px', margin: '16px 0', textAlign: 'center' }}>
              <p style={{ margin: '0 0 10px', fontSize: '14px' }}>Your wallet balance ran out, so the session ended automatically.</p>
              <button className="btn btn-gold btn-sm" onClick={() => setShowRecharge(true)}>Recharge Wallet</button>
            </div>
          )}
          {justReviewed ? (
            <p className={styles.reviewCount} style={{ marginTop: '16px', color: 'var(--color-gold)' }}>✦ Thanks for your feedback!</p>
          ) : (
            <ReviewFormInline consultation={consultation} onDone={() => setJustReviewed(true)} />
          )}
          <button className="btn btn-outline-light" style={{ marginTop: '20px' }} onClick={() => setPage('home')}>Back to Home</button>
        </div>
        {showRecharge && <RechargeWalletModal onClose={() => setShowRecharge(false)} />}
      </div>
    );
  }
  if (consultation.status === 'DECLINED') {
    return (
      <div className={`${styles.pageWrapper} ${styles.darkPage}`}>
        <div className={styles.container}>
          <div className={styles.pageHeader}>
            <h1 className={styles.pageTitle}>Your request was declined</h1>
            <p className={styles.pageSubtitle}>{astrologer?.name} wasn't able to take this consultation. Try another astrologer below.</p>
          </div>
          {!recsBlock && (
            <div style={{ textAlign: 'center' }}>
              <button className="btn btn-gold" onClick={() => setPage('astrologers')}>Browse Astrologers</button>
            </div>
          )}
          {recsBlock}
        </div>
      </div>
    );
  }
  return (
    <div className={`${styles.pageWrapper} ${styles.darkPage}`}>
      <div className={styles.container} style={{ textAlign: 'center', padding: '80px 20px' }}>
        <h2>Consultation {consultation.status.toLowerCase()}</h2>
        <button className="btn btn-gold" style={{ marginTop: '20px' }} onClick={() => setPage('astrologers')}>Browse Astrologers</button>
      </div>
    </div>
  );
}

// 5. Report Detail Page
// Same preset keys as the public Reports section's COVER_PATTERNS/admin
// ReportsPage's dropdown — kept local here too rather than imported, so this
// route's chunk doesn't pull in the Reports section bundle just for this.
const COVER_PATTERNS: Record<string, string> = {
  dots: 'radial-gradient(rgba(199,161,90,0.35) 1.5px, transparent 1.5px)',
  stripes: 'repeating-linear-gradient(45deg, rgba(199,161,90,0.18) 0 10px, transparent 10px 20px)',
  grid: 'linear-gradient(rgba(199,161,90,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(199,161,90,0.2) 1px, transparent 1px)',
  waves: 'repeating-radial-gradient(circle at 0 0, transparent 0, rgba(199,161,90,0.15) 18px)',
};

function ReportDetailPage({ id }: { id: any }) {
  const { isLoggedIn, setShowLoginModal, currentUser, saveMyEmail, confirmPaymentResult } = useAppContext();
  const [report, setReport] = useState<AstrologyReport | null>(null);
  useSeoOverride(report ? {
    title: report.title,
    description: `${report.subtitle ? report.subtitle + '. ' : ''}${report.description}`.slice(0, 300),
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: report.title,
      description: report.description,
      category: report.category,
      offers: { '@type': 'Offer', priceCurrency: 'INR', price: report.price, availability: 'https://schema.org/InStock' },
    },
  } : null);
  const [buying, setBuying] = useState<ReportBundle | null>(null);
  const [buyError, setBuyError] = useState('');
  // The "where should we send this" checkpoint before paying — set to the
  // bundle the user picked once they click Select, cleared once they either
  // confirm (payment starts) or cancel. Lives here rather than firing
  // straight from the bundle button so a phone-only signup (placeholder
  // @firebase.local email — see authService.ts) can supply a real one first.
  const [pendingBundle, setPendingBundle] = useState<{ key: ReportBundle; title: string; price: number; desc: string } | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [emailError, setEmailError] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);
  const [editingEmail, setEditingEmail] = useState(false);
  // One-shot flip animation on clicking the cover (see .manuscriptFlip) —
  // toggled via class rather than :active so it's visible on touch too.

  useEffect(() => {
    contentService.getReport(Number(id)).then(setReport).catch(() => setReport(null));
  }, [id]);

  if (!report) {
    return (
      <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
        <div className={styles.container}><BrandLoader variant="page" label="Opening your report…" /></div>
      </div>
    );
  }

  const BUNDLES: { key: ReportBundle; title: string; price: number; desc: string }[] = [
    { key: 'report-only', title: 'Digital Manuscript Only', price: report.price, desc: 'Vedic report delivered as dynamic dashboard + PDF' },
    { key: 'report-qa', title: 'Manuscript + 2 Astrologist Qs', price: report.price + 300, desc: 'Add 2 direct questions to our Acharyas' },
    { key: 'report-consult', title: 'Manuscript + 15-min Consult', price: report.price + 900, desc: 'Includes direct video consultation regarding transits' },
  ];

  const hasRealEmail = !!currentUser && !currentUser.email.endsWith('@firebase.local');

  const handleSelectBundle = (bundle: typeof BUNDLES[0]) => {
    if (!isLoggedIn) {
      setShowLoginModal(true);
      return;
    }
    setBuyError('');
    setEmailError('');
    setEmailInput(hasRealEmail ? currentUser!.email : '');
    setEditingEmail(false);
    setPendingBundle(bundle);
  };

  const startPayment = async (bundle: typeof BUNDLES[0]) => {
    setPendingBundle(null);
    setBuying(bundle.key);
    setBuyError('');
    try {
      const result = await paymentService.pay({ purpose: 'REPORT_PURCHASE', reportId: report.id, bundle: bundle.key });
      confirmPaymentResult(result);
    } catch (err) {
      if (err instanceof PaymentApiError && err.code === USER_CANCELLED) {
        setBuyError('Payment cancelled.');
      } else {
        setBuyError(err instanceof PaymentApiError ? err.message : 'Could not start payment. Please try again.');
      }
    } finally {
      setBuying(null);
    }
  };

  const handleConfirmAndPay = async () => {
    if (!pendingBundle) return;
    if (!hasRealEmail || editingEmail) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailInput.trim())) {
        setEmailError('Please enter a valid email address.');
        return;
      }
      setSavingEmail(true);
      setEmailError('');
      const result = await saveMyEmail(emailInput.trim());
      setSavingEmail(false);
      if (!result.ok) {
        setEmailError(result.message);
        return;
      }
    }
    await startPayment(pendingBundle);
  };

  return (
    <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
      <div className={styles.container}>
        <div className={styles.reportDetailLayout}>
          {/* Cover Display */}
          <div className={styles.bookDisplayColumn}>
            <ManuscriptBook report={report} />
          </div>

          {/* Details & Pricing */}
          <div
            className={styles.horoscopeDetailsCard}
            style={{
              // Reports with a themed backdrop get it behind a white wash, which keeps the text readable.
              background: reportCardBg(report)
                ? `linear-gradient(rgba(${reportCardBg(report)!.tint ?? '255,255,255'},${reportCardBg(report)!.wash}), rgba(${reportCardBg(report)!.tint ?? '255,255,255'},${reportCardBg(report)!.wash})), url(${reportCardBg(report)!.img}) center / cover no-repeat`
                : '#fff',
              borderColor: 'rgba(154,107,47,0.15)',
              // Darker text on a patterned backdrop so it stays easy to read.
              ...(reportCardBg(report) ? {
                '--color-text-dark': '#0f0907',
                '--color-text-dark-2': '#1a110c',
                '--color-gold-dark': '#5a360a',
                // A soft light halo keeps small text crisp where the photo is busy.
                textShadow: '0 0 8px rgba(255,255,255,0.85), 0 0 2px rgba(255,255,255,0.9)',
              } : {}),
              ...(reportCardBg(report)?.strongText ? {
                '--color-text-dark': '#000',
                '--color-text-dark-2': '#000',
                '--color-gold-dark': '#2b1800',
                fontWeight: reportCardBg(report)!.boldText ? 600 : 500,
              } : {}),
            } as React.CSSProperties}
          >
            <h1 className={styles.pageTitle} style={{ color: 'var(--color-text-dark)', fontSize: '2.5rem', marginBottom: '8px' }}>
              {report.title}
            </h1>
            <p className={styles.reviewText} style={{ color: 'var(--color-gold-dark)', fontWeight: reportCardBg(report)?.boldText ? 600 : 500, margin: '0 0 16px 0' }}>
              {report.subtitle}
            </p>
            <p className={styles.contentText} style={{ color: 'var(--color-text-dark-2)', marginBottom: '24px', opacity: reportCardBg(report)?.strongText ? 1 : undefined }}>
              {report.description} Responsibly computed based on classical Sanskrit texts, this comprehensive analysis examines all divisional charts (Shodashvarga), planetary Dashas, Sade Sati phases, and Gochara transits.
            </p>

            <h3 className={styles.contentSectionTitle} style={{ color: 'var(--color-text-dark)', borderColor: 'rgba(36,27,22,0.1)' }}>
              Select Configuration
            </h3>

            <div className={styles.reviewList}>
              {BUNDLES.map(b => (
                <div
                  key={b.key}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    border: '1px solid rgba(154,107,47,0.15)',
                    padding: '16px',
                    borderRadius: '4px',
                    marginBottom: '10px'
                  }}
                >
                  <div style={{ flex: 1, paddingRight: '12px' }}>
                    <span style={{ fontWeight: 600, color: 'var(--color-text-dark)' }}>{b.title}</span>
                    <p style={{ margin: '4px 0 0 0', fontSize: '12.5px', color: 'var(--color-text-dark-2)' }}>{b.desc}</p>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 600, color: 'var(--color-gold-dark)', marginBottom: '8px' }}>₹{b.price}</div>
                    <button className="btn btn-gold btn-sm" disabled={!!buying} onClick={() => handleSelectBundle(b)}>
                      {buying === b.key ? 'Redirecting…' : 'Select'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
            {buyError && <p style={{ color: '#d64545', fontSize: '13px', marginTop: '8px' }}>{buyError}</p>}

            {pendingBundle && (
              <div style={{ border: '1px solid rgba(154,107,47,0.25)', background: '#FBF8F2', borderRadius: '6px', padding: '16px', marginTop: '12px' }}>
                {hasRealEmail && !editingEmail ? (
                  <>
                    <p style={{ margin: '0 0 10px', fontSize: '13px', color: 'var(--color-text-dark)' }}>
                      Your <strong>{pendingBundle.title}</strong> will be sent to <strong>{emailInput}</strong>. Kindly check it once before proceeding.
                    </p>
                    <button type="button" onClick={() => setEditingEmail(true)} style={{ background: 'none', border: 'none', padding: 0, marginBottom: '10px', fontSize: '12px', color: 'var(--color-gold-dark)', textDecoration: 'underline', cursor: 'pointer', display: 'block' }}>
                      Use a different email
                    </button>
                  </>
                ) : (
                  <>
                    <p style={{ margin: '0 0 10px', fontSize: '13px', color: 'var(--color-text-dark)' }}>
                      We don't have an email on file for your account yet — where should we send your <strong>{pendingBundle.title}</strong>?
                    </p>
                    <input
                      type="email"
                      value={emailInput}
                      onChange={e => setEmailInput(e.target.value)}
                      placeholder="you@example.com"
                      style={{ width: '100%', padding: '9px 10px', marginBottom: '8px', border: '1px solid rgba(154,107,47,0.3)', borderRadius: '4px', fontSize: '13px' }}
                    />
                  </>
                )}
                {emailError && <p style={{ color: '#d64545', fontSize: '12px', margin: '0 0 8px' }}>{emailError}</p>}
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn btn-gold btn-sm" disabled={savingEmail} onClick={handleConfirmAndPay}>
                    {savingEmail ? 'Saving…' : 'Confirm & Pay'}
                  </button>
                  <button type="button" className="btn btn-sm" onClick={() => setPendingBundle(null)} style={{ background: 'transparent', border: '1px solid rgba(154,107,47,0.3)', color: 'var(--color-text-dark)' }}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// 6. Product Detail Page
function ProductDetailPage({ id }: { id: any }) {
  const { addToCart, setPage, t } = useAppContext();
  const product = PRODUCTS.find(p => p.id === Number(id)) || PRODUCTS[0];
  useSeoOverride({
    title: product.name,
    description: `${product.name} — ${product.benefit}. ${product.association}.`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      category: product.category,
      description: product.benefit,
      offers: { '@type': 'Offer', priceCurrency: 'INR', price: product.price },
    },
  });

  const handleAdd = () => {
    window.location.href = 'https://tredevastore.com/';
  };

  return (
    <div className={`${styles.pageWrapper} ${styles.maroonPage}`}>
      <div className={styles.container}>
        <div className={styles.reportDetailLayout}>
          {/* Visual Column */}
          <div className={styles.bookDisplayColumn}>
            <div className={styles.rashiWheelWrap} style={{ borderColor: 'var(--color-border-dark)', background: 'rgba(0,0,0,0.15)' }}>
              <span style={{ fontSize: '5rem' }}>{product.category === 'Gemstones' ? '💎' : '⊞'}</span>
            </div>
            <p className={styles.reviewText} style={{ color: 'var(--color-text-muted)', marginTop: '12px' }}>
              ✦ Animated 3D Depth &amp; Gemstone Rotation Viewer ✦
            </p>
          </div>

          {/* Product Details */}
          <div className={styles.horoscopeDetailsCard}>
            <span className={styles.tag} style={{ background: 'rgba(184,138,59,0.1)', color: 'var(--color-gold)', border: '1px solid rgba(184,138,59,0.2)' }}>
              {product.category}
            </span>
            <h1 className={styles.pageTitle} style={{ color: 'var(--color-text-light)', fontSize: '2.5rem', margin: '12px 0 6px 0' }}>
              {product.name}
            </h1>
            <p className={styles.reviewText} style={{ color: 'var(--color-gold)', fontWeight: 500, margin: '0 0 16px 0' }}>
              {product.association}
            </p>
            <p className={styles.contentText} style={{ color: 'var(--color-text-dark-2)', marginBottom: '24px' }}>
              Traditional association: {product.benefit}. Resourced responsibly, all remedies are purified, verified for dimensional coordinates, and energized through authentic Vedic pran-pratishtha pujas at specific chart-matching muhurtas.
            </p>

            <div style={{ borderTop: '1px solid var(--color-border-dark)', paddingTop: '20px', marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
                <span>Planet Alignment</span>
                <span style={{ color: 'var(--color-text-light)' }}>{product.planet}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', color: 'var(--color-text-muted)' }}>
                <span>Responsibly Sourced</span>
                <span style={{ color: 'var(--color-text-light)' }}>Certified Authentic</span>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 500, color: 'var(--color-gold)' }}>
                ₹{product.price}
              </div>
              <button className="btn btn-gold" onClick={handleAdd}>
                {t('btn_add_to_cart') || 'Buy Now'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 7. Shopping Cart Page
function CartPage() {
  const { cart, removeFromCart, clearCart, setPage } = useAppContext();

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  if (cart.length === 0) {
    return (
      <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
        <div className={styles.container} style={{ textAlign: 'center', padding: '100px 20px' }}>
          <h2>Your Cart is Empty</h2>
          <p style={{ margin: '12px 0 24px 0' }}>Explore Jyotish Upay or Reports to add planetary remedies.</p>
          <button className="btn btn-gold" onClick={() => setPage('store')}>Shop Upays</button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <span className="section-eyebrow">Shopping Cart</span>
          <h1 className={styles.pageTitle} style={{ color: 'var(--color-text-dark)' }}>Remedy Basket</h1>
          <div className={styles.divider}>✦ ❖ ✦</div>
        </div>

        <div className={styles.cartLayout}>
          <div className={styles.cartList}>
            {cart.map(item => (
              <div key={item.id} className={styles.cartItem}>
                <div className={styles.cartItemInfo}>
                  <h3 className={styles.cartItemName}>{item.name}</h3>
                  <span className={styles.cartItemCat}>{item.category}</span>
                </div>
                <div style={{ fontWeight: 600, color: 'var(--color-text-dark)', padding: '0 20px' }}>
                  ₹{item.price}
                </div>
                <button className={styles.qtyBtn} style={{ color: '#c93b2b', borderColor: 'rgba(201, 59, 43, 0.2)' }} onClick={() => removeFromCart(item.id)}>
                  ✕
                </button>
              </div>
            ))}
            <button className="btn btn-outline" style={{ width: 'fit-content', marginTop: '12px' }} onClick={clearCart}>
              Clear All Items
            </button>
          </div>

          {/* Pricing summary */}
          <div className={styles.cartSumCard}>
            <h3 className={styles.partnerTitle} style={{ border: 'none', margin: '0 0 16px 0' }}>Order Summary</h3>
            <div className={styles.summaryRow}>
              <span>Subtotal</span>
              <span>₹{total}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Energizing Pujas</span>
              <span style={{ color: '#50C878' }}>Free</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Shipping</span>
              <span style={{ color: '#50C878' }}>Free</span>
            </div>
            <div className={styles.totalRow}>
              <span>Total Fees</span>
              <span>₹{total}</span>
            </div>

            <button className="btn btn-gold" style={{ width: '100%', marginTop: '20px' }} onClick={() => setPage('checkout')}>
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// 8. Checkout Page
function CheckoutPage() {
  const { cart, currentUser, confirmPaymentResult } = useAppContext();
  const [formData, setFormData] = useState({ name: currentUser?.name || '', email: currentUser?.email || '', address: '', city: '', zip: '' });
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const total = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  // Opens Razorpay's Checkout.js as an in-page popup — the cart is only
  // cleared, and the result shown, once that popup's success handler fires
  // and the backend verifies it (see confirmPaymentResult, PaymentResultModal).
  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart.length || placing) return;
    setPlacing(true);
    setError('');
    try {
      const result = await paymentService.pay({
        purpose: 'STORE_ORDER',
        items: cart.map(item => ({ productId: item.id, name: item.name, price: item.price, quantity: item.quantity })),
        shipping: { name: formData.name, address: formData.address, city: formData.city, zip: formData.zip },
      });
      confirmPaymentResult(result);
    } catch (err) {
      if (err instanceof PaymentApiError && err.code === USER_CANCELLED) {
        setError('Payment cancelled.');
      } else {
        setError(err instanceof PaymentApiError ? err.message : 'Could not start payment. Please try again.');
      }
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <span className="section-eyebrow">Payment Integration</span>
          <h1 className={styles.pageTitle} style={{ color: 'var(--color-text-dark)' }}>Secure Checkout</h1>
          <div className={styles.divider}>✦ ❖ ✦</div>
        </div>

        <form onSubmit={handlePlaceOrder} className={styles.cartLayout}>
          {/* Billing Form */}
          <div className={styles.partnerFormCard}>
            <h3 className={styles.partnerTitle}>✦ Billing &amp; Address</h3>
            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="input-field input-cosmos"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label className="form-label">Email</label>
              <input
                type="email"
                className="input-field input-cosmos"
                value={formData.email}
                onChange={e => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div className="form-group" style={{ marginBottom: '12px' }}>
              <label className="form-label">Address</label>
              <input
                type="text"
                className="input-field input-cosmos"
                value={formData.address}
                onChange={e => setFormData({ ...formData, address: e.target.value })}
              />
            </div>
            <div className="form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div className="form-group">
                <label className="form-label">City</label>
                <input
                  type="text"
                  className="input-field input-cosmos"
                  value={formData.city}
                  onChange={e => setFormData({ ...formData, city: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Postal Zip</label>
                <input
                  type="text"
                  className="input-field input-cosmos"
                  value={formData.zip}
                  onChange={e => setFormData({ ...formData, zip: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Payment summary */}
          <div className={styles.cartSumCard}>
            <h3 className={styles.partnerTitle} style={{ border: 'none', margin: '0 0 16px 0' }}>Payment Mode</h3>
            <div style={{ border: '1px solid var(--color-gold)', padding: '12px', background: 'rgba(184,138,59,0.02)', borderRadius: '4px', marginBottom: '16px' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-gold-dark)' }}>🔒 Secured Payment Gateway</span>
              <p style={{ margin: '4px 0 0 0', fontSize: '10px', color: 'var(--color-text-dark-2)' }}>Pujas are scheduled dynamically under auspicious nakshatras.</p>
            </div>
            <div className={styles.totalRow} style={{ borderTop: 'none', marginTop: 0, paddingTop: 0, marginBottom: '20px' }}>
              <span>Total Fees</span>
              <span>₹{total}</span>
            </div>
            {error && <p style={{ color: '#c0392b', fontSize: '12px', marginBottom: '12px' }}>{error}</p>}
            <button type="submit" className="btn btn-gold" style={{ width: '100%' }} disabled={placing || !cart.length}>
              {placing ? 'Redirecting…' : 'Place Sacred Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// 9. Course Detail Page
function CourseDetailPage({ id }: { id: any }) {
  const { setPage } = useAppContext();
  const course = COURSES.find(c => c.id === Number(id)) || COURSES[0];
  useSeoOverride({
    title: course.title,
    description: `${course.subtitle}. ${course.lessons} lessons over ${course.weeks} weeks, ${course.level}${course.certificate ? ', with certificate' : ''}.`,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Course',
      name: course.title,
      description: course.subtitle,
      provider: { '@type': 'Organization', name: 'TredevaAstro' },
      offers: { '@type': 'Offer', priceCurrency: 'INR', price: course.price },
    },
  });

  const handleEnroll = () => {
    alert(`Enrolled successfully in ${course.title}. Start learning path now.`);
    setPage('course-learning');
  };

  return (
    <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
      <div className={styles.container}>
        <div className={styles.reportDetailLayout}>
          {/* Cover */}
          <div className={styles.bookDisplayColumn}>
            <div className={styles.manuscriptViewer} style={{ background: '#e9e1d5', borderColor: '#9a6b2f' }}>
              <div className={styles.manuscriptBorder} style={{ borderColor: 'rgba(36,27,22,0.15)' }} />
              <span style={{ fontSize: '3rem', textAlign: 'center', display: 'block', marginTop: '16px' }}>{course.icon}</span>
              <h2 className={styles.manuscriptTitle} style={{ color: 'var(--color-text-dark)', fontSize: '1.5rem' }}>{course.title}</h2>
              <img src="/logo.png" alt="" className={styles.manuscriptLogoImg} />
              <div className={styles.manuscriptBottom}>
                <div className={styles.manuscriptSeal} style={{ color: 'var(--color-text-dark)' }}>VED GURUKUL</div>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className={styles.horoscopeDetailsCard} style={{ background: '#fff', borderColor: 'rgba(154,107,47,0.15)' }}>
            <span className={styles.tag} style={{ background: 'rgba(184,138,59,0.1)', color: 'var(--color-gold-dark)', border: '1px solid rgba(184,138,59,0.2)' }}>
              {course.category}
            </span>
            <h1 className={styles.pageTitle} style={{ color: 'var(--color-text-dark)', fontSize: '2.5rem', margin: '12px 0 6px 0' }}>
              {course.title}
            </h1>
            <p className={styles.reviewText} style={{ color: 'var(--color-text-dark-2)', margin: '0 0 16px 0' }}>
              {course.subtitle}
            </p>

            <h3 className={styles.contentSectionTitle} style={{ color: 'var(--color-text-dark)', borderColor: 'rgba(36,27,22,0.1)' }}>
              Gurukul Curriculum
            </h3>
            <div className={styles.reviewList} style={{ marginBottom: '24px' }}>
              {course.topics.map((t, idx) => (
                <div key={t} style={{ display: 'flex', gap: '12px', fontSize: '13px', color: 'var(--color-text-dark-2)', borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '8px' }}>
                  <span style={{ color: 'var(--color-gold-dark)', fontWeight: 600 }}>Module 0{idx + 1}</span>
                  <span>{t}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '1.8rem', fontWeight: 500, color: 'var(--color-gold-dark)' }}>₹{course.price}</div>
                {course.originalPrice && <div style={{ fontSize: '11px', textDecoration: 'line-through', color: 'var(--color-text-dark-2)' }}>₹{course.originalPrice}</div>}
              </div>
              <button className="btn btn-gold" onClick={handleEnroll}>
                Enroll Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 10. Course Learning Classroom
function CourseLearningPage({ id }: { id: any }) {
  const [activeLesson, setActiveLesson] = useState(0);
  const course = COURSES.find(c => c.id === Number(id)) || COURSES[0];

  const LESSONS = [
    { title: 'Introduction to Chart Houses (Bhavas)', duration: '12 min' },
    { title: 'Understanding Planetary Aspects (Drishti)', duration: '18 min' },
    { title: 'Vimshottari Dasha Calculation Fundamentals', duration: '22 min' },
    { title: 'Identifying Auspicious Muhurtas', duration: '15 min' },
  ];

  return (
    <div className={`${styles.pageWrapper} ${styles.darkPage}`}>
      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <span className="section-eyebrow">{course.title}</span>
          <h1 className={styles.pageTitle}>Gurukul Virtual Classroom</h1>
          <div className={styles.divider}>✦ ❖ ✦</div>
        </div>

        <div className={styles.learningLayout}>
          {/* Video Player */}
          <div>
            <div className={styles.videoSection}>
              <div className={styles.videoPlaceholder}>
                <span className={styles.videoPlayIcon}>▶</span>
                <h3>{LESSONS[activeLesson].title}</h3>
                <p className={styles.reviewCount}>Video lecture loading ... ({LESSONS[activeLesson].duration})</p>
              </div>
            </div>
            <div style={{ marginTop: '20px' }}>
              <h2 className={styles.sidebarName}>{LESSONS[activeLesson].title}</h2>
              <p className={styles.reviewText} style={{ marginTop: '8px' }}>Lineage lessons computed dynamically. Study the Divisional coordinates to understand lords aspects.</p>
            </div>
          </div>

          {/* Syllabus Sidebar */}
          <div className={styles.learningSidebar}>
            <h3 className={styles.sidebarName} style={{ borderBottom: '1px solid rgba(184,138,59,0.15)', paddingBottom: '8px' }}>Syllabus Steps</h3>
            <div className={styles.syllabusList}>
              {LESSONS.map((l, idx) => (
                <div
                  key={l.title}
                  className={`${styles.lessonItem} ${activeLesson === idx ? styles.lessonActive : ''}`}
                  onClick={() => setActiveLesson(idx)}
                >
                  <div>
                    <span style={{ display: 'block', fontSize: '9px', opacity: 0.6 }}>Lecture 0{idx + 1}</span>
                    <span>{l.title}</span>
                  </div>
                  <span style={{ fontSize: '10px' }}>{l.duration}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// 11. Profile Page
function ProfilePage() {
  const { setPage, currentUser, saveBirthDetails } = useAppContext();
  const [saveMsg, setSaveMsg] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSaved, setPasswordSaved] = useState(false);

  const handlePasswordSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    setPasswordSaved(false);
    if (newPassword.length < 8) { setPasswordError('New password must be at least 8 characters.'); return; }
    const accessToken = localStorage.getItem('auth_access_token');
    if (!accessToken) { setPasswordError('Please log in again.'); return; }
    setPasswordSaving(true);
    try {
      await authService.changePassword(accessToken, currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setPasswordSaved(true);
    } catch (err) {
      setPasswordError(err instanceof ApiRequestError ? err.message : 'Could not change your password. Please check your current password and try again.');
    } finally {
      setPasswordSaving(false);
    }
  };
  // The real logged-in account's name — this used to read from
  // `birthProfile`, a browser-local, account-independent "whichever Kundli
  // was last generated on this browser" value (plain localStorage, not tied
  // to any user), which is why it stayed stuck on a previous account's name
  // after signing in as someone else. Same fix as ProfileDashboardPage.
  const displayName = currentUser?.name || 'Yajamana';

  const handleSave = async (details: BirthDetailsSubmitValue) => {
    setSaveMsg('');
    const ok = await saveBirthDetails({
      birthDate: details.date,
      birthTime: details.time,
      birthPlace: details.placeName,
      birthLatitude: details.latitude,
      birthLongitude: details.longitude,
      birthTimezoneOffsetMinutes: details.timezoneOffsetMinutes,
    });
    setSaveMsg(ok ? 'Birth details updated successfully.' : 'Could not save your birth details. Please try again.');
  };

  return (
    <>
      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <span className="section-eyebrow">Yajamana Profile</span>
          <h1 className={styles.pageTitle} style={{ color: 'var(--color-text-dark)' }}>My Account</h1>
          <div className={styles.divider}>✦ ❖ ✦</div>
        </div>

        <div className={styles.timelineGrid}>
          {/* Quick links Sidebar */}
          <div>
            <div className={styles.profileSidebar} style={{ background: '#fff', borderColor: 'rgba(154,107,47,0.15)', padding: '20px' }}>
              <div className={styles.profileAvatar} style={{ width: '80px', height: '80px', fontSize: '2rem' }}>
                {displayName.charAt(0)}
              </div>
              <h3 className={styles.sidebarName} style={{ color: 'var(--color-text-dark)', fontSize: '1.2rem', marginTop: '10px' }}>{displayName}</h3>
              <p className={styles.reviewCount} style={{ margin: '0 0 20px 0' }}>{currentUser?.email}</p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', textAlign: 'left' }}>
                <button className={styles.toolItemLink} onClick={() => setPage('my-reports')}>My Granth Reports</button>
                <button className={styles.toolItemLink} onClick={() => setPage('my-consultations')}>My Consultations</button>
                <button className={styles.toolItemLink} onClick={() => setPage('my-orders')}>My Remedy Orders</button>
              </div>
            </div>
          </div>

          {/* Profile Form — the account's own saved birth details (backend
              `users.birth_*` columns), not the shared local `birthProfile`
              mock other tools use for a quick one-off Kundli lookup. */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
            <div className={styles.partnerFormCard}>
              <h3 className={styles.partnerTitle}>✦ Edit Birth Coordinates</h3>
              <BirthDetailsForm
                onSubmit={handleSave}
                submitLabel="Save Birth Coordinates"
                idPrefix="account-birth"
                showNameField={false}
                initialValues={toSavedBirthDetails(currentUser)}
              />
              {saveMsg && <p className={styles.reviewCount} style={{ marginTop: '12px' }}>{saveMsg}</p>}
            </div>

            <div className={styles.partnerFormCard}>
              <h3 className={styles.partnerTitle}>✦ Change Password</h3>
              <form onSubmit={handlePasswordSave}>
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label className="form-label">Current Password</label>
                  <PasswordInput className="input-field input-cosmos" required value={currentPassword} onChange={e => setCurrentPassword(e.target.value)} />
                </div>
                <div className="form-group" style={{ marginBottom: '12px' }}>
                  <label className="form-label">New Password</label>
                  <PasswordInput className="input-field input-cosmos" required minLength={8} placeholder="Min 8 characters" value={newPassword} onChange={e => setNewPassword(e.target.value)} />
                </div>
                {passwordError && <p style={{ color: '#d64545', fontSize: '0.85rem', marginBottom: '12px' }}>{passwordError}</p>}
                {passwordSaved && <p className={styles.reviewCount} style={{ marginBottom: '12px' }}>Password changed successfully.</p>}
                <button type="submit" className="btn btn-gold btn-sm" disabled={passwordSaving}>
                  {passwordSaving ? 'Saving...' : 'Change Password'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

// 13. My Reports Page
const REPORT_BUNDLE_LABEL: Record<string, string> = {
  'report-only': 'Report Only',
  'report-qa': 'Report + Expert Q&A',
  'report-consult': 'Report + Consultation',
};

function MyReportsPage({ nested = false }: { nested?: boolean } = {}) {
  const { setPage, setSelectedId } = useAppContext();
  const [purchases, setPurchases] = useState<ReportPurchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    contentService.listMyReportPurchases()
      .then(setPurchases)
      .catch(err => setError(err instanceof ContentApiError ? err.message : 'Could not load your reports.'))
      .finally(() => setLoading(false));
  }, []);

  const Wrapper = nested ? React.Fragment : 'div';
  const wrapperProps = nested ? {} : { className: `${styles.pageWrapper} ${styles.ivoryPage}` };

  return (
    <Wrapper {...wrapperProps}>
      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <span className="section-eyebrow">Your purchased reports</span>
          <h1 className={styles.pageTitle} style={{ color: 'var(--color-text-dark)' }}>My Reports</h1>
          <div className={styles.divider}>✦ ❖ ✦</div>
        </div>

        {loading && <BrandLoader variant="inline" label="Loading…" />}
        {error && <p style={{ color: '#d64545', textAlign: 'center' }}>{error}</p>}
        {!loading && !error && purchases.length === 0 && (
          <p style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>You haven't purchased a report yet.</p>
        )}

        <div className={styles.cartList}>
          {purchases.map(p => (
            <div key={p.id} className={styles.cartItem}>
              <div className={styles.cartItemInfo}>
                <h3 className={styles.cartItemName}>{p.reportTitle}</h3>
                <span className={styles.cartItemCat}>
                  {REPORT_BUNDLE_LABEL[p.bundle] || p.bundle} · ₹{p.amount} · {new Date(p.purchasedAt).toLocaleDateString()}
                </span>
              </div>
              <button className="btn btn-gold btn-sm" onClick={() => { setSelectedId(p.reportId); setPage('report-detail'); }}>
                View Report
              </button>
            </div>
          ))}
        </div>
      </div>
    </Wrapper>
  );
}

// 14. My Consultations Page
const CONSULTATION_STATUS_LABEL: Record<MyConsultation['status'], string> = {
  ASSIGNED: 'Awaiting Astrologer', ACCEPTED: 'Accepted', ACTIVE: 'In Progress',
  COMPLETED: 'Completed', DECLINED: 'Declined', CANCELLED: 'Cancelled', EXPIRED: 'Expired',
};

function ReviewFormInline({ consultation, onDone }: { consultation: { id: string; astrologerId: number }; onDone: () => void }) {
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setSubmitting(true);
    setError('');
    try {
      await astrologerService.submitReview(consultation.astrologerId, consultation.id, rating, text.trim());
      onDone();
    } catch (err) {
      setError(err instanceof AstrologerApiError ? err.message : 'Could not submit your review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '12px 0', borderTop: '1px solid rgba(0,0,0,0.08)', marginTop: '12px' }}>
      <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
        {[1, 2, 3, 4, 5].map(n => (
          <span key={n} onClick={() => setRating(n)} style={{ cursor: 'pointer', fontSize: '1.3rem', color: n <= rating ? '#B58A3B' : 'rgba(0,0,0,0.15)' }}>★</span>
        ))}
      </div>
      <textarea
        className="input-field"
        style={{ width: '100%', minHeight: '70px', marginBottom: '8px' }}
        placeholder="How was your consultation? (optional)"
        value={text}
        onChange={e => setText(e.target.value)}
      />
      {error && <p style={{ color: '#d64545', fontSize: '13px', marginBottom: '8px' }}>{error}</p>}
      <button className="btn btn-gold btn-sm" disabled={submitting} onClick={handleSubmit}>
        {submitting ? 'Submitting...' : 'Submit Review'}
      </button>
    </div>
  );
}

function MyConsultationsPage({ nested = false }: { nested?: boolean } = {}) {
  const { setPage } = useAppContext();
  const [consultations, setConsultations] = useState<MyConsultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reviewingId, setReviewingId] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError('');
    consultationService.listMine()
      .then(setConsultations)
      .catch(err => setError(err instanceof ConsultationApiError ? err.message : 'Could not load your consultations.'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const Wrapper = nested ? React.Fragment : 'div';
  const wrapperProps = nested ? {} : { className: `${styles.pageWrapper} ${styles.ivoryPage}` };

  return (
    <Wrapper {...wrapperProps}>
      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <span className="section-eyebrow">Your bookings history</span>
          <h1 className={styles.pageTitle} style={{ color: 'var(--color-text-dark)' }}>My Consultations</h1>
          <div className={styles.divider}>✦ ❖ ✦</div>
        </div>

        {loading && <BrandLoader variant="inline" label="Loading…" />}
        {error && <p style={{ color: '#d64545', textAlign: 'center' }}>{error}</p>}
        {!loading && !error && consultations.length === 0 && (
          <p style={{ textAlign: 'center', color: 'var(--color-text-muted)' }}>You haven't booked a consultation yet.</p>
        )}

        <div className={styles.cartList}>
          {consultations.map(c => (
            <div key={c.id} className={styles.cartItem} style={{ flexDirection: 'column', alignItems: 'stretch' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <div className={styles.cartItemInfo}>
                  <h3 className={styles.cartItemName}>{c.astrologerName}</h3>
                  <span className={styles.cartItemCat}>{c.category} · {c.type} · {new Date(c.createdAt).toLocaleString()}</span>
                </div>
                <span className="badge" style={{ background: c.status === 'COMPLETED' ? 'rgba(80,200,120,0.1)' : 'rgba(0,0,0,0.05)', color: c.status === 'COMPLETED' ? '#50C878' : 'var(--color-text-dark-2)', border: '1px solid' }}>
                  {CONSULTATION_STATUS_LABEL[c.status]}
                </span>
              </div>
              {(c.status === 'ACCEPTED' || c.status === 'ACTIVE') && (
                <button className="btn btn-gold btn-sm" style={{ alignSelf: 'flex-start', marginTop: '10px' }} onClick={() => setPage('consultation-waiting')}>
                  Open Chat
                </button>
              )}
              {c.status === 'COMPLETED' && !c.reviewed && reviewingId !== c.id && (
                <button className="btn btn-outline-gold btn-sm" style={{ alignSelf: 'flex-start', marginTop: '10px' }} onClick={() => setReviewingId(c.id)}>
                  Leave a Review
                </button>
              )}
              {c.status === 'COMPLETED' && c.reviewed && (
                <span style={{ fontSize: '12px', color: 'var(--color-text-muted)', marginTop: '8px' }}>✦ You reviewed this consultation</span>
              )}
              {reviewingId === c.id && (
                <ReviewFormInline consultation={c} onDone={() => { setReviewingId(null); load(); }} />
              )}
            </div>
          ))}
        </div>
      </div>
    </Wrapper>
  );
}

// 15. My Orders Page
function MyOrdersPage({ nested = false }: { nested?: boolean } = {}) {
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    orderService.listMine()
      .then(rows => { if (!cancelled) setOrders(rows); })
      .catch(err => { if (!cancelled) setError(err instanceof OrderApiError ? err.message : 'Could not load your orders.'); });
    return () => { cancelled = true; };
  }, []);

  const STATUS_LABEL: Record<Order['deliveryStatus'], string> = { PROCESSING: 'Processing', SHIPPED: 'Shipped', DELIVERED: 'Delivered' };

  const Wrapper = nested ? React.Fragment : 'div';
  const wrapperProps = nested ? {} : { className: `${styles.pageWrapper} ${styles.ivoryPage}` };

  return (
    <Wrapper {...wrapperProps}>
      <div className={styles.container}>
        <div className={styles.pageHeader}>
          <span className="section-eyebrow">Your remedial orders</span>
          <h1 className={styles.pageTitle} style={{ color: 'var(--color-text-dark)' }}>My Orders</h1>
          <div className={styles.divider}>✦ ❖ ✦</div>
        </div>

        {error && <p style={{ color: '#c0392b', textAlign: 'center' }}>{error}</p>}
        {!error && orders && orders.length === 0 && <p style={{ textAlign: 'center', color: 'var(--color-text-dark-2)' }}>No orders yet.</p>}

        <div className={styles.cartList}>
          {orders?.map(o => (
            <div key={o.id} className={styles.cartItem}>
              <div className={styles.cartItemInfo}>
                <h3 className={styles.cartItemName}>Order #{o.id}</h3>
                <span className={styles.cartItemCat}>
                  {o.items.map(i => `${i.name}${i.quantity > 1 ? ` ×${i.quantity}` : ''}`).join(', ')} · Ordered: {new Date(o.createdAt).toLocaleDateString('en-US', { day: '2-digit', month: 'long', year: 'numeric' })}
                </span>
              </div>
              <div style={{ paddingRight: '20px', fontWeight: 600 }}>₹{o.amount}</div>
              <span className="badge" style={{ background: o.deliveryStatus === 'DELIVERED' ? 'rgba(80,200,120,0.1)' : 'rgba(184,138,59,0.08)', color: o.deliveryStatus === 'DELIVERED' ? '#50C878' : 'var(--color-gold-dark)', border: '1px solid' }}>
                {STATUS_LABEL[o.deliveryStatus]}
              </span>
            </div>
          ))}
        </div>
      </div>
    </Wrapper>
  );
}

// 16. Blog Detail Page
function BlogDetailPage({ id }: { id: any }) {
  const [post, setPost] = useState<BlogPost | null>(null);

  useEffect(() => {
    contentService.getBlogPost(Number(id)).then(setPost).catch(() => setPost(null));
  }, [id]);

  useSeoOverride(post ? {
    title: post.title,
    description: post.excerpt,
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: post.title,
      description: post.excerpt,
      datePublished: post.date,
      articleSection: post.category,
      author: { '@type': 'Organization', name: 'TredevaAstro' },
      publisher: { '@type': 'Organization', name: 'TredevaAstro' },
    },
  } : null);

  if (!post) {
    return (
      <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
        <div className={styles.container}><BrandLoader variant="page" label="Opening the article…" /></div>
      </div>
    );
  }

  return (
    <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
      <div className={styles.container}>
        <div className={styles.pageHeader} style={{ textAlign: 'left', maxWidth: '800px', margin: '0 auto var(--space-8)' }}>
          <span className="section-eyebrow">{post.tag}</span>
          <h1 className={styles.pageTitle} style={{ color: 'var(--color-text-dark)', fontSize: '2.75rem', lineHeight: 1.2 }}>{post.title}</h1>
          <div className={styles.blogFooter} style={{ marginTop: '12px' }}>
            <span>By Astrologist Writers · {post.date}</span>
            <span>{post.readTime}</span>
          </div>
        </div>

        <div style={{ maxWidth: '800px', margin: '0 auto', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', lineHeight: 1.75, color: 'var(--color-text-dark)' }}>
          <div className={styles.blogCover} style={{ marginBottom: '32px' }}>
            ❂
          </div>
          <p><strong>{post.excerpt}</strong></p>
          {post.content.split('\n\n').map((para, i) => (
            <p key={i} style={{ marginTop: '16px' }}>{para}</p>
          ))}
        </div>
      </div>
    </div>
  );
}

// 17. About Page
function AboutPage() {
  const { t } = useAppContext();
  return (
    <div className={`${styles.pageWrapper} ${styles.ivoryPage}`}>
      <div className={styles.container} style={{ maxWidth: '800px' }}>
        <div className={styles.pageHeader}>
          <span className="section-eyebrow">{t('about_eyebrow')}</span>
          <h1 className={styles.pageTitle} style={{ color: 'var(--color-text-dark)' }}>{t('about_title')}</h1>
          <div className={styles.divider}>✦ ❖ ✦</div>
        </div>

        <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', lineHeight: 1.75, color: 'var(--color-text-dark)' }}>
          <p>{t('about_para1')}</p>
          <p style={{ marginTop: '16px' }}>{t('about_para2')}</p>
          <p style={{ marginTop: '16px' }}>{t('about_para3')}</p>
        </div>
      </div>
    </div>
  );
}


// ─────────────────────────────────────────────────────────────────────────────
// Dashboard Entry — single logical /dashboard route, resolved by backend-authenticated role
// ─────────────────────────────────────────────────────────────────────────────
function DashboardEntry() {
  const { currentUser } = useAppContext();
  if (currentUser?.role === 'ADMIN' || currentUser?.role === 'STAFF') return <AdminDashboardPage />;
  if (currentUser?.role === 'ASTROLOGIST') return <AstrologistDashboard />;
  return <ProfileDashboardPage />;
}

// ─────────────────────────────────────────────────────────────────────────────
// Admin Dashboard — a fully separate internal console, see src/admin/AdminConsole.tsx
// ─────────────────────────────────────────────────────────────────────────────
function AdminDashboardPage() {
  return <AdminConsole />;
}

function SavedAstrologersPanel({ onView }: { onView: (id: number) => void }) {
  const [favorites, setFavorites] = useState<UiAstrologer[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    astrologerService.listFavorites().then(setFavorites).finally(() => setLoading(false));
  };
  useEffect(load, []);

  // Optimistic: the row disappears immediately and is put back (in its old
  // position) if the server rejects the removal.
  const handleRemove = async (astrologerId: number) => {
    const snapshot = favorites;
    setFavorites(prev => prev.filter(a => a.id !== astrologerId));
    try {
      await astrologerService.removeFavorite(astrologerId);
    } catch {
      setFavorites(snapshot);
    }
  };

  if (loading) return <BrandLoader variant="inline" label="Loading your saved astrologers…" />;

  if (favorites.length === 0) {
    return (
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-16)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)' }}>
        <span style={{ fontSize: '3rem', opacity: 0.3 }}>♃</span>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)', fontWeight: 300, color: 'var(--text-primary)' }}>Saved Astrologers</h3>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)', maxWidth: '300px' }}>
          Tap "Save Astrologer" on any astrologer's profile to keep them here.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 'var(--space-4)' }}>
      {favorites.map(a => (
        <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-4) var(--space-5)' }}>
          {a.avatar ? <img src={a.avatar} alt={a.name} style={{ width: 48, height: 48, borderRadius: '50%', objectFit: 'cover' }} /> : <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'var(--surface-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{a.name.charAt(0)}</div>}
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'var(--font-serif)', color: 'var(--text-primary)' }}>{a.name}</div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>★ {a.rating} · {a.title}</div>
          </div>
          <button className="btn btn-gold btn-sm" onClick={() => onView(a.id)}>View</button>
          <button className="btn btn-outline-gold btn-sm" onClick={() => handleRemove(a.id)}>Remove</button>
        </div>
      ))}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Profile Dashboard Page
// ─────────────────────────────────────────────────────────────────────────────
function ProfileDashboardPage() {
  const {
    setPage, setSelectedId, isLoggedIn, setShowLoginModal, setPendingAction,
    currentUser,
  } = useAppContext();
  const [activeTab, setActiveTab] = React.useState('my-jyotish');
  // Same fix as ProfilePage — birthProfile is a local, account-independent
  // "last Kundli generated on this browser" value, not the logged-in
  // account's identity. The real account name always wins when logged in.
  const displayName = currentUser?.name || 'Yajamana';

  React.useEffect(() => {
    if (!isLoggedIn) {
      setPendingAction('profile');
      setShowLoginModal(true);
    }
  }, [isLoggedIn]);

  // "My Kundli" recomputes the real D1 chart from the account's own saved
  // birth details (currentUser.birth_*, precise lat/long/tz — unlike
  // `birthProfile`, which only has display-only sun/moon/ascendant strings)
  // instead of showing the old hardcoded KUNDLI_GRID mock.
  const [myKundli, setMyKundli] = React.useState<KundliFullResult | null>(null);
  const [myKundliLoading, setMyKundliLoading] = React.useState(false);
  const [myKundliError, setMyKundliError] = React.useState('');
  const hasBirthDetails = !!(currentUser?.birthDate && currentUser?.birthTime && currentUser?.birthLatitude != null && currentUser?.birthLongitude != null && currentUser?.birthTimezoneOffsetMinutes != null);
  // Sidebar summary reuses the same real, account-bound `myKundli` result as
  // the tab bodies below — never the hardcoded placeholder signs the mock
  // used to show for every account.
  const sidebarMoonSign = myKundli ? toChartPlanets(myKundli.kundli, myKundli.bhavChalit).find(p => p.id === 'moon')?.sign : undefined;
  const sidebarSummary = myKundli
    ? `${cap(myKundli.kundli.ascendant.rashi)} Lagna · ${cap(sidebarMoonSign ?? '—')} Chandra`
    : hasBirthDetails ? 'Loading your chart…' : 'Generate your Kundli to see your Lagna & Chandra';

  React.useEffect(() => {
    if ((activeTab !== 'my-kundli' && activeTab !== 'my-jyotish') || !hasBirthDetails || myKundli || myKundliLoading) return;
    setMyKundliLoading(true);
    setMyKundliError('');
    calculatorService.kundliFull({
      date: currentUser!.birthDate!,
      time: currentUser!.birthTime!,
      latitude: currentUser!.birthLatitude!,
      longitude: currentUser!.birthLongitude!,
      timezoneOffsetMinutes: currentUser!.birthTimezoneOffsetMinutes!,
    })
      .then(setMyKundli)
      .catch(err => setMyKundliError(err instanceof CalculatorApiError ? err.message : 'Could not load your Kundli chart.'))
      .finally(() => setMyKundliLoading(false));
  }, [activeTab, hasBirthDetails, currentUser, myKundli, myKundliLoading]);

  // Self-service "Become an Astrologer" was removed from here — assigning
  // the Astrologer role is now an admin/staff-only action (see UsersPage in
  // the admin console), not something a user requests for themselves.
  const SIDEBAR_ITEMS = [
    { key: 'my-jyotish', label: 'My Jyotish', icon: '✦' },
    { key: 'my-kundli', label: 'My Kundli', icon: '☉' },
    { key: 'my-reports', label: 'My Reports', icon: '☽' },
    { key: 'my-consultations', label: 'My Consultations', icon: '◎' },
    { key: 'my-orders', label: 'My Orders', icon: '◈' },
    { key: 'saved-astrologers', label: 'Saved Astrologers', icon: '♃' },
    { key: 'my-courses', label: 'My Courses', icon: '◉' },
    { key: 'settings', label: 'Account Settings', icon: '⚙' },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)', paddingTop: 'calc(var(--nav-height) + var(--space-8))' }}>
      <div className={styles.profileLayout} style={{ maxWidth: '1240px', margin: '0 auto', padding: '0 24px' }}>
        {/* Sidebar */}
        <aside className={styles.profileSidebar}>
          <div className={styles.profileCard}>
            <div className={styles.profileAvatar}>✦</div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', color: 'var(--text-primary)' }}>{displayName}</div>
            <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-1)' }}>{sidebarSummary}</div>
          </div>
          {SIDEBAR_ITEMS.map(item => (
            <button
              key={item.key}
              onClick={() => setActiveTab(item.key)}
              className={`${styles.profileBtn} ${activeTab === item.key ? styles.profileBtnActive : ''}`}
            >
              <span style={{ fontSize: '0.85rem', width: '16px', textAlign: 'center' }}>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </aside>

        {/* Main content */}
        <main className={styles.profileMain}>
          {activeTab === 'my-jyotish' && (
            <div>
              <div style={{ marginBottom: 'var(--space-8)' }}>
                <span className="section-eyebrow">Meri Kundli</span>
                <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', fontWeight: 300, color: 'var(--text-primary)', marginTop: 'var(--space-2)' }}>My Jyotish</h1>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>Vedic birth chart for {displayName}{hasBirthDetails ? ` · Born ${currentUser?.birthDate}` : ''}</p>
              </div>

              {!hasBirthDetails ? (
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-16)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)' }}>
                  <span style={{ fontSize: '3rem', opacity: 0.3 }}>✦</span>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)', fontWeight: 300, color: 'var(--text-primary)' }}>Your Kundli has not been created yet.</h3>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)', maxWidth: '300px' }}>Generate your birth chart to unlock your Vedic blueprint.</p>
                  <button className="btn btn-gold" onClick={() => { setPage('free-kundli'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Generate My Kundli</button>
                </div>
              ) : myKundliError ? (
                <p style={{ textAlign: 'center', color: '#c0392b' }}>{myKundliError}</p>
              ) : !myKundli ? (
                <BrandLoader variant="inline" label="Loading your Kundli chart…" />
              ) : (() => {
                const chartPlanets = toChartPlanets(myKundli.kundli, myKundli.bhavChalit);
                const grahaRows = chartPlanets.filter(p => p.id !== 'asc');
                const moonSign = chartPlanets.find(p => p.id === 'moon')?.sign || '—';
                const activeIdx = myKundli.mahadashaTimeline.findIndex(m => m.active);
                const activeMahadasha = activeIdx >= 0 ? myKundli.mahadashaTimeline[activeIdx] : undefined;
                const nextMahadasha = activeIdx >= 0 ? myKundli.mahadashaTimeline[activeIdx + 1] : undefined;
                const now = Date.now();
                const activeAntardasha = activeMahadasha?.antardashas.find(a => {
                  const s = Date.parse(a.startsAt), e = Date.parse(a.endsAt);
                  return !Number.isNaN(s) && !Number.isNaN(e) && now >= s && now <= e;
                }) ?? activeMahadasha?.antardashas[0];
                const dashaCards = [
                  activeMahadasha && { label: 'Current Mahadasha', value: `${cap(activeMahadasha.lord)}`, period: `${activeMahadasha.startsAt} – ${activeMahadasha.endsAt}`, active: true },
                  activeAntardasha && { label: 'Current Antardasha', value: `${cap(activeAntardasha.lord)}`, period: `${activeAntardasha.startsAt} – ${activeAntardasha.endsAt}`, active: true },
                  nextMahadasha && { label: 'Next Mahadasha', value: `${cap(nextMahadasha.lord)}`, period: `${nextMahadasha.startsAt} – ${nextMahadasha.endsAt}`, active: false },
                ].filter((d): d is { label: string; value: string; period: string; active: boolean } => !!d);

                return (
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
                      {[
                        { label: 'Janma Rashi', value: moonSign, icon: '☽' },
                        { label: 'Lagna (Ascendant)', value: myKundli.kundli.ascendant.rashi, icon: '↑' },
                        { label: 'Nakshatra', value: `${myKundli.kundli.moonNakshatra.name} (${ordinal(myKundli.kundli.moonNakshatra.pada)} Pada)`, icon: '✦' },
                      ].map(item => (
                        <div key={item.label} style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-5)' }}>
                          <span style={{ fontSize: '1.5rem', color: 'var(--gold-primary)', display: 'block', marginBottom: 'var(--space-2)' }}>{item.icon}</span>
                          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', fontWeight: 500, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{item.label}</div>
                          <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-base)', color: 'var(--text-primary)', marginTop: 'var(--space-1)' }}>{item.value}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xl)', overflow: 'hidden', marginBottom: 'var(--space-8)' }}>
                      <div style={{ padding: 'var(--space-5) var(--space-6)', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-xl)', fontWeight: 400, color: 'var(--text-primary)' }}>Graha Placements</h3>
                        <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Lahiri Ayanamsa</span>
                      </div>
                      {grahaRows.map((p, i) => (
                        <div key={p.id} style={{ display: 'grid', gridTemplateColumns: '28px minmax(0, 1.4fr) minmax(0, 1.6fr) auto', gap: 'var(--space-3)', padding: 'var(--space-4) var(--space-6)', borderBottom: i < grahaRows.length - 1 ? '1px solid var(--border-subtle)' : 'none', alignItems: 'center' }}>
                          <span style={{ fontSize: '1.1rem', color: 'var(--gold-primary)', textAlign: 'center' }}>{p.symbol}</span>
                          <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>{p.name}{p.retrograde ? ' ℞' : ''}</span>
                          <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{p.sign} · {ordinal(p.house)} Bhava</span>
                          <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textAlign: 'right' }}>{p.degree}</span>
                        </div>
                      ))}
                    </div>
                    {dashaCards.length > 0 && (
                      <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-6)' }}>
                        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-xl)', fontWeight: 400, color: 'var(--text-primary)', marginBottom: 'var(--space-5)' }}>Vimshottari Dasha</h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
                          {dashaCards.map(d => (
                            <div key={d.label} style={{ padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', border: `1px solid ${d.active ? 'rgba(181,138,59,0.3)' : 'var(--border-subtle)'}`, background: d.active ? 'rgba(181,138,59,0.05)' : 'transparent' }}>
                              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', color: d.active ? 'var(--gold-primary)' : 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 500 }}>{d.label}</div>
                              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', color: 'var(--text-primary)', marginTop: 'var(--space-1)' }}>{d.value}</div>
                              <div style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '2px' }}>{d.period}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                );
              })()}
            </div>
          )}

          {activeTab === 'my-kundli' && (
            <div>
              <div style={{ marginBottom: 'var(--space-8)' }}>
                <span className="section-eyebrow">Your Birth Blueprint</span>
                <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', fontWeight: 300, color: 'var(--text-primary)', marginTop: 'var(--space-2)' }}>My Kundli Chart</h1>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
                  Janam Kundli for {displayName}{hasBirthDetails ? ` · Born ${currentUser?.birthDate}` : ''}
                </p>
              </div>

              {!hasBirthDetails ? (
                <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-16)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)' }}>
                  <span style={{ fontSize: '3rem', opacity: 0.3 }}>☉</span>
                  <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)', fontWeight: 300, color: 'var(--text-primary)' }}>Your Kundli has not been created yet.</h3>
                  <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)', maxWidth: '300px' }}>Generate your birth chart to unlock your Vedic blueprint.</p>
                  <button className="btn btn-gold" onClick={() => { setPage('free-kundli'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Generate My Kundli</button>
                </div>
              ) : myKundliError ? (
                <p style={{ textAlign: 'center', color: '#c0392b' }}>{myKundliError}</p>
              ) : !myKundli ? (
                <BrandLoader variant="inline" label="Loading your Kundli chart…" />
              ) : (
                <div className={styles.chartPageGrid} style={{ gridTemplateColumns: '1fr' }}>
                  <div className={styles.ancientCard} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <div className={styles.chartVisualSection} style={{ width: '100%', maxWidth: '420px' }}>
                      <NorthIndianChart
                        planets={toChartPlanets(myKundli.kundli, myKundli.bhavChalit)}
                        ascendantRashi={myKundli.kundli.ascendant.rashi}
                        onPlanetHover={() => {}}
                        onPlanetLeave={() => {}}
                        onHouseHover={() => {}}
                        onHouseLeave={() => {}}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'my-reports' && <MyReportsPage nested />}
          {activeTab === 'my-consultations' && <MyConsultationsPage nested />}
          {activeTab === 'my-orders' && <MyOrdersPage nested />}
          {activeTab === 'settings' && <ProfilePage />}

          {activeTab === 'saved-astrologers' && (
            <SavedAstrologersPanel onView={id => { setSelectedId(id); setPage('astrologer-profile'); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
          )}

          {['my-courses'].includes(activeTab) && (
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-xl)', padding: 'var(--space-16)', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)' }}>
              <span style={{ fontSize: '3rem', opacity: 0.3 }}>{SIDEBAR_ITEMS.find(s => s.key === activeTab)?.icon}</span>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-2xl)', fontWeight: 300, color: 'var(--text-primary)' }}>{SIDEBAR_ITEMS.find(s => s.key === activeTab)?.label}</h3>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-muted)', maxWidth: '300px' }}>This section is coming soon.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
