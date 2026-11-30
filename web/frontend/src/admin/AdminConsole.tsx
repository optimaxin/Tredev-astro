import { lazy, Suspense, useEffect, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { adminService } from '../services/adminService';
import type { AdminSectionKey } from '../services/adminService';
import AdminSidebar from './components/AdminSidebar';
import AdminHeader from './components/AdminHeader';
import type { AdminSection } from './adminTypes';
import styles from './AdminConsole.module.css';

import OverviewPage from './pages/OverviewPage';

const ApplicationsPage = lazy(() => import('./pages/ApplicationsPage'));
const AstrologersPage = lazy(() => import('./pages/AstrologersPage'));
const UsersPage = lazy(() => import('./pages/UsersPage'));
const StaffPage = lazy(() => import('./pages/StaffPage'));
const FeaturedAstrologerPage = lazy(() => import('./pages/FeaturedAstrologerPage'));
const RaghavPage = lazy(() => import('./pages/RaghavPage'));
const ConsultationsPage = lazy(() => import('./pages/ConsultationsPage'));
const ReportsPage = lazy(() => import('./pages/ReportsPage'));
const OrdersPage = lazy(() => import('./pages/OrdersPage'));
const PricingRegionsPage = lazy(() => import('./pages/PricingRegionsPage'));
const BlogPostsPage = lazy(() => import('./pages/BlogPostsPage'));
const DailyShlokPage = lazy(() => import('./pages/DailyShlokPage'));
const NotificationsPage = lazy(() => import('./pages/NotificationsPage'));
const AuditLogsPage = lazy(() => import('./pages/AuditLogsPage'));
const TokenMeterPage = lazy(() => import('./pages/TokenMeterPage'));
const EvaluationPage = lazy(() => import('./pages/EvaluationPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));
const CallRecordingsPage = lazy(() => import('./pages/CallRecordingsPage'));
const BannersPage = lazy(() => import('./pages/BannersPage'));
const PoojaPage = lazy(() => import('./pages/PoojaPage'));
const EmailsPage = lazy(() => import('./pages/EmailsPage'));
const LeadsPage = lazy(() => import('./pages/LeadsPage'));
const ContentPage = lazy(() => import('./pages/ContentPage'));

export default function AdminConsole() {
  const { currentUser } = useAppContext();
  const [section, setSection] = useState<AdminSection>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);
  // Undefined while loading (ADMIN never restricts, so this only matters
  // for STAFF) — a STAFF session's real allowed sections, per-account and
  // toggled from the Staff page, not a single hardcoded list (see
  // backend/app/api/admin.routes.ts's requireSection).
  const [staffSections, setStaffSections] = useState<AdminSectionKey[] | null>(null);

  const isStaff = currentUser?.role === 'STAFF';

  useEffect(() => {
    if (!isStaff) return;
    adminService.getMyPermissions().then(r => setStaffSections(r.sections)).catch(() => setStaffSections([]));
  }, [isStaff]);

  if (currentUser?.role !== 'ADMIN' && !isStaff) return null;

  // 'staff' is deliberately never in a STAFF account's own allowed list —
  // managing who has admin access at all stays ADMIN-only regardless of
  // any toggle (see requireSection in admin.routes.ts, which enforces the
  // same thing server-side).
  const allowedSections: AdminSection[] | undefined = isStaff ? (staffSections || []) : undefined;

  const navigate = (next: AdminSection) => {
    if (allowedSections && !allowedSections.includes(next)) return;
    setSection(next);
    setMobileOpen(false);
  };

  const renderSection = () => {
    // Defense in depth — real enforcement is server-side (requireSection in
    // admin.routes.ts); this just stops a STAFF session from rendering a
    // page it could otherwise reach by calling navigate() directly.
    if (allowedSections && !allowedSections.includes(section)) return <OverviewPage onNavigate={navigate} allowedSections={allowedSections} />;
    switch (section) {
      case 'overview': return <OverviewPage onNavigate={navigate} allowedSections={allowedSections} />;
      case 'applications': return <ApplicationsPage />;
      case 'astrologers': return <AstrologersPage />;
      case 'users': return <UsersPage />;
      case 'staff': return <StaffPage />;
      case 'featured-astrologer': return <FeaturedAstrologerPage />;
      case 'raghav': return <RaghavPage />;
      case 'consultations': return <ConsultationsPage />;
      case 'reports': return <ReportsPage />;
      case 'orders': return <OrdersPage />;
      case 'pricing': return <PricingRegionsPage />;
      case 'blog': return <BlogPostsPage />;
      case 'shlok': return <DailyShlokPage />;
      case 'notifications': return <NotificationsPage />;
      case 'audit': return <AuditLogsPage />;
      case 'tokens': return <TokenMeterPage />;
      case 'evaluation': return <EvaluationPage />;
      case 'settings': return <SettingsPage />;
      case 'call-recordings': return <CallRecordingsPage />;
      case 'banners': return <BannersPage />;
      case 'pooja': return <PoojaPage />;
      case 'emails': return <EmailsPage />;
      case 'leads': return <LeadsPage />;
      case 'content': return <ContentPage />;
      default: return null;
    }
  };

  return (
    <div className={styles.adminRoot}>
      <div className={`${styles.sidebarBackdrop} ${mobileOpen ? styles.open : ''}`} onClick={() => setMobileOpen(false)} />
      <div className={styles.shell}>
        <AdminSidebar
          active={section}
          onNavigate={navigate}
          mobileOpen={mobileOpen}
          allowedSections={allowedSections}
        />
        <div className={styles.main}>
          <AdminHeader onMenuClick={() => setMobileOpen(true)} />
          <div className={styles.content}>
            <div className={styles.contentInner}>
              <Suspense fallback={<div className={styles.loadingPad}>Loading…</div>}>
                {renderSection()}
              </Suspense>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
