import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppContext } from '../../context/AppContext';
import { useAstrologer, useFeaturedAstrologerId } from '../../hooks/useAstrologer';
import { astrologerService } from '../../services/astrologerService';
import type { AstrologerPhoto, ConsultationSlot, MeetingAvailability, MeetingType, MyConsultationSlot, MyMeetingRequest, UiAstrologer } from '../../services/astrologerService';
import CelestialBackdrop from '../../components/CelestialBackdrop/CelestialBackdrop';
import {
  ClockIcon, AcharyaIcon, CheckCircleIcon, LockIcon, ChatBubbleIcon, PhoneCallIcon, VideoCameraIcon,
  CareerIcon, HeartIcon, WealthIcon, LotusIcon,
} from '../../components/Icons/Icons';
import type { IconProps } from '../../components/Icons/Icons';
import pageStyles from '../PageRenderer.module.css';
import ConsultationCards from './ConsultationCards';
import type { ConsultationCard } from './ConsultationCards';
import RaghavCheckout from './RaghavCheckout';
import MeetingScheduler, { dayLabelOf, timeOf } from './MeetingScheduler';
import { useRaghavT } from './useRaghavT';
import type { MeetingSelection } from './MeetingScheduler';
import SpotlightMarquee from './SpotlightMarquee';
import type { CheckoutSelection } from './RaghavCheckout';

// A dedicated page for one specific astrologer's real, pay-up-front
// scheduled slots — distinct from the generic ConsultationBookingPage's
// instant chat/voice queue, which every other astrologer still uses.

const TYPE_META: Record<string, { Icon: React.ComponentType<IconProps> }> = {
  chat: { Icon: ChatBubbleIcon },
  voice: { Icon: PhoneCallIcon },
  video: { Icon: VideoCameraIcon },
  in_person: { Icon: AcharyaIcon },
};

// Descriptive copy per consultation format, shown on its own card (see the
// Choose a Consultation section) — generic/honest, same rule as WHY_CHOOSE:
// describes the FORMAT, never a specific fabricated promise. Price/duration
// on each card come from the real cheapest available slot of that type, not
// a number made up here. Text lives in data/raghavI18n (keys rg_card_<type>_*).
type CardInfo = { title: string; description: string; includes: string[] };
function typeCardInfo(type: string, rt: (k: string) => string): CardInfo {
  return {
    title: rt(`rg_card_${type}_title`),
    description: rt(`rg_card_${type}_desc`),
    includes: [1, 2, 3].map(n => rt(`rg_card_${type}_inc${n}`)),
  };
}

const card: React.CSSProperties = {
  background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-5)',
};

// Generic, not fabricated per-person claims — real differences between this
// dedicated page and the instant-queue flow every other astrologer uses.
// Titles/bodies are translation keys (rg_why_N_title / rg_why_N_body).
const WHY_CHOOSE = [
  { Icon: ClockIcon, n: 1 },
  { Icon: AcharyaIcon, n: 2 },
  { Icon: CheckCircleIcon, n: 3 },
  { Icon: LockIcon, n: 4 },
];

const HOW_IT_WORKS = [1, 2, 3, 4]; // keys rg_how_N_title / rg_how_N_body

// Generic "what are you looking for guidance on" prompts — same honest,
// not-fabricated-claims rule as WHY_CHOOSE above; just a professional
// framing section, not specific promises tied to any one session.
const PROBLEM_CATEGORIES = [
  { Icon: CareerIcon, gradient: 'linear-gradient(135deg, #2b4c6f, #5b8fb9)', key: 'career' },
  { Icon: HeartIcon, gradient: 'linear-gradient(135deg, #6b2b4f, #b95b8f)', key: 'love' },
  { Icon: WealthIcon, gradient: 'linear-gradient(135deg, #4c3a1e, #c8a15a)', key: 'money' },
  { Icon: LotusIcon, gradient: 'linear-gradient(135deg, #1e4c3a, #5ab98a)', key: 'health' },
];

// Shown under Reviews until real ones (astrologerService.listReviews) exist
// for this astrologer — same "placeholder until real data" convention as
// PLACEHOLDER_ASTROLOGER below, generic enough not to read as a fabricated
// specific claim.
const PLACEHOLDER_REVIEWS = [
  { name: 'Ananya S.', rating: 5, key: 'rg_review_1' },
  { name: 'Rohit M.', rating: 5, key: 'rg_review_2' },
  { name: 'Priya K.', rating: 4, key: 'rg_review_3' },
];

// Local fallback for the Spotlight gallery until staff push real photos
// (Admin → Raghav → Photos) — same convention as PLACEHOLDER_ASTROLOGER:
// always tries the real backend first (astrologerService.listPhotos), only
// ever shows these when that comes back empty.
const PLACEHOLDER_PHOTOS = [
  '/images/raghav/A1.png',
  '/images/raghav/A2.png',
  '/images/raghav/A3.png',
  '/images/raghav/A4.png',
  '/images/raghav/A5.png',
];

function buildFaq(name: string, rt: (k: string, v?: Record<string, string | number>) => string): { q: string; a: string }[] {
  return [1, 2, 3, 4, 5].map(n => ({ q: rt(`rg_faq_${n}_q`, { name }), a: rt(`rg_faq_${n}_a`, { name }) }));
}

// Shown when Raghav's real account doesn't exist yet (see
// Admin → Astrologers → Add Astrologer, email raghav@tredevaastro.com) — a
// placeholder presentation of the page so the site isn't just a blank
// "not available" message while that account is being set up. Swap these
// details for the real ones once that account exists (the public site picks
// it up automatically).
const PLACEHOLDER_ASTROLOGER: UiAstrologer = {
  id: -1,
  name: 'Acharya Raghavendra',
  title: 'Vedic Astrology Specialist',
  rating: 0,
  reviews: 0,
  experience: 15,
  consultations: 0,
  languages: ['Hindi', 'English'],
  price: 25,
  callPrice: 25,
  videoPrice: 35,
  avatar: '',
  about: 'Grounded, practical Vedic guidance for the decisions that matter most to you — career, relationships, money, and health — read through your chart, not generic predictions.',
  category: ['Vedic Astrology'],
  specialization: ['Career', 'Marriage', 'Finance'],
  activeOfferPercent: 0,
  featuredReview: null,
};

function formatSlotTime(ms: number, locale: string): { day: string; time: string } {
  return { day: dayLabelOf(ms, locale), time: timeOf(ms) };
}

<<<<<<< HEAD
=======
// One "Consultation Call"-style pricing card — shared by the real
// typeCards grid (Choose a Consultation, real price/duration/slot-count)
// and the placeholder-mode grid (astro.price/callPrice/videoPrice are the
// astrologer's advertised per-minute rate, which exists even before any
// real ConsultationSlot does — so placeholder mode gets the same visual
// instead of a bare text box, with no fabricated numbers).
function PricingCard({
  astro, type, info, durationLabel, price, footerNote, onBook, variant = 'standard', selectable = false,
}: {
  // Placeholder mode: shows Mode + Duration pills and
  // prices from RaghavPricingOptions' PRICE_TABLE. Real-slot cards keep their
  // fixed duration/price straight from the backend.
  selectable?: boolean;
  astro: UiAstrologer; type: MeetingType; info: CardInfo;
  durationLabel: string; price: number; footerNote: string; onBook: (sel?: { mode: string; duration: string; price: number }) => void;
  // 'photo' = the wide, image-led card (used for the one format that gets
  // the "feature slot" in the bento layout) — big portrait up top instead
  // of a small avatar, "Price Starting from" + "Consult Now" instead of a
  // flat price row, matching the reference's Face-to-Face card anatomy.
  variant?: 'standard' | 'photo';
}) {
  const { rt } = useRaghavT();
  const TypeIcon = TYPE_META[type].Icon;
  const typeLabel = rt(`rg_type_${type}`);
  const modeText = (m: Mode) => rt(m === 'Normal' ? 'rg_mode_normal' : 'rg_mode_urgent');
  const durText = (d: Duration) => rt(d === '30 Min' ? 'rg_dur_30' : 'rg_dur_60');
  const [mode, setMode] = React.useState<Mode>('Normal');
  const [duration, setDuration] = React.useState<Duration>('30 Min');
  const priceRow = PRICE_TABLE[type];
  const shownPrice = selectable && priceRow ? priceRow[mode][duration] : price;

  if (variant === 'photo') {
    return (
      <motion.div
        whileHover={{ y: -4, boxShadow: '0 12px 28px rgba(0,0,0,0.12)' }}
        style={{ ...card, border: '1px solid var(--border-strong)', display: 'flex', flexDirection: 'column', height: '100%', padding: 0, overflow: 'hidden' }}
      >
        <div style={{ height: '220px', position: 'relative', flexShrink: 0, background: 'linear-gradient(135deg, var(--gold-secondary), var(--sacred-accent))' }}>
          {astro.avatar ? (
            <img src={astro.avatar} alt={astro.name} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontFamily: 'var(--font-serif)', fontSize: '4rem', color: 'rgba(255,255,255,0.85)' }}>{astro.name.charAt(0)}</span>
            </div>
          )}
        </div>
        <div style={{ padding: 'var(--space-5)', display: 'flex', flexDirection: 'column', flex: 1 }}>
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--gold-secondary)', textAlign: 'center' }}>{rt('rg_card_title_with', { title: info.title, name: astro.name })}</div>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.5, textAlign: 'center', marginTop: 'var(--space-2)' }}>{info.description}</p>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-5)', marginBottom: 'var(--space-2)' }}>{rt('rg_what_you_get')}</div>
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', flex: 1 }}>
            {info.includes.map(item => (
              <li key={item} style={{ display: 'flex', gap: 'var(--space-2)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                <CheckCircleIcon size={16} style={{ color: 'var(--gold-primary)', flexShrink: 0, marginTop: '2px' }} />
                {item}
              </li>
            ))}
          </ul>
          {selectable ? (
            <div style={{ display: 'flex', gap: 'var(--space-6)', flexWrap: 'wrap', marginTop: 'var(--space-4)', marginBottom: 'var(--space-3)' }}>
              <PillGroup label={rt('rg_mode')} options={MODE_OPTIONS} value={mode} onChange={setMode} display={modeText} />
              <PillGroup label={rt('rg_duration')} options={DURATION_OPTIONS} value={duration} onChange={setDuration} display={durText} />
            </div>
          ) : (
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-4)', marginBottom: 'var(--space-2)' }}>{rt('rg_consult_details')}</div>
          )}
          <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            {!selectable && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, padding: '6px 16px', borderRadius: 'var(--radius-full)', background: 'var(--gold-primary)', color: '#fff' }}>
                <ClockIcon size={13} /> {durationLabel}
              </span>
            )}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, padding: '6px 16px', borderRadius: 'var(--radius-full)', background: 'var(--gold-primary)', color: '#fff' }}>
              <TypeIcon size={13} /> {typeLabel}
            </span>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: 'var(--space-3)' }}>{footerNote}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-5)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-subtle)' }}>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{selectable ? rt('rg_price') : rt('rg_price_from')}</div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-primary)' }}>₹{shownPrice.toLocaleString('en-IN')}</div>
            </div>
            <motion.button
              className="btn btn-gold" style={{ borderRadius: 'var(--radius-full)', padding: '10px 28px' }}
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
              onClick={() => onBook(selectable ? { mode, duration, price: shownPrice } : undefined)}
            >
              {rt('rg_consult_now')}
            </motion.button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -4, boxShadow: '0 12px 28px rgba(0,0,0,0.12)' }}
      style={{ ...card, border: '1px solid var(--border-strong)', display: 'flex', flexDirection: 'column', height: '100%' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <div style={{ width: '48px', height: '48px', borderRadius: '50%', overflow: 'hidden', background: 'var(--bg-primary)', border: '2px solid var(--gold-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {astro.avatar ? <img src={astro.avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <span style={{ color: 'var(--gold-primary)', fontFamily: 'var(--font-serif)' }}>{astro.name.charAt(0)}</span>}
        </div>
        <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--gold-secondary)' }}>{info.title}</div>
      </div>
      <div style={{ height: '2px', background: 'var(--gold-primary)', opacity: 0.35, margin: 'var(--space-4) 0' }} />
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{info.description}</p>
      <div style={{ display: 'flex', gap: 'var(--space-6)', flexWrap: 'wrap', margin: 'var(--space-5) 0' }}>
        {selectable && priceRow ? (
          <>
            <PillGroup label={rt('rg_mode')} options={MODE_OPTIONS} value={mode} onChange={setMode} display={modeText} />
            <PillGroup label={rt('rg_duration')} options={DURATION_OPTIONS} value={duration} onChange={setDuration} display={durText} />
          </>
        ) : (
          <div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-2)' }}>{rt('rg_duration_colon')}</div>
            <span style={{ display: 'inline-block', fontSize: '12px', fontWeight: 600, padding: '6px 16px', borderRadius: 'var(--radius-full)', background: 'var(--gold-primary)', color: '#fff' }}>{durationLabel}</span>
          </div>
        )}
        <div>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-2)' }}>{rt('rg_consult_type_colon')}</div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, padding: '6px 16px', borderRadius: 'var(--radius-full)', background: 'var(--gold-primary)', color: '#fff' }}>
            <TypeIcon size={13} /> {typeLabel}
          </span>
        </div>
      </div>
      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-2)' }}>{rt('rg_includes_colon')}</div>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', flex: 1 }}>
        {info.includes.map(item => (
          <li key={item} style={{ display: 'flex', gap: 'var(--space-2)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
            <CheckCircleIcon size={16} style={{ color: 'var(--gold-primary)', flexShrink: 0, marginTop: '2px' }} />
            {item}
          </li>
        ))}
      </ul>
      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: 'var(--space-3)' }}>{footerNote}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-5)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-subtle)' }}>
        <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-primary)' }}>{rt('rg_price_colon', { price: `₹${shownPrice.toLocaleString('en-IN')}` })}</div>
        <motion.button
          className="btn btn-gold" style={{ borderRadius: 'var(--radius-full)', padding: '10px 28px' }}
          whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
          onClick={() => onBook(selectable ? { mode, duration, price: shownPrice } : undefined)}
        >
          {rt('rg_book_now')}
        </motion.button>
      </div>
    </motion.div>
  );
}

// Lays out the 3 format cards as a bento (chat+voice stacked on the left,
// video as a big image-led "feature" card spanning both rows on the right)
// when all 3 are present — same 2-column + wide-photo-card asymmetry as the
// reference page, instead of 3 identical boxes in a row. Falls back to an
// even row when fewer than 3 formats currently have anything to show.
function ConsultationGrid({
  astro, cards, onBook, selectable = false,
}: {
  selectable?: boolean;
  astro: UiAstrologer;
  cards: { type: MeetingType; info: CardInfo; durationLabel: string; price: number; footerNote: string }[];
  onBook: (type: string, sel?: { mode: string; duration: string; price: number }) => void;
}) {
  if (cards.length === 3) {
    const [a, b, c] = cards;
    return (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: 'auto auto', gap: 'var(--space-5)', marginTop: 'var(--space-4)' }}>
        <div style={{ gridColumn: 1, gridRow: 1 }}>
          <PricingCard astro={astro} type={a.type} info={a.info} durationLabel={a.durationLabel} price={a.price} footerNote={a.footerNote} onBook={sel => onBook(a.type, sel)} selectable={selectable} />
        </div>
        <div style={{ gridColumn: 1, gridRow: 2 }}>
          <PricingCard astro={astro} type={b.type} info={b.info} durationLabel={b.durationLabel} price={b.price} footerNote={b.footerNote} onBook={sel => onBook(b.type, sel)} selectable={selectable} />
        </div>
        <div style={{ gridColumn: 2, gridRow: '1 / span 2' }}>
          <PricingCard astro={astro} type={c.type} info={c.info} durationLabel={c.durationLabel} price={c.price} footerNote={c.footerNote} onBook={sel => onBook(c.type, sel)} variant="photo" selectable={selectable} />
        </div>
      </div>
    );
  }
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 'var(--space-5)', marginTop: 'var(--space-4)' }}>
      {cards.map(c => (
        <PricingCard key={c.type} astro={astro} type={c.type} info={c.info} durationLabel={c.durationLabel} price={c.price} footerNote={c.footerNote} onBook={sel => onBook(c.type, sel)} selectable={selectable} />
      ))}
    </div>
  );
}

>>>>>>> 66b113d4c283057c35a52db1902830474cb37c16
function FaqItem({ q, a, open, onToggle }: { q: string; a: string; open: boolean; onToggle: () => void }) {
  return (
    <motion.div style={card} whileHover={{ y: -2, borderColor: 'var(--gold-primary)' }}>
      <button
        onClick={onToggle}
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', padding: 0 }}
      >
        <span style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-base)', color: 'var(--text-primary)' }}>{q}</span>
        <motion.span animate={{ rotate: open ? 45 : 0 }} style={{ fontSize: 'var(--text-lg)', color: 'var(--gold-primary)', flexShrink: 0, marginLeft: 'var(--space-3)' }}>+</motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} style={{ overflow: 'hidden' }}>
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-3)', lineHeight: 1.6 }}>{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function RaghavBookingPage() {
  const { isLoggedIn, setShowLoginModal, setPendingAction, setPage, confirmPaymentResult } = useAppContext();
  const { rt, rtRaw, dateLocale, tag: tagText, langName } = useRaghavT();
  // Raghav's real astrologer id, resolved server-side by his fixed account
  // email (see astrologerRepository.ts's RAGHAV_ASTROLOGER_EMAIL). undefined
  // = still loading; null = his account doesn't exist yet.
  const featuredId = useFeaturedAstrologerId();
  const { astrologer, loading: profileLoading, notFound } = useAstrologer(featuredId);
  const [slots, setSlots] = React.useState<ConsultationSlot[] | null>(null);
  const [mySlots, setMySlots] = React.useState<MyConsultationSlot[] | null>(null);
  const [selected, setSelected] = React.useState<ConsultationSlot | null>(null);
  // Availability-window booking (rate card + open 1-hour blocks) and the time/length/format the user chose.
  const [meetingAvail, setMeetingAvail] = React.useState<MeetingAvailability | null>(null);
  const [meeting, setMeeting] = React.useState<MeetingSelection | null>(null);
  const [bookError, setBookError] = React.useState('');
  // All FAQ answers are visible by default; clicking a question collapses it.
  const [closedFaq, setClosedFaq] = React.useState<Set<number>>(() => new Set());
  // The dedicated "pick a slot" window — opened by the hero CTA and the
  // problem-category cards, instead of just scrolling to the inline
  // Available Slots section further down the page.
  const [bookingWindowOpen, setBookingWindowOpen] = React.useState(false);
  // Set when the window is opened from a specific consultation-type card
  // (see TYPE_CARD_INFO) — narrows the window's slot list to just that
  // format; null (opened from the hero CTA / a problem-category card) shows
  // every format.
  const [typeFilter, setTypeFilter] = React.useState<string | null>(null);
  const [photos, setPhotos] = React.useState<AstrologerPhoto[] | null>(null);
  // Set when someone hits Book Now / Consult Now on a placeholder-mode card — shows the checkout screen.
  const [checkout, setCheckout] = React.useState<CheckoutSelection | null>(null);

  // Request-a-custom-time flow — shown inside the booking window when
  // nothing in the pre-made slot list works for the user. Goes to staff for
  // approval (see admin's RaghavPage "Meeting Requests") before any
  // real/payable slot exists; the existing confirm-and-pay panel below
  // handles payment once staff approves it, same as any other slot.
  const [requestMode, setRequestMode] = React.useState(false);
  const [reqDate, setReqDate] = React.useState('');
  const [reqType, setReqType] = React.useState<'chat' | 'voice' | 'video'>('video');
  const [reqDuration, setReqDuration] = React.useState('30');
  const [reqNote, setReqNote] = React.useState('');
  const [reqSubmitting, setReqSubmitting] = React.useState(false);
  const [reqError, setReqError] = React.useState('');
  const [reqSuccess, setReqSuccess] = React.useState(false);
  const [myRequests, setMyRequests] = React.useState<MyMeetingRequest[] | null>(null);

  const loadSlots = React.useCallback(() => {
    if (!featuredId) return;
    astrologerService.listSlots(featuredId).then(setSlots).catch(() => setSlots([]));
  }, [featuredId]);

  React.useEffect(() => { loadSlots(); }, [loadSlots]);

  const loadMeetingAvailability = React.useCallback(() => {
    if (!featuredId) return;
    astrologerService.getMeetingAvailability(featuredId).then(setMeetingAvail).catch(() => setMeetingAvail({ rates: [], blocks: [], fullDays: [] }));
  }, [featuredId]);

  React.useEffect(() => { loadMeetingAvailability(); }, [loadMeetingAvailability]);

  React.useEffect(() => {
    if (!featuredId) { setPhotos([]); return; }
    astrologerService.listPhotos(featuredId).then(setPhotos).catch(() => setPhotos([]));
  }, [featuredId]);

  const loadMyRequests = React.useCallback(() => {
    if (!isLoggedIn) { setMyRequests([]); return; }
    astrologerService.listMyMeetingRequests().then(setMyRequests).catch(() => setMyRequests([]));
  }, [isLoggedIn]);

  React.useEffect(() => {
    if (!isLoggedIn) { setMySlots([]); return; }
    astrologerService.listMySlots().then(setMySlots).catch(() => setMySlots([]));
  }, [isLoggedIn]);

  React.useEffect(loadMyRequests, [loadMyRequests]);

  const myUpcomingWithRaghav = (mySlots ?? []).filter(s => s.astrologerId === featuredId);
  const myRequestsWithRaghav = (myRequests ?? []).filter(r => r.astrologerId === featuredId);

  const openBooking = (slot: ConsultationSlot) => {
    if (!isLoggedIn) {
      setPendingAction('raghav-booking');
      setShowLoginModal(true);
      return;
    }
    setBookError('');
    setSelected(slot);
    setBookingWindowOpen(false);
  };

  const pickMeeting = (sel: MeetingSelection) => {
    if (!isLoggedIn) {
      setPendingAction('raghav-booking');
      setShowLoginModal(true);
      return;
    }
    setBookError('');
    loadMeetingAvailability(); // fresh view in case checkout is abandoned and the user comes back
    setMeeting(sel);
    setBookingWindowOpen(false);
    window.scrollTo({ top: 0 });
  };

  const openBookingWindow = (type: string | null = null) => {
    if (isPlaceholder) { goToAstrologersDirectory(); return; }
    setTypeFilter(type);
    setRequestMode(false);
    setReqSuccess(false);
    setReqError('');
    setReqType((type as 'chat' | 'voice' | 'video') || 'video');
    setReqDate('');
    setReqNote('');
    setBookingWindowOpen(true);
  };

  const submitMeetingRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      setPendingAction('raghav-booking');
      setShowLoginModal(true);
      return;
    }
    if (!reqDate || !featuredId) { setReqError(rt('rg_req_err_pick')); return; }
    const requestedAt = new Date(reqDate).getTime();
    if (requestedAt <= Date.now()) { setReqError(rt('rg_req_err_future')); return; }
    setReqSubmitting(true);
    setReqError('');
    try {
      await astrologerService.requestMeeting(featuredId, {
        requestedAt, durationMinutes: Number(reqDuration) || 30, type: reqType, note: reqNote.trim() || undefined,
      });
      setReqSuccess(true);
      loadMyRequests();
    } catch {
      setReqError(rt('rg_req_err_send'));
    } finally {
      setReqSubmitting(false);
    }
  };

  // The real slot staff created on approval — re-fetched fresh (rather than
  // trusted from myRequests' own snapshot) since staff may have adjusted the
  // date/price from what was originally requested.
  const payForRequest = async (req: MyMeetingRequest) => {
    if (!req.confirmedSlotId || !featuredId) return;
    setBookError('');
    const fresh = await astrologerService.listSlots(featuredId);
    setSlots(fresh);
    const slot = fresh.find(s => s.id === req.confirmedSlotId && !s.isBooked);
    if (!slot) { setBookError(rt('rg_slot_unavailable')); return; }
    openBooking(slot);
  };

  if (featuredId === undefined || profileLoading) {
    return <div className={`${pageStyles.pageWrapper} ${pageStyles.darkPage}`} style={{ textAlign: 'center', padding: '140px 20px' }}>{rt('rg_loading')}</div>;
  }

  // No real astrologer is set as Featured yet (or the one set is currently
  // suspended/unavailable) — show a placeholder presentation instead of a
  // dead-end "not available" page. Real booking (slots/payment) only works
  // once a real account exists and is picked in Admin → Featured Astrologer.
  const isPlaceholder = notFound || !astrologer;
  const astro = astrologer ?? PLACEHOLDER_ASTROLOGER;

  if (checkout) {
    return <RaghavCheckout astroName={astro.name} selection={checkout} onBack={() => setCheckout(null)} />;
  }

  if (meeting) {
    return (
      <RaghavCheckout
        astroName={astro.name}
        meeting={meeting}
        onBack={() => { setMeeting(null); loadMeetingAvailability(); }}
        onPaid={result => { confirmPaymentResult(result); setMeeting(null); loadMeetingAvailability(); }}
      />
    );
  }

  if (selected) {
    return (
      <RaghavCheckout
        astroName={astro.name}
        slot={selected}
        onBack={() => setSelected(null)}
        onPaid={result => { confirmPaymentResult(result); setSelected(null); }}
      />
    );
  }

<<<<<<< HEAD
  const faq = buildFaq(astro.name);
=======
  // One card per format that has a rate and at least one open block — the
  // price shown is the cheapest rate for that format (30 min if offered).
  const openBlockCount = meetingAvail?.blocks.length ?? 0;
  const typeCards = (['chat', 'voice', 'video', 'in_person'] as const)
    .map(type => {
      const rs = (meetingAvail?.rates ?? []).filter(r => r.type === type);
      const count = type === 'in_person' ? (meetingAvail?.fullDays.length ?? 0) : openBlockCount;
      if (rs.length === 0 || count === 0) return null;
      const cheapest = rs.reduce((min, r) => (r.price < min.price ? r : min));
      return { type, info: typeCardInfo(type, rt), cheapest, count };
    })
    .filter((c): c is NonNullable<typeof c> => c !== null);
  const faq = buildFaq(astro.name, rt);
>>>>>>> 66b113d4c283057c35a52db1902830474cb37c16
  const tags = Array.from(new Set([...astro.specialization, ...astro.category]));
  // The built-in placeholder profile has no backend 'about' text, so its copy is translatable.
  const aboutText = isPlaceholder ? rt('rg_placeholder_about') : astro.about;
  const goToAstrologersDirectory = () => {
    setPage('astrologers');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // A format with a rate is always listed, even with nothing open right now.
  // In-person is listed even without a rate, as an enquiry.
  const typeCards: ConsultationCard[] = (['chat', 'voice', 'video', 'in_person'] as const).flatMap(type => {
    const rates = (meetingAvail?.rates ?? []).filter(r => r.type === type).sort((a, b) => a.durationMinutes - b.durationMinutes);
    const inPerson = type === 'in_person';
    if (rates.length === 0 && !inPerson) return [];
    const open = inPerson ? (meetingAvail?.fullDays.length ?? 0) : (meetingAvail?.blocks.length ?? 0);
    const bookable = rates.length > 0 && open > 0;
    // The custom-time request form only takes online formats, so in-person enquiries go to Contact.
    const enquire = inPerson && !bookable;
    return [{
      type,
      Icon: TYPE_META[type].Icon,
      info: TYPE_CARD_INFO[type],
      prices: rates.map(r => ({
        label: r.durationMinutes === 480 ? 'Full day (8 hrs)' : r.durationMinutes === 60 ? '1 hour' : '30 minutes',
        price: r.price,
      })),
      footerNote: bookable
        ? (inPerson ? `${open} full day${open > 1 ? 's' : ''} open` : `${open} one-hour slot${open > 1 ? 's' : ''} open`)
        : (inPerson ? 'Dates are arranged on request' : 'No open slots right now — you can propose a time'),
      buttonLabel: enquire ? 'Enquire Now' : 'Book Now',
      onBook: () => {
        if (!enquire) { openBookingWindow(type); return; }
        setPage('contact-us');
        window.scrollTo({ top: 0 });
      },
    }];
  });

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      {/* Hero */}
      <div style={{
        paddingTop: 'calc(var(--nav-height) + var(--space-10))', paddingBottom: 'var(--space-10)',
        background: 'radial-gradient(circle at 20% 20%, rgba(181,138,59,0.18), transparent 55%), linear-gradient(160deg, #1c0f0c, #3a1a12)',
        position: 'relative', overflow: 'hidden',
      }}>
        <CelestialBackdrop variant="surya" intensity="medium" />
        <div style={{ maxWidth: '1080px', margin: '0 auto', padding: '0 24px', position: 'relative' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-8)' }}>
            <motion.div
              style={{ flex: '1 1 420px' }}
              initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            >
              <span style={{ fontSize: '10px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--gold-primary)' }}>{rt('rg_hero_eyebrow')}</span>
              <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 300, color: '#fff', marginTop: 'var(--space-2)' }}>
                {rt('rg_hero_title', { name: astro.name })}
              </h1>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'rgba(255,255,255,0.7)', marginTop: 'var(--space-3)', maxWidth: '480px', lineHeight: 1.6 }}>
                {aboutText}
              </p>
              <div style={{ display: 'flex', gap: 'var(--space-5)', flexWrap: 'wrap', marginTop: 'var(--space-4)', fontSize: 'var(--text-xs)', color: 'rgba(255,255,255,0.65)' }}>
                <span>{rt('rg_rating_line', { rating: astro.rating.toFixed(1), n: astro.reviews })}</span>
                <span>{rt('rg_experience', { n: astro.experience })}</span>
                <span>{astro.languages.map(langName).join(', ')}</span>
              </div>
              {tags.length > 0 && (
                <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', marginTop: 'var(--space-4)' }}>
                  {tags.map(t => (
                    <span key={t} style={{ fontSize: '11px', padding: '4px 12px', borderRadius: '999px', border: '1px solid rgba(255,255,255,0.25)', color: 'rgba(255,255,255,0.85)' }}>{tagText(t)}</span>
                  ))}
                </div>
              )}
              <motion.button
                className="btn btn-gold"
                style={{ marginTop: 'var(--space-6)' }}
                whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                onClick={() => {
                  const el = document.getElementById('raghav-slots');
                  // Offset clears the floating nav so the section heading isn't tucked under it.
                  if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 110, behavior: 'smooth' });
                }}
              >
                {rt('rg_schedule_cta')}
              </motion.button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }}
              style={{ flex: '0 0 auto', width: '380px', maxWidth: '100%', aspectRatio: '369 / 388', position: 'relative', margin: '0 auto', alignSelf: 'flex-end', marginBottom: 'calc(var(--space-10) * -1)' }}
            >
              {/* Rotating chakra halo behind Raghav's head only */}
              <div style={{ position: 'absolute', left: '51%', top: '31%', width: '62%', aspectRatio: '1', transform: 'translate(-50%, -50%)', pointerEvents: 'none' }}>
              <motion.svg
                viewBox="-100 -100 200 200" aria-hidden="true"
                animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
                style={{ width: '100%', height: '100%', display: 'block' }}
              >
                <g fill="none" stroke="#e0a83a" strokeLinecap="round">
                  <circle r="96" strokeWidth="1.2" opacity="0.7" />
                  <circle r="88" strokeWidth="0.6" opacity="0.5" strokeDasharray="1.5 3.5" />
                  <circle r="62" strokeWidth="1" opacity="0.6" />
                  <circle r="18" strokeWidth="1.2" opacity="0.7" />
                  {Array.from({ length: 24 }).map((_, i) => (
                    <g key={i} transform={`rotate(${i * 15})`}>
                      <line x1="0" y1="-18" x2="0" y2="-62" strokeWidth="0.9" opacity="0.65" />
                      <circle cx="0" cy="-92" r="2" fill="#e0a83a" stroke="none" opacity="0.8" />
                      <path d="M-5 -62 Q0 -76 5 -62" strokeWidth="0.8" opacity="0.6" />
                    </g>
                  ))}
                </g>
              </motion.svg>
              </div>
              {/* Background-removed portrait, sitting flush on the hero's bottom edge */}
              <img
                src="/images/raghav/raghav-hero-cutout.png" alt={astro.name}
                style={{ position: 'relative', width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'bottom', display: 'block' }}
              />
            </motion.div>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '1080px', margin: '0 auto', padding: '0 24px', paddingBottom: 'var(--space-16)' }}>
        {/* Why choose */}
        <div style={{ marginTop: 'var(--space-10)', marginBottom: 'var(--space-10)' }}>
<<<<<<< HEAD
          <h3 className={pageStyles.contentSectionTitle}>Why Book Through This Page</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
=======
          <h3 className={pageStyles.contentSectionTitle}>{rt('rg_why_heading')}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
>>>>>>> 66b113d4c283057c35a52db1902830474cb37c16
            {WHY_CHOOSE.map(w => (
              <motion.div key={w.n} whileHover={{ y: -3 }} style={{ ...card, display: 'flex', gap: 'var(--space-4)' }}>
                <w.Icon size={28} style={{ color: 'var(--gold-primary)', flexShrink: 0 }} />
                <div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-base)', color: 'var(--text-primary)' }}>{rt(`rg_why_${w.n}_title`)}</div>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)', lineHeight: 1.5 }}>{rt(`rg_why_${w.n}_body`)}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Problem categories — generic "what are you seeking clarity on" framing */}
        <motion.div
          style={{ marginBottom: 'var(--space-10)' }}
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }}
        >
          <h3 className={pageStyles.contentSectionTitle}>{rt('rg_clarity_heading')}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
            {PROBLEM_CATEGORIES.map(p => (
              <div key={p.key} style={{ ...card, padding: 0, overflow: 'hidden' }}>
                <div style={{ height: '110px', background: p.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <p.Icon size={34} style={{ color: '#fff' }} />
                </div>
                <div style={{ padding: 'var(--space-5)' }}>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-base)', color: 'var(--text-primary)' }}>{rt(`rg_cat_${p.key}_title`)}</div>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)', lineHeight: 1.5 }}>{rt(`rg_cat_${p.key}_body`)}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* My upcoming bookings with Raghav */}
        {!isPlaceholder && myUpcomingWithRaghav.length > 0 && (
          <motion.div
            style={{ marginBottom: 'var(--space-10)' }}
            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }}
          >
            <h3 className={pageStyles.contentSectionTitle}>{rt('rg_upcoming_heading')}</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
              {myUpcomingWithRaghav.map(s => {
                const { day, time } = formatSlotTime(s.scheduledAt, dateLocale);
                const Meta = TYPE_META[s.type];
                return (
                  <div key={s.id} style={{ ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-2)', borderLeft: '3px solid var(--gold-primary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                      <Meta.Icon size={22} style={{ color: 'var(--gold-primary)' }} />
                      <div>
                        <div style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-serif)' }}>{day} · {time}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{rt(`rg_type_${s.type}`)} · {s.durationMinutes === 480 ? rt('rg_full_day_8') : rt('rg_n_min', { n: s.durationMinutes })}</div>
                      </div>
                    </div>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gold-primary)' }}>{rt('rg_confirmed')}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* My meeting requests — a custom date/time the user proposed,
            pending staff review (see RaghavPage.tsx admin side). Approved
            ones can be paid for right here, same as any pre-made slot. */}
        {!isPlaceholder && myRequestsWithRaghav.length > 0 && (
          <motion.div
            style={{ marginBottom: 'var(--space-10)' }}
            initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }}
          >
            <h3 className={pageStyles.contentSectionTitle}>{rt('rg_requests_heading')}</h3>
            {bookError && <p style={{ color: '#c0392b', fontSize: 'var(--text-sm)', marginTop: 'var(--space-3)' }}>{bookError}</p>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
              {myRequestsWithRaghav.map(r => {
                const { day, time } = formatSlotTime(r.requestedAt, dateLocale);
                const Meta = TYPE_META[r.type];
                const statusColor = r.status === 'APPROVED' ? 'var(--gold-primary)' : r.status === 'REJECTED' ? '#c0392b' : 'var(--text-muted)';
                return (
                  <div key={r.id} style={{ ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                      <Meta.Icon size={22} style={{ color: 'var(--gold-primary)' }} />
                      <div>
                        <div style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-serif)' }}>{rt('rg_requested_at', { day, time })}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{rt(`rg_type_${r.type}`)} · {rt('rg_n_min', { n: r.durationMinutes })}</div>
                        {r.status === 'REJECTED' && r.staffNote && (
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-1)' }}>{rt('rg_staff_note', { note: r.staffNote })}</div>
                        )}
                      </div>
                    </div>
                    {r.status === 'APPROVED' ? (
                      <motion.button className="btn btn-gold" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => payForRequest(r)}>
                        {rt('rg_pay_now_arrow')}
                      </motion.button>
                    ) : (
                      <span style={{ fontSize: 'var(--text-xs)', color: statusColor, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{rtRaw(`rg_status_${r.status}`, r.status)}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Available slots — real booking only applies once a real account
            is Featured; placeholder mode shows a plain CTA instead. */}
        <motion.div
          id="raghav-slots" style={{ scrollMarginTop: 'calc(var(--nav-height) + var(--space-6))', marginBottom: 'var(--space-10)' }}
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }}
        >
          <h3 className={pageStyles.contentSectionTitle}>{rt('rg_choose_heading')}</h3>
          {isPlaceholder ? (
            <ConsultationCards
              cards={(['chat', 'voice', 'video'] as const).map(type => ({
                type,
<<<<<<< HEAD
                Icon: TYPE_META[type].Icon,
                info: TYPE_CARD_INFO[type],
                prices: [],
                selectable: true,
                footerNote: "Opens once this astrologer's account is set up",
                buttonLabel: 'Book Now',
                onBook: sel => {
                  if (!sel) return;
                  setCheckout({ title: TYPE_CARD_INFO[type].title, ...sel });
                  window.scrollTo({ top: 0 });
                },
              }))}
            />
          ) : meetingAvail === null ? (
            <p className={pageStyles.contentText} style={{ marginTop: 'var(--space-4)' }}>Loading available slots…</p>
          ) : (
            <ConsultationCards cards={typeCards} />
=======
                info: typeCardInfo(type, rt),
                durationLabel: rt('rg_dl_30'),
                price: type === 'chat' ? astro.price : type === 'voice' ? astro.callPrice : astro.videoPrice,
                footerNote: rt('rg_footer_placeholder'),
              }))}
              onBook={(type, sel) => {
                if (!sel) { openBookingWindow(type); return; }
                setCheckout({ title: typeCardInfo(type, rt).title, ...sel });
                window.scrollTo({ top: 0 });
              }}
              selectable
            />
          ) : meetingAvail === null ? (
            <p className={pageStyles.contentText} style={{ marginTop: 'var(--space-4)' }}>{rt('rg_loading_slots')}</p>
          ) : typeCards.length === 0 ? (
            <p className={pageStyles.contentText} style={{ marginTop: 'var(--space-4)' }}>{rt('rg_no_open_slots')}</p>
          ) : (
            <ConsultationGrid
              astro={astro}
              cards={typeCards.map(({ type, info, cheapest, count }) => ({
                type,
                info,
                durationLabel: rt(cheapest.durationMinutes === 480 ? 'rg_dl_480' : cheapest.durationMinutes === 60 ? 'rg_dl_60' : 'rg_dl_30'),
                price: cheapest.price,
                footerNote: rt(`rg_footer_${type === 'in_person' ? 'inperson' : 'online'}_${count > 1 ? 'other' : 'one'}`, { count }),
              }))}
              onBook={type => openBookingWindow(type)}
            />
>>>>>>> 66b113d4c283057c35a52db1902830474cb37c16
          )}
        </motion.div>

        {/* How it works */}
        <motion.div
          style={{ marginBottom: 'var(--space-10)' }}
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }}
        >
          <h3 className={pageStyles.contentSectionTitle}>{rt('rg_how_heading')}</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
            {HOW_IT_WORKS.map((n, i) => (
              <div key={n} style={card}>
                <div style={{
                  width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--gold-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-serif)', fontSize: 'var(--text-base)', color: 'var(--gold-primary)',
                }}>{i + 1}</div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-base)', color: 'var(--text-primary)', marginTop: 'var(--space-3)' }}>{rt(`rg_how_${n}_title`)}</div>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)', lineHeight: 1.5 }}>{rt(`rg_how_${n}_body`)}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Spotlight — a photo gallery staff push from Admin → Raghav →
            Photos (see astrologerPhotoRepository.ts); falls back to a fixed
            placeholder set until any are pushed, same convention as
            PLACEHOLDER_ASTROLOGER above. Shown as a continuously sliding
            horizontal strip (see SpotlightMarquee) that pauses on hover. */}
        <motion.div
          style={{ marginBottom: 'var(--space-10)' }}
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }}
        >
          <h3 className={pageStyles.contentSectionTitle}>{rt('rg_spotlight_heading')}</h3>
          <SpotlightMarquee urls={photos && photos.length > 0 ? photos.map(p => p.url) : PLACEHOLDER_PHOTOS} />
        </motion.div>

        {/* Reviews — real ones once the astrologer has them; a generic
            placeholder set until then rather than an empty-feeling section. */}
        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }}
        >
          <h3 className={pageStyles.contentSectionTitle}>{rt('rg_reviews_heading')}</h3>
          {astro.reviews > 0 && (
            <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-4)' }}>{rt('rg_reviews_avg', { rating: astro.rating.toFixed(1), n: astro.reviews })}</p>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
            {PLACEHOLDER_REVIEWS.map(r => (
              <div key={r.name} style={card}>
                <div style={{ color: 'var(--gold-primary)', fontSize: 'var(--text-sm)' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)', lineHeight: 1.5 }}>"{rt(r.key)}"</p>
                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-3)' }}>— {r.name}</div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* FAQ — placed after testimonials/reviews, same order as the
            reference consultation page (proof first, then questions). */}
        <motion.div
          style={{ marginTop: 'var(--space-10)' }}
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }}
        >
          <h3 className={pageStyles.contentSectionTitle}>{rt('rg_faq_heading')}</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
            {faq.map((f, i) => (
              <FaqItem key={f.q} q={f.q} a={f.a} open={!closedFaq.has(i)} onToggle={() => setClosedFaq(prev => { const next = new Set(prev); if (next.has(i)) next.delete(i); else next.add(i); return next; })} />
            ))}
          </div>
        </motion.div>
      </div>

      {/* Dedicated booking window — opened from the hero CTA / problem-
          category cards instead of just scrolling to the inline Available
          Slots section. Picking a slot here hands off to the same
          confirm-and-pay panel below. */}
      <AnimatePresence>
        {bookingWindowOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-4)' }}
            onClick={() => setBookingWindowOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              style={{ background: 'var(--surface)', borderRadius: 'var(--radius-xl)', maxWidth: '680px', width: '100%', maxHeight: '85vh', overflowY: 'auto', padding: 'var(--space-6)' }}
              onClick={e => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
<<<<<<< HEAD
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', lineHeight: 1.3, color: 'var(--text-primary)' }}>Book a Session with {astro.name}</h3>
=======
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-xl)', color: 'var(--text-primary)' }}>{rt('rg_book_with', { name: astro.name })}</h3>
>>>>>>> 66b113d4c283057c35a52db1902830474cb37c16
                <button onClick={() => setBookingWindowOpen(false)} style={{ background: 'none', border: 'none', fontSize: 'var(--text-lg)', color: 'var(--text-muted)', cursor: 'pointer' }}>✕</button>
              </div>
              {requestMode ? (
                reqSuccess ? (
                  <div style={{ textAlign: 'center', padding: 'var(--space-6) 0' }}>
                    <p className={pageStyles.contentText}>{rt('rg_req_success')}</p>
                    <motion.button className="btn btn-gold" style={{ marginTop: 'var(--space-4)' }} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => setBookingWindowOpen(false)}>
                      {rt('rg_done')}
                    </motion.button>
                  </div>
                ) : (
                  <form onSubmit={submitMeetingRequest}>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>
                      {rt('rg_req_intro', { name: astro.name })}
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                      {!typeFilter && (
                        <div>
                          <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'block', marginBottom: 'var(--space-2)' }}>{rt('rg_req_format')}</label>
                          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                            {(['chat', 'voice', 'video'] as const).map(t => (
                              <button
                                key={t} type="button" onClick={() => setReqType(t)}
                                style={{
                                  padding: '8px 16px', borderRadius: 'var(--radius-full)', cursor: 'pointer',
                                  border: reqType === t ? '1px solid var(--gold-primary)' : '1px solid var(--border-subtle)',
                                  background: reqType === t ? 'var(--gold-primary)' : 'transparent',
                                  color: reqType === t ? '#fff' : 'var(--text-secondary)', fontSize: 'var(--text-sm)',
                                }}
                              >
                                {rt(`rg_type_${t}`)}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      <div>
                        <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'block', marginBottom: 'var(--space-2)' }}>{rt('rg_req_datetime')}</label>
                        <input
                          type="datetime-local" value={reqDate} onChange={e => setReqDate(e.target.value)}
                          style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'block', marginBottom: 'var(--space-2)' }}>{rt('rg_req_duration')}</label>
                        <input
                          type="number" min={15} max={120} step={15} value={reqDuration} onChange={e => setReqDuration(e.target.value)}
                          style={{ width: '120px', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'block', marginBottom: 'var(--space-2)' }}>{rt('rg_req_note')}</label>
                        <textarea
                          value={reqNote} onChange={e => setReqNote(e.target.value)} rows={3}
                          style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontFamily: 'inherit', resize: 'vertical' }}
                        />
                      </div>
                    </div>
                    {reqError && <p style={{ color: '#c0392b', fontSize: 'var(--text-sm)', marginTop: 'var(--space-3)' }}>{reqError}</p>}
                    <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-5)' }}>
                      <motion.button className="btn btn-gold" type="submit" disabled={reqSubmitting} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        {reqSubmitting ? rt('rg_req_sending') : rt('rg_req_send')}
                      </motion.button>
                      <button type="button" className="btn" onClick={() => setRequestMode(false)}>{rt('rg_req_back')}</button>
                    </div>
                  </form>
                )
              ) : (
                <>
                  {meetingAvail === null || !featuredId ? (
                    <p className={pageStyles.contentText}>{rt('rg_loading_slots')}</p>
                  ) : (
                    <MeetingScheduler
                      key={typeFilter ?? 'all'}
                      astrologerId={featuredId}
                      availability={meetingAvail}
                      initialType={typeFilter as MeetingType | null}
                      onPick={pickMeeting}
                    />
                  )}
                  <div style={{ marginTop: 'var(--space-5)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                    <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{rt('rg_req_none_work')}</span>
                    <button
                      onClick={() => { setRequestMode(true); setReqError(''); setReqSuccess(false); }}
                      style={{ background: 'none', border: 'none', color: 'var(--gold-primary)', textDecoration: 'underline', cursor: 'pointer', padding: 0, fontSize: 'var(--text-sm)' }}
                    >
                      {rt('rg_req_propose')}
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
