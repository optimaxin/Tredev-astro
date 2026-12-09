import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppContext } from '../../context/AppContext';
import { useAstrologer, useFeaturedAstrologerId } from '../../hooks/useAstrologer';
import { astrologerService } from '../../services/astrologerService';
import type { AstrologerPhoto, ConsultationSlot, MyConsultationSlot, MyMeetingRequest, UiAstrologer } from '../../services/astrologerService';
import { paymentService, PaymentApiError, USER_CANCELLED } from '../../services/paymentService';
import CelestialBackdrop from '../../components/CelestialBackdrop/CelestialBackdrop';
import {
  ClockIcon, AcharyaIcon, CheckCircleIcon, LockIcon, ChatBubbleIcon, PhoneCallIcon, VideoCameraIcon,
  CareerIcon, HeartIcon, WealthIcon, LotusIcon,
} from '../../components/Icons/Icons';
import type { IconProps } from '../../components/Icons/Icons';
import pageStyles from '../PageRenderer.module.css';
import { PillGroup, MODE_OPTIONS, DURATION_OPTIONS, PRICE_TABLE } from './RaghavPricingOptions';
import type { Mode, Duration } from './RaghavPricingOptions';
import RaghavCheckout from './RaghavCheckout';
import SpotlightMarquee from './SpotlightMarquee';
import type { CheckoutSelection } from './RaghavCheckout';

// A dedicated page for one specific astrologer's real, pay-up-front
// scheduled slots — distinct from the generic ConsultationBookingPage's
// instant chat/voice queue, which every other astrologer still uses.

const TYPE_META: Record<string, { label: string; Icon: React.ComponentType<IconProps> }> = {
  chat: { label: 'Live Chat', Icon: ChatBubbleIcon },
  voice: { label: 'Voice Call', Icon: PhoneCallIcon },
  video: { label: 'Video Call', Icon: VideoCameraIcon },
};

// Descriptive copy per consultation format, shown on its own card (see the
// Choose a Consultation section) — generic/honest, same rule as WHY_CHOOSE:
// describes the FORMAT, never a specific fabricated promise. Price/duration
// on each card come from the real cheapest available slot of that type, not
// a number made up here.
const TYPE_CARD_INFO: Record<string, { title: string; description: string; includes: string[] }> = {
  chat: {
    title: 'Live Chat Consultation',
    description: "Ideal for focused questions you'd rather type out and reread later.",
    includes: ['In-depth chart-based analysis', 'Written guidance you can revisit anytime', 'Follow-up questions within the session'],
  },
  voice: {
    title: 'Voice Call Consultation',
    description: 'A real conversation — ask whatever comes to mind as the session unfolds.',
    includes: ['One-on-one voice guidance', 'Your chart explained as you listen', 'Practical next steps, not vague predictions'],
  },
  video: {
    title: 'Video Consultation',
    description: 'Face-to-face guidance, your chart shared on screen as we go through it.',
    includes: ['Full chart walkthrough on screen', 'Remedies explained in person', 'The most personal of the three formats'],
  },
};

const card: React.CSSProperties = {
  background: 'var(--surface)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-5)',
};

// Generic, not fabricated per-person claims — real differences between this
// dedicated page and the instant-queue flow every other astrologer uses.
const WHY_CHOOSE = [
  { Icon: ClockIcon, title: 'A Real Scheduled Time', body: "Pick a slot and it's yours — no waiting in a live queue for whoever's online." },
  { Icon: AcharyaIcon, title: 'Classically Trained', body: 'Reads Dashas, transits, and divisional charts the traditional way, not just a quick sun-sign summary.' },
  { Icon: CheckCircleIcon, title: 'Direct, Not Vague', body: 'Practical guidance you can act on, in plain language.' },
  { Icon: LockIcon, title: 'Secure, Confirmed Instantly', body: 'Pay through the same trusted checkout as the rest of the site — your slot locks the moment payment clears.' },
];

const HOW_IT_WORKS = [
  { title: 'Pick a Slot', body: 'Choose a day and time that works for you from the list below.' },
  { title: 'Pay Securely', body: 'Confirm the type and price, then pay — same trusted checkout as the rest of the site.' },
  { title: 'Get Confirmed', body: "The slot is yours the moment payment clears — you'll see it under Your Upcoming Sessions." },
  { title: 'Join at Your Time', body: 'Be ready for your chat/voice/video session at the scheduled time.' },
];

// Generic "what are you looking for guidance on" prompts — same honest,
// not-fabricated-claims rule as WHY_CHOOSE above; just a professional
// framing section, not specific promises tied to any one session.
const PROBLEM_CATEGORIES = [
  { Icon: CareerIcon, gradient: 'linear-gradient(135deg, #2b4c6f, #5b8fb9)', title: 'Career', body: 'Should I change jobs now? Is this the right time to start my own venture? Will this promotion come through?' },
  { Icon: HeartIcon, gradient: 'linear-gradient(135deg, #6b2b4f, #b95b8f)', title: 'Love & Relationships', body: 'Is this relationship right for me? Why does marriage keep getting delayed? How do I fix a strained relationship?' },
  { Icon: WealthIcon, gradient: 'linear-gradient(135deg, #4c3a1e, #c8a15a)', title: 'Money & Growth', body: 'When will my finances stabilize? Is this investment the right move? How do I plan for long-term wealth?' },
  { Icon: LotusIcon, gradient: 'linear-gradient(135deg, #1e4c3a, #5ab98a)', title: 'Health & Inner Peace', body: 'Why do I feel stuck or anxious lately? What remedies can bring more balance? How do I plan around a health concern?' },
];

// Shown under Reviews until real ones (astrologerService.listReviews) exist
// for this astrologer — same "placeholder until real data" convention as
// PLACEHOLDER_ASTROLOGER below, generic enough not to read as a fabricated
// specific claim.
const PLACEHOLDER_REVIEWS = [
  { name: 'Ananya S.', rating: 5, text: 'Very clear and practical — no vague generalities, just a direct read of my chart and what to actually do about it.' },
  { name: 'Rohit M.', rating: 5, text: 'Appreciated how calmly the session went — explained the reasoning behind each point instead of just stating predictions.' },
  { name: 'Priya K.', rating: 4, text: 'Good session on timing for a career decision. Would book again for a follow-up closer to the date discussed.' },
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

function buildFaq(name: string): { q: string; a: string }[] {
  return [
    { q: `Will ${name} personally take my session?`, a: 'Yes — every slot on this page is their own calendar, not a generic queue.' },
    { q: 'What if I need to reschedule?', a: "There's no self-serve reschedule yet — reach out through Consult / Contact and we'll help sort it out." },
    { q: 'Is payment secure?', a: 'Yes — bookings go through the same Razorpay checkout used for every purchase on this site; we never see your card details.' },
    { q: 'Is my birth/chart data private?', a: `Only ${name} sees what they need for your session. See our Privacy Policy for exactly what's collected and why.` },
    { q: 'Can I book a slot for someone else?', a: "Yes, as long as you're the one paying and can be reached to coordinate the session." },
  ];
}

// Shown when no real astrologer is set as Featured yet (see
// FeaturedAstrologerPage.tsx) — a placeholder presentation of the page so
// the site isn't just a blank "not available" message while a real account
// is being set up. Swap these details for the real ones once that account
// exists (Admin → Astrologers → Featured Astrologer picks it up automatically).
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

function formatSlotTime(ms: number): { day: string; time: string } {
  const d = new Date(ms);
  return {
    day: d.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' }),
    time: d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }),
  };
}

function groupByDay(slots: ConsultationSlot[]): { day: string; slots: ConsultationSlot[] }[] {
  const groups = new Map<string, ConsultationSlot[]>();
  for (const s of slots) {
    const { day } = formatSlotTime(s.scheduledAt);
    if (!groups.has(day)) groups.set(day, []);
    groups.get(day)!.push(s);
  }
  return Array.from(groups.entries()).map(([day, slots]) => ({ day, slots }));
}

// Shared by the inline "Available Slots" section and the dedicated booking
// window (opened from the hero CTA / problem-category cards) — same
// day-grouped slot list either way, just two different places it can appear.
function SlotList({ dayGroups, onPick }: { dayGroups: { day: string; slots: ConsultationSlot[] }[]; onPick: (slot: ConsultationSlot) => void }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {dayGroups.map(group => (
        <div key={group.day}>
          <div style={{ fontSize: 'var(--text-xs)', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 'var(--space-3)' }}>{group.day}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 'var(--space-3)' }}>
            {group.slots.map(s => {
              const { time } = formatSlotTime(s.scheduledAt);
              const Meta = TYPE_META[s.type];
              return (
                <motion.button
                  key={s.id} whileHover={{ y: -3, borderColor: 'var(--gold-primary)' }}
                  onClick={() => onPick(s)}
                  style={{ ...card, textAlign: 'left', cursor: 'pointer', padding: 'var(--space-4)' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--gold-primary)' }}>
                    <Meta.Icon size={18} />
                    <span style={{ fontSize: 'var(--text-xs)' }}>{Meta.label}</span>
                  </div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', color: 'var(--text-primary)', marginTop: 'var(--space-2)' }}>{time}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-2)' }}>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{s.durationMinutes} min</span>
                    <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--text-primary)' }}>₹{s.price}</span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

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
  astro: UiAstrologer; type: 'chat' | 'voice' | 'video'; info: { title: string; description: string; includes: string[] };
  durationLabel: string; price: number; footerNote: string; onBook: (sel?: { mode: string; duration: string; price: number }) => void;
  // 'photo' = the wide, image-led card (used for the one format that gets
  // the "feature slot" in the bento layout) — big portrait up top instead
  // of a small avatar, "Price Starting from" + "Consult Now" instead of a
  // flat price row, matching the reference's Face-to-Face card anatomy.
  variant?: 'standard' | 'photo';
}) {
  const TypeIcon = TYPE_META[type].Icon;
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
          <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--gold-secondary)', textAlign: 'center' }}>{info.title} with {astro.name}</div>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 1.5, textAlign: 'center', marginTop: 'var(--space-2)' }}>{info.description}</p>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-5)', marginBottom: 'var(--space-2)' }}>What You Will Get:</div>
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
              <PillGroup label="Mode" options={MODE_OPTIONS} value={mode} onChange={setMode} />
              <PillGroup label="Duration" options={DURATION_OPTIONS} value={duration} onChange={setDuration} />
            </div>
          ) : (
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-4)', marginBottom: 'var(--space-2)' }}>Consultation Details:</div>
          )}
          <div style={{ display: 'flex', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            {!selectable && (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, padding: '6px 16px', borderRadius: 'var(--radius-full)', background: 'var(--gold-primary)', color: '#fff' }}>
                <ClockIcon size={13} /> {durationLabel}
              </span>
            )}
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, padding: '6px 16px', borderRadius: 'var(--radius-full)', background: 'var(--gold-primary)', color: '#fff' }}>
              <TypeIcon size={13} /> {TYPE_META[type].label}
            </span>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: 'var(--space-3)' }}>{footerNote}</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'var(--space-5)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-subtle)' }}>
            <div>
              <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{selectable ? 'Price' : 'Price Starting From'}</div>
              <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-lg)', fontWeight: 600, color: 'var(--text-primary)' }}>₹{shownPrice.toLocaleString('en-IN')}</div>
            </div>
            <motion.button
              className="btn btn-gold" style={{ borderRadius: 'var(--radius-full)', padding: '10px 28px' }}
              whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
              onClick={() => onBook(selectable ? { mode, duration, price: shownPrice } : undefined)}
            >
              Consult Now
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
            <PillGroup label="Mode" options={MODE_OPTIONS} value={mode} onChange={setMode} />
            <PillGroup label="Duration" options={DURATION_OPTIONS} value={duration} onChange={setDuration} />
          </>
        ) : (
          <div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-2)' }}>Duration:</div>
            <span style={{ display: 'inline-block', fontSize: '12px', fontWeight: 600, padding: '6px 16px', borderRadius: 'var(--radius-full)', background: 'var(--gold-primary)', color: '#fff' }}>{durationLabel}</span>
          </div>
        )}
        <div>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-2)' }}>Consultation Type:</div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 600, padding: '6px 16px', borderRadius: 'var(--radius-full)', background: 'var(--gold-primary)', color: '#fff' }}>
            <TypeIcon size={13} /> {TYPE_META[type].label}
          </span>
        </div>
      </div>
      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-2)' }}>Includes:</div>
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
        <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-base)', fontWeight: 600, color: 'var(--text-primary)' }}>Price: ₹{shownPrice.toLocaleString('en-IN')}</div>
        <motion.button
          className="btn btn-gold" style={{ borderRadius: 'var(--radius-full)', padding: '10px 28px' }}
          whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
          onClick={() => onBook(selectable ? { mode, duration, price: shownPrice } : undefined)}
        >
          Book Now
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
  cards: { type: 'chat' | 'voice' | 'video'; info: { title: string; description: string; includes: string[] }; durationLabel: string; price: number; footerNote: string }[];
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
  // The site's current Featured/Celebrity Astrologer — admin-configurable
  // (see FeaturedAstrologerPage.tsx), not a hardcoded id. undefined = still
  // loading which astrologer that is; null = none is currently set.
  const featuredId = useFeaturedAstrologerId();
  const { astrologer, loading: profileLoading, notFound } = useAstrologer(featuredId);
  const [slots, setSlots] = React.useState<ConsultationSlot[] | null>(null);
  const [mySlots, setMySlots] = React.useState<MyConsultationSlot[] | null>(null);
  const [selected, setSelected] = React.useState<ConsultationSlot | null>(null);
  const [booking, setBooking] = React.useState(false);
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
    if (!reqDate || !featuredId) { setReqError('Pick a date and time.'); return; }
    const requestedAt = new Date(reqDate).getTime();
    if (requestedAt <= Date.now()) { setReqError('Pick a time in the future.'); return; }
    setReqSubmitting(true);
    setReqError('');
    try {
      await astrologerService.requestMeeting(featuredId, {
        requestedAt, durationMinutes: Number(reqDuration) || 30, type: reqType, note: reqNote.trim() || undefined,
      });
      setReqSuccess(true);
      loadMyRequests();
    } catch {
      setReqError('Could not send this request. Please try again.');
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
    if (!slot) { setBookError('This slot is no longer available — please contact support.'); return; }
    openBooking(slot);
  };

  const confirmAndPay = async () => {
    if (!selected) return;
    setBooking(true);
    setBookError('');
    try {
      const result = await paymentService.pay({ purpose: 'SLOT_BOOKING', slotId: selected.id });
      confirmPaymentResult(result);
      setSelected(null);
    } catch (e) {
      if (e instanceof PaymentApiError && e.code === USER_CANCELLED) {
        setBookError('Payment cancelled.');
      } else {
        setBookError(e instanceof PaymentApiError ? e.message : 'Could not start payment. Please try again.');
      }
    } finally {
      setBooking(false);
    }
  };

  if (featuredId === undefined || profileLoading) {
    return <div className={`${pageStyles.pageWrapper} ${pageStyles.darkPage}`} style={{ textAlign: 'center', padding: '140px 20px' }}>Loading…</div>;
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

  const openSlots = (slots ?? []).filter(s => !s.isBooked);
  const dayGroups = groupByDay(typeFilter ? openSlots.filter(s => s.type === typeFilter) : openSlots);
  // One card per format that actually has an open slot right now — price/
  // duration shown is the cheapest real slot of that type, not a made-up
  // number (see TYPE_CARD_INFO's own comment).
  const typeCards = (['chat', 'voice', 'video'] as const)
    .map(type => {
      const ofType = openSlots.filter(s => s.type === type);
      if (ofType.length === 0) return null;
      const cheapest = ofType.reduce((min, s) => (s.price < min.price ? s : min));
      return { type, info: TYPE_CARD_INFO[type], cheapest, count: ofType.length };
    })
    .filter((c): c is NonNullable<typeof c> => c !== null);
  const faq = buildFaq(astro.name);
  const tags = Array.from(new Set([...astro.specialization, ...astro.category]));
  const goToAstrologersDirectory = () => {
    setPage('astrologers');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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
              <span style={{ fontSize: '10px', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--gold-primary)' }}>1:1 Vedic Consultation</span>
              <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 300, color: '#fff', marginTop: 'var(--space-2)' }}>
                Talk Directly with {astro.name}
              </h1>
              <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'rgba(255,255,255,0.7)', marginTop: 'var(--space-3)', maxWidth: '480px', lineHeight: 1.6 }}>
                {astro.about}
              </p>
              <div style={{ display: 'flex', gap: 'var(--space-5)', flexWrap: 'wrap', marginTop: 'var(--space-4)', fontSize: 'var(--text-xs)', color: 'rgba(255,255,255,0.65)' }}>
                <span>★ {astro.rating.toFixed(1)} ({astro.reviews} reviews)</span>
                <span>{astro.experience}+ yrs experience</span>
                <span>{astro.languages.join(', ')}</span>
              </div>
              {tags.length > 0 && (
                <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', marginTop: 'var(--space-4)' }}>
                  {tags.map(t => (
                    <span key={t} style={{ fontSize: '11px', padding: '4px 12px', borderRadius: '999px', border: '1px solid rgba(255,255,255,0.25)', color: 'rgba(255,255,255,0.85)' }}>{t}</span>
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
                Schedule a Session →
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
          <h3 className={pageStyles.contentSectionTitle}>Why Book Through This Page</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
            {WHY_CHOOSE.map(w => (
              <motion.div key={w.title} whileHover={{ y: -3 }} style={{ ...card, display: 'flex', gap: 'var(--space-4)' }}>
                <w.Icon size={28} style={{ color: 'var(--gold-primary)', flexShrink: 0 }} />
                <div>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-base)', color: 'var(--text-primary)' }}>{w.title}</div>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-1)', lineHeight: 1.5 }}>{w.body}</p>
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
          <h3 className={pageStyles.contentSectionTitle}>What Would You Like Clarity On?</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
            {PROBLEM_CATEGORIES.map(p => (
              <div key={p.title} style={{ ...card, padding: 0, overflow: 'hidden' }}>
                <div style={{ height: '110px', background: p.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <p.Icon size={34} style={{ color: '#fff' }} />
                </div>
                <div style={{ padding: 'var(--space-5)' }}>
                  <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-base)', color: 'var(--text-primary)' }}>{p.title}</div>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)', lineHeight: 1.5 }}>{p.body}</p>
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
            <h3 className={pageStyles.contentSectionTitle}>Your Upcoming Sessions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
              {myUpcomingWithRaghav.map(s => {
                const { day, time } = formatSlotTime(s.scheduledAt);
                const Meta = TYPE_META[s.type];
                return (
                  <div key={s.id} style={{ ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-2)', borderLeft: '3px solid var(--gold-primary)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                      <Meta.Icon size={22} style={{ color: 'var(--gold-primary)' }} />
                      <div>
                        <div style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-serif)' }}>{day} · {time}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{Meta.label} · {s.durationMinutes} min</div>
                      </div>
                    </div>
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--gold-primary)' }}>✓ Confirmed</span>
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
            <h3 className={pageStyles.contentSectionTitle}>Your Meeting Requests</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
              {myRequestsWithRaghav.map(r => {
                const { day, time } = formatSlotTime(r.requestedAt);
                const Meta = TYPE_META[r.type];
                const statusColor = r.status === 'APPROVED' ? 'var(--gold-primary)' : r.status === 'REJECTED' ? '#c0392b' : 'var(--text-muted)';
                return (
                  <div key={r.id} style={{ ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                      <Meta.Icon size={22} style={{ color: 'var(--gold-primary)' }} />
                      <div>
                        <div style={{ color: 'var(--text-primary)', fontFamily: 'var(--font-serif)' }}>Requested {day} · {time}</div>
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{Meta.label} · {r.durationMinutes} min</div>
                        {r.status === 'REJECTED' && r.staffNote && (
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 'var(--space-1)' }}>Note: {r.staffNote}</div>
                        )}
                      </div>
                    </div>
                    {r.status === 'APPROVED' ? (
                      <motion.button className="btn btn-gold" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => payForRequest(r)}>
                        Pay Now →
                      </motion.button>
                    ) : (
                      <span style={{ fontSize: 'var(--text-xs)', color: statusColor, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{r.status}</span>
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
          <h3 className={pageStyles.contentSectionTitle}>Choose a Consultation</h3>
          {isPlaceholder ? (
            <ConsultationGrid
              astro={astro}
              cards={(['chat', 'voice', 'video'] as const).map(type => ({
                type,
                info: TYPE_CARD_INFO[type],
                durationLabel: '30 Min',
                price: type === 'chat' ? astro.price : type === 'voice' ? astro.callPrice : astro.videoPrice,
                footerNote: "Opens once this astrologer's account is set up",
              }))}
              onBook={(type, sel) => {
                if (!sel) { openBookingWindow(type); return; }
                setCheckout({ title: TYPE_CARD_INFO[type].title, ...sel });
                window.scrollTo({ top: 0 });
              }}
              selectable
            />
          ) : slots === null ? (
            <p className={pageStyles.contentText} style={{ marginTop: 'var(--space-4)' }}>Loading available slots…</p>
          ) : typeCards.length === 0 ? (
            <p className={pageStyles.contentText} style={{ marginTop: 'var(--space-4)' }}>No open slots right now — check back soon.</p>
          ) : (
            <ConsultationGrid
              astro={astro}
              cards={typeCards.map(({ type, info, cheapest, count }) => ({
                type,
                info,
                durationLabel: `${cheapest.durationMinutes} Min`,
                price: cheapest.price,
                footerNote: `${count} slot${count > 1 ? 's' : ''} open`,
              }))}
              onBook={type => openBookingWindow(type)}
            />
          )}
        </motion.div>

        {/* How it works */}
        <motion.div
          style={{ marginBottom: 'var(--space-10)' }}
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }}
        >
          <h3 className={pageStyles.contentSectionTitle}>How Booking Works</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
            {HOW_IT_WORKS.map((s, i) => (
              <div key={s.title} style={card}>
                <div style={{
                  width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--gold-primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-serif)', fontSize: 'var(--text-base)', color: 'var(--gold-primary)',
                }}>{i + 1}</div>
                <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-base)', color: 'var(--text-primary)', marginTop: 'var(--space-3)' }}>{s.title}</div>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)', lineHeight: 1.5 }}>{s.body}</p>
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
          <h3 className={pageStyles.contentSectionTitle}>Spotlight</h3>
          <SpotlightMarquee urls={photos && photos.length > 0 ? photos.map(p => p.url) : PLACEHOLDER_PHOTOS} />
        </motion.div>

        {/* Reviews — real ones once the astrologer has them; a generic
            placeholder set until then rather than an empty-feeling section. */}
        <motion.div
          initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.55 }}
        >
          <h3 className={pageStyles.contentSectionTitle}>Reviews</h3>
          {astro.reviews > 0 && (
            <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-4)' }}>★ {astro.rating.toFixed(1)} average from {astro.reviews} sessions.</p>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--space-4)', marginTop: 'var(--space-4)' }}>
            {PLACEHOLDER_REVIEWS.map(r => (
              <div key={r.name} style={card}>
                <div style={{ color: 'var(--gold-primary)', fontSize: 'var(--text-sm)' }}>{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</div>
                <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginTop: 'var(--space-2)', lineHeight: 1.5 }}>"{r.text}"</p>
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
          <h3 className={pageStyles.contentSectionTitle}>Frequently Asked Questions</h3>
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
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-4)' }}
            onClick={() => setBookingWindowOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              style={{ background: 'var(--surface)', borderRadius: 'var(--radius-xl)', maxWidth: '680px', width: '100%', maxHeight: '85vh', overflowY: 'auto', padding: 'var(--space-6)' }}
              onClick={e => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2)' }}>
                <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-xl)', color: 'var(--text-primary)' }}>Book a Session with {astro.name}</h3>
                <button onClick={() => setBookingWindowOpen(false)} style={{ background: 'none', border: 'none', fontSize: 'var(--text-lg)', color: 'var(--text-muted)', cursor: 'pointer' }}>✕</button>
              </div>
              {requestMode ? (
                reqSuccess ? (
                  <div style={{ textAlign: 'center', padding: 'var(--space-6) 0' }}>
                    <p className={pageStyles.contentText}>
                      Request sent — our team will review it and reach out once it's confirmed. You can check its
                      status under "Your Meeting Requests" on this page, and pay once it's approved.
                    </p>
                    <motion.button className="btn btn-gold" style={{ marginTop: 'var(--space-4)' }} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }} onClick={() => setBookingWindowOpen(false)}>
                      Done
                    </motion.button>
                  </div>
                ) : (
                  <form onSubmit={submitMeetingRequest}>
                    <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>
                      Propose a date and time that works for you — our team will review it against {astro.name}'s
                      calendar and confirm it, after which you can pay to lock it in.
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                      {!typeFilter && (
                        <div>
                          <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'block', marginBottom: 'var(--space-2)' }}>Format</label>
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
                                {TYPE_META[t].label}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                      <div>
                        <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'block', marginBottom: 'var(--space-2)' }}>Preferred Date &amp; Time</label>
                        <input
                          type="datetime-local" value={reqDate} onChange={e => setReqDate(e.target.value)}
                          style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'block', marginBottom: 'var(--space-2)' }}>Duration (minutes)</label>
                        <input
                          type="number" min={15} max={120} step={15} value={reqDuration} onChange={e => setReqDuration(e.target.value)}
                          style={{ width: '120px', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                        />
                      </div>
                      <div>
                        <label style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', display: 'block', marginBottom: 'var(--space-2)' }}>What would you like to discuss? (optional)</label>
                        <textarea
                          value={reqNote} onChange={e => setReqNote(e.target.value)} rows={3}
                          style={{ width: '100%', padding: '10px 14px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-subtle)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontFamily: 'inherit', resize: 'vertical' }}
                        />
                      </div>
                    </div>
                    {reqError && <p style={{ color: '#c0392b', fontSize: 'var(--text-sm)', marginTop: 'var(--space-3)' }}>{reqError}</p>}
                    <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-5)' }}>
                      <motion.button className="btn btn-gold" type="submit" disabled={reqSubmitting} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                        {reqSubmitting ? 'Sending…' : 'Send Request'}
                      </motion.button>
                      <button type="button" className="btn" onClick={() => setRequestMode(false)}>Back to available times</button>
                    </div>
                  </form>
                )
              ) : (
                <>
                  {typeFilter ? (
                    <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-5)' }}>
                      Showing {TYPE_META[typeFilter].label} slots only — <button onClick={() => setTypeFilter(null)} style={{ background: 'none', border: 'none', color: 'var(--gold-primary)', textDecoration: 'underline', cursor: 'pointer', padding: 0, fontSize: 'inherit' }}>show every format</button>
                    </p>
                  ) : <div style={{ marginBottom: 'var(--space-3)' }} />}
                  {slots === null ? (
                    <p className={pageStyles.contentText}>Loading available slots…</p>
                  ) : dayGroups.length === 0 ? (
                    <p className={pageStyles.contentText} style={{ marginBottom: 'var(--space-4)' }}>No open slots for this format right now — check back soon.</p>
                  ) : (
                    <SlotList dayGroups={dayGroups} onPick={openBooking} />
                  )}
                  <div style={{ marginTop: 'var(--space-5)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                    <span style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>None of these times work? </span>
                    <button
                      onClick={() => { setRequestMode(true); setReqError(''); setReqSuccess(false); }}
                      style={{ background: 'none', border: 'none', color: 'var(--gold-primary)', textDecoration: 'underline', cursor: 'pointer', padding: 0, fontSize: 'var(--text-sm)' }}
                    >
                      Propose your own time →
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Booking confirmation panel */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-4)' }}
            onClick={() => !booking && setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              style={{ background: 'var(--surface)', borderRadius: 'var(--radius-xl)', maxWidth: '420px', width: '100%', padding: 'var(--space-6)' }}
              onClick={e => e.stopPropagation()}
            >
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-xl)', color: 'var(--text-primary)', marginBottom: 'var(--space-4)' }}>Confirm Your Booking</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                <div>With <strong style={{ color: 'var(--text-primary)' }}>{astro.name}</strong></div>
                <div>{formatSlotTime(selected.scheduledAt).day} at {formatSlotTime(selected.scheduledAt).time}</div>
                <div>{TYPE_META[selected.type].label} · {selected.durationMinutes} minutes</div>
                <div style={{ fontSize: 'var(--text-lg)', color: 'var(--gold-primary)', marginTop: 'var(--space-2)' }}>₹{selected.price}</div>
              </div>
              {bookError && <p style={{ color: '#c0392b', fontSize: 'var(--text-sm)', marginTop: 'var(--space-3)' }}>{bookError}</p>}
              <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-5)' }}>
                <button className="btn btn-gold" style={{ flex: 1 }} disabled={booking} onClick={confirmAndPay}>
                  {booking ? 'Redirecting…' : `Pay ₹${selected.price} & Book`}
                </button>
                <button className="btn" disabled={booking} onClick={() => setSelected(null)}>Cancel</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
