import React, { Suspense, lazy, useEffect } from 'react';
import './styles/globals.css';
import { AppProvider, useAppContext, isWorkspaceRole, WORKSPACE_PAGES } from './context/AppContext';

// Layout
import Navigation from './components/Navigation/Navigation';
import Footer from './components/Footer/Footer';
import PageRenderer from './pages/PageRenderer';
import CosmicClouds from './components/CosmicClouds/CosmicClouds';
import LoginModal from './components/LoginModal/LoginModal';
import PaymentResultModal from './components/PaymentResultModal/PaymentResultModal';
import { RealtimeProvider } from './realtime/RealtimeContext';
import ToastStack from './realtime/ToastStack';
import BroadcastBanner from './components/BroadcastBanner/BroadcastBanner';
import ActiveSessionBanner from './components/ActiveSessionBanner/ActiveSessionBanner';
import KundliChatWidget from './sections/KundliSection/KundliChatWidget';
import { trackingService } from './services/trackingService';
import { useSeo } from './seo/useSeo';
import BrandLoader from './components/BrandLoader/BrandLoader';
const SeoExplainer = lazy(() => import('./components/SeoExplainer/SeoExplainer'));

// The Kundli page's own chat widget already knows the freshly-generated
// chart's exact birth details; it renders itself there. Elsewhere on the
// site the same widget is reused for the user's saved profile chart, so
// these two never both mount at once and collide (see KundliChatWidget's
// own launcher-FAB history note).
const KUNDLI_PAGES = new Set(['free-kundli', 'kundli-result']);

function AppContent() {
  const { theme, language, page, selectedId, currentUser, authLoading } = useAppContext();

  const hasBirthDetails = !!(
    currentUser?.birthDate &&
    currentUser?.birthTime &&
    currentUser?.birthLatitude != null &&
    currentUser?.birthLongitude != null &&
    currentUser?.birthTimezoneOffsetMinutes != null
  );
  const showSiteChat = hasBirthDetails && !KUNDLI_PAGES.has(page);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Feeds the admin/staff Users drawer's "recent activity" trail — only
  // attributed when logged in (see trackingService.ts), so this is a no-op
  // ping for anonymous visitors.
  useEffect(() => {
    trackingService.pageView(page);
  }, [page]);

  // Reflects the selected language again — t() (AppContext.tsx) now really
  // translates the ~680 strings its dictionary covers. Any hardcoded text
  // past that has no key at all and stays English regardless, so this is an
  // approximation for a mixed-language page, not a strict guarantee — same
  // trade-off any partially-translated site has.
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // The Admin Console and Astrologer Workspace are separate internal tools
  // with their own layout — they never show the public site's navbar/footer
  // chrome (the astrologer workspace renders its own header internally).
  // AppContext's invariant effect keeps `page` inside WORKSPACE_PAGES for
  // these roles at all times (login, session restore, and browser back/
  // forward all funnel through it), so this check alone is always accurate.
  const isWorkspaceConsole = isWorkspaceRole(currentUser?.role) && WORKSPACE_PAGES.includes(page);

  // Per-page <title>, description, canonical, robots, OG/Twitter and JSON-LD;
  // the admin/staff/astrologer panels are always noindex.
  useSeo(page, selectedId, isWorkspaceConsole);

  // A returning, signed-in visitor's session is restored in the background.
  // Until it resolves we can't know whether to show the public site or a
  // workspace console, so show the branded loader instead of flashing the
  // wrong one. Visitors with no saved session (and crawlers) skip this.
  if (authLoading && localStorage.getItem('auth_refresh_token')) {
    return <BrandLoader variant="screen" label="Restoring your session…" />;
  }

  if (isWorkspaceConsole) {
    return (
      <div className="app">
        <BroadcastBanner />
        <PageRenderer />
        <LoginModal />
        <PaymentResultModal />
        <ToastStack />
        <ActiveSessionBanner />
      </div>
    );
  }

  return (
    <div className="app">
      <CosmicClouds />
      <Navigation />

      <main>
        <PageRenderer />
        <Suspense fallback={null}><SeoExplainer page={page} selectedId={selectedId} /></Suspense>
      </main>

      <Footer />
      <LoginModal />
      <PaymentResultModal />
      <ToastStack />
      <ActiveSessionBanner />
      {showSiteChat && currentUser && (
        <KundliChatWidget
          autoOpen={false}
          chartKey={`${currentUser.birthDate}T${currentUser.birthTime}@${currentUser.birthLatitude!.toFixed(4)},${currentUser.birthLongitude!.toFixed(4)}`}
          displayName={currentUser.name}
          birth={{
            date: currentUser.birthDate!,
            time: currentUser.birthTime!,
            timezoneOffsetMinutes: currentUser.birthTimezoneOffsetMinutes!,
            latitude: currentUser.birthLatitude!,
            longitude: currentUser.birthLongitude!,
            name: currentUser.name,
            placeLabel: currentUser.birthPlace || undefined,
          }}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <RealtimeProvider>
        <AppContent />
      </RealtimeProvider>
    </AppProvider>
  );
}

export default App;
