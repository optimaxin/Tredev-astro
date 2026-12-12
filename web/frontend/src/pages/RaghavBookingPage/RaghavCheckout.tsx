import React from 'react';
import { useAppContext } from '../../context/AppContext';
import LocationAutocomplete from '../../components/LocationAutocomplete/LocationAutocomplete';
import { COUNTRY_CODES, DEFAULT_COUNTRY, flagEmoji } from '../../data/countryCodes';
import { validateRequiredEmail } from '../../utils/emailValidation';
import { LockIcon, CheckCircleIcon, ClockIcon } from '../../components/Icons/Icons';
import { paymentService, PaymentApiError, USER_CANCELLED, type PaymentStatusResult } from '../../services/paymentService';
import type { ConsultationSlot } from '../../services/astrologerService';
import { MEETING_TYPE_LABEL, dayLabelOf, timeOf } from './MeetingScheduler';
import type { MeetingSelection } from './MeetingScheduler';
import styles from './RaghavCheckout.module.css';

export interface CheckoutSelection {
  title: string;      // e.g. "Live Chat Consultation"
  mode: string;       // Normal | Urgent
  duration: string;   // 30 Min | 1 Hour
  price: number;      // ₹
}

// Coupons offered on this screen. EMPTY ON PURPOSE: there is no coupon system
// in the backend yet, so nothing is invented here. Add real ones as
// { code, description, percentOff, maxOff?, minOrder? } once they exist —
// and the backend must re-verify the discount before charging anything.
interface Coupon { code: string; description: string; percentOff: number; maxOff?: number; minOrder?: number }
const COUPONS: Coupon[] = [];

function couponDiscount(c: Coupon, price: number): number {
  if (c.minOrder && price < c.minOrder) return 0;
  const raw = Math.round((price * c.percentOff) / 100);
  return c.maxOff ? Math.min(raw, c.maxOff) : raw;
}

const inr = (n: number) => `₹${n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

type Errors = Partial<Record<'name' | 'gender' | 'place' | 'phone' | 'dob' | 'time' | 'email', string>>;

const TYPE_LABEL = MEETING_TYPE_LABEL;

function meetingToSelection(m: MeetingSelection): CheckoutSelection {
  const when = m.durationMinutes === 480
    ? `${dayLabelOf(m.startAt)}, ${timeOf(m.startAt)} – ${timeOf(m.startAt + 480 * 60_000)}`
    : `${dayLabelOf(m.startAt)}, ${timeOf(m.startAt)}`;
  const duration = m.durationMinutes === 480 ? 'Full Day (8 Hrs)' : m.durationMinutes === 60 ? '1 Hour' : '30 Min';
  return { title: m.type === 'in_person' ? 'In-Person Meeting' : `${TYPE_LABEL[m.type]} Consultation`, mode: when, duration, price: m.price };
}

function slotToSelection(slot: ConsultationSlot): CheckoutSelection {
  return { title: `${TYPE_LABEL[slot.type]} Consultation`, mode: '', duration: `${slot.durationMinutes} Min`, price: slot.price };
}

export default function RaghavCheckout({
  astroName, selection, slot, meeting, onBack, onPaid,
}: {
  astroName: string; onBack: () => void;
  // Placeholder-pricing mode (no real slot yet — see RaghavBookingPage's
  // isPlaceholder branch): nothing to actually pay for, so Pay Now just
  // shows the "not live yet" notice below.
  selection?: CheckoutSelection;
  // Real-slot mode: a real, payable ConsultationSlot — Pay Now charges this
  // via Razorpay and books it. onPaid is required in this mode.
  slot?: ConsultationSlot;
  // Availability-window booking: a chosen time + length + format (priced from
  // the rate card). Pay Now books it via MEETING_BOOKING. onPaid is required.
  meeting?: MeetingSelection;
  onPaid?: (result: PaymentStatusResult) => void;
}) {
  const { currentUser, setPage } = useAppContext();
  const summary = selection ?? (meeting ? meetingToSelection(meeting) : slotToSelection(slot!));
  const [name, setName] = React.useState(currentUser?.name ?? '');
  const [gender, setGender] = React.useState<'Male' | 'Female' | ''>('');
  const [place, setPlace] = React.useState(currentUser?.birthPlace ?? '');
  const [placePicked, setPlacePicked] = React.useState(false);
  const [dialIso, setDialIso] = React.useState(DEFAULT_COUNTRY.iso2);
  const [phone, setPhone] = React.useState('');
  const [dob, setDob] = React.useState('');
  const [time, setTime] = React.useState('');
  const [ampm, setAmpm] = React.useState<'AM' | 'PM'>('AM');
  const [timeUnknown, setTimeUnknown] = React.useState(false);
  const [email, setEmail] = React.useState(currentUser?.email ?? '');
  const [errors, setErrors] = React.useState<Errors>({});
  const [notice, setNotice] = React.useState(false);
  const [paying, setPaying] = React.useState(false);
  const [payError, setPayError] = React.useState('');

  const [couponInput, setCouponInput] = React.useState('');
  const [coupon, setCoupon] = React.useState<Coupon | null>(null);
  const [couponMsg, setCouponMsg] = React.useState('');

  const discount = coupon ? couponDiscount(coupon, summary.price) : 0;
  const total = Math.max(summary.price - discount, 0);

  const applyCoupon = (raw: string) => {
    const code = raw.trim().toUpperCase();
    if (!code) { setCouponMsg('Enter a coupon code.'); return; }
    const found = COUPONS.find(c => c.code === code);
    if (!found) { setCoupon(null); setCouponMsg('This coupon code is not valid.'); return; }
    if (couponDiscount(found, summary.price) === 0) { setCoupon(null); setCouponMsg('This coupon does not apply to this order.'); return; }
    setCoupon(found);
    setCouponInput(found.code);
    setCouponMsg(`${found.code} applied.`);
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!name.trim()) e.name = 'Please enter your full name.';
    if (!gender) e.gender = 'Please select a gender.';
    if (!place.trim() || !placePicked) e.place = 'Search and select your place of birth.';
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 6 || digits.length > 15) e.phone = 'Enter a valid WhatsApp number.';
    if (!dob) e.dob = 'Please enter your date of birth.';
    else if (new Date(dob).getTime() > Date.now()) e.dob = 'Date of birth cannot be in the future.';
    if (!timeUnknown) {
      const m = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
      if (!m || Number(m[1]) < 1 || Number(m[1]) > 12 || Number(m[2]) > 59) e.time = 'Enter time as HH:MM (e.g. 07:30).';
    }
    if (email.trim()) {
      const emailIssue = validateRequiredEmail(email);
      if (emailIssue) e.email = emailIssue;
    }
    return e;
  };

  const handlePay = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) {
      setNotice(false);
      requestAnimationFrame(() => document.querySelector('[data-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
      return;
    }
    if (!slot && !meeting) {
      // Placeholder-pricing mode — no real slot exists to pay for yet.
      setNotice(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const country = COUNTRY_CODES.find(c => c.iso2 === dialIso) ?? DEFAULT_COUNTRY;
    setPaying(true);
    setPayError('');
    try {
      const details = {
        fullName: name.trim(),
        gender: gender as 'Male' | 'Female',
        placeOfBirth: place.trim(),
        whatsappNumber: `+${country.dialCode} ${phone.trim()}`,
        dob,
        timeOfBirth: timeUnknown ? undefined : `${time.trim()} ${ampm}`,
        timeUnknown,
        email: email.trim() || undefined,
      };
      const result = await paymentService.pay(
        meeting
          ? { purpose: 'MEETING_BOOKING', astrologerId: meeting.astrologerId, startAt: meeting.startAt, durationMinutes: meeting.durationMinutes, type: meeting.type, bookingDetails: details }
          : { purpose: 'SLOT_BOOKING', slotId: slot!.id, bookingDetails: details },
      );
      onPaid?.(result);
    } catch (err) {
      if (err instanceof PaymentApiError && err.code === USER_CANCELLED) {
        setPayError('Payment cancelled.');
      } else {
        setPayError(err instanceof PaymentApiError ? err.message : 'Could not start payment. Please try again.');
      }
    } finally {
      setPaying(false);
    }
  };

  const field = (key: keyof Errors) => ({ 'data-invalid': errors[key] ? 'true' : undefined });
  const inputCls = (key: keyof Errors) => `${styles.input} ${errors[key] ? styles.inputError : ''}`;
  const err = (key: keyof Errors) => (errors[key] ? <div className={styles.error}>{errors[key]}</div> : null);
  const country = COUNTRY_CODES.find(c => c.iso2 === dialIso) ?? DEFAULT_COUNTRY;

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <button className={styles.back} onClick={onBack}>← Back to consultations</button>

        {notice && (
          <div className={styles.notice} role="status">
            Online payment for consultations with {astroName} isn't live yet, so nothing has been charged and your details were not saved.
            We'll open booking here as soon as it is.
          </div>
        )}
        {payError && (
          <div className={styles.notice} role="status">{payError}</div>
        )}

        <div className={styles.grid}>
          <div>
            <div className={styles.card}>
              <h2 className={styles.title}>Details Required for your Consultation with {astroName}</h2>
              <div className={styles.fields}>
                <div {...field('name')}>
                  <label className={styles.label} htmlFor="rc-name">Full Name<span className={styles.req}>*</span></label>
                  <input id="rc-name" className={inputCls('name')} value={name} onChange={e => setName(e.target.value)} placeholder="Full Name" autoComplete="name" />
                  {err('name')}
                </div>

                <div {...field('gender')}>
                  <span className={styles.label}>Gender<span className={styles.req}>*</span></span>
                  <div className={styles.genderRow} role="radiogroup" aria-label="Gender">
                    {(['Male', 'Female'] as const).map(g => (
                      <label key={g} className={styles.radio}>
                        <input type="radio" name="rc-gender" checked={gender === g} onChange={() => setGender(g)} /> {g}
                      </label>
                    ))}
                  </div>
                  {err('gender')}
                </div>

                <div {...field('place')}>
                  <label className={styles.label} htmlFor="rc-place">Place of Birth<span className={styles.req}>*</span></label>
                  <LocationAutocomplete
                    id="rc-place" value={place} required
                    onChange={v => { setPlace(v); setPlacePicked(false); }}
                    onSelect={r => { setPlace(r.displayName); setPlacePicked(true); }}
                    placeholder="Search and select place of birth"
                    className={inputCls('place')}
                  />
                  {err('place')}
                </div>

                <div {...field('phone')}>
                  <label className={styles.label} htmlFor="rc-phone">WhatsApp Number<span className={styles.req}>*</span></label>
                  <div className={styles.phoneRow}>
                    <select className={styles.input} value={dialIso} onChange={e => setDialIso(e.target.value)} aria-label="Country code">
                      {COUNTRY_CODES.map(c => <option key={c.iso2} value={c.iso2}>{flagEmoji(c.iso2)} +{c.dialCode}</option>)}
                    </select>
                    <input id="rc-phone" className={inputCls('phone')} value={phone} inputMode="tel" autoComplete="tel-national"
                      onChange={e => setPhone(e.target.value.replace(/[^\d\s-]/g, ''))} placeholder="WhatsApp Number" />
                  </div>
                  <div className={styles.hint}>Your session details will be sent to +{country.dialCode} on WhatsApp.</div>
                  {err('phone')}
                </div>

                <div {...field('dob')}>
                  <label className={styles.label} htmlFor="rc-dob">Date of Birth<span className={styles.req}>*</span></label>
                  <input id="rc-dob" type="date" className={inputCls('dob')} value={dob} max={new Date().toISOString().slice(0, 10)} onChange={e => setDob(e.target.value)} />
                  {err('dob')}
                </div>

                <div {...field('time')}>
                  <label className={styles.label} htmlFor="rc-time">Time of Birth<span className={styles.req}>*</span></label>
                  <div className={styles.timeRow}>
                    <input id="rc-time" className={inputCls('time')} value={time} disabled={timeUnknown} placeholder="HH:MM" inputMode="numeric" maxLength={5}
                      onChange={e => setTime(e.target.value.replace(/[^\d:]/g, ''))} />
                    <div className={styles.ampm}>
                      {(['AM', 'PM'] as const).map(v => (
                        <button key={v} type="button" aria-pressed={ampm === v} disabled={timeUnknown} onClick={() => setAmpm(v)}>{v}</button>
                      ))}
                    </div>
                  </div>
                  <label className={styles.check}>
                    <input type="checkbox" checked={timeUnknown} onChange={e => setTimeUnknown(e.target.checked)} /> I don't know accurate time
                  </label>
                  {err('time')}
                </div>

                <div className={styles.full} {...field('email')}>
                  <label className={styles.label} htmlFor="rc-email">Email Address</label>
                  <input id="rc-email" type="email" className={inputCls('email')} value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" autoComplete="email" />
                  {err('email')}
                </div>
              </div>

              <p className={styles.terms}>
                By clicking "Pay Now", I agree to the <button type="button" onClick={() => setPage('terms')}>Terms and Conditions.</button>
              </p>
            </div>

            <div className={styles.trust}>
              <span><LockIcon size={16} /> Secure checkout</span>
              <span><CheckCircleIcon size={16} /> Private &amp; confidential</span>
              <span><ClockIcon size={16} /> Personal 1:1 session</span>
            </div>
          </div>

          <aside className={styles.side}>
            <div className={styles.card} style={{ padding: 'var(--space-5)' }}>
              <div className={styles.sideTitle}>Apply Coupon</div>
              <div className={styles.couponRow}>
                <input className={styles.input} value={couponInput} onChange={e => setCouponInput(e.target.value)} placeholder="Enter coupon code"
                  onKeyDown={e => { if (e.key === 'Enter') applyCoupon(couponInput); }} aria-label="Coupon code" />
                <button className={styles.applyBtn} onClick={() => applyCoupon(couponInput)}>Apply</button>
              </div>
              {couponMsg && <div className={`${styles.couponMsg} ${coupon ? styles.couponOk : styles.error}`}>{couponMsg}</div>}

              {COUPONS.length > 0 && (
                <>
                  <div className={styles.sideTitle} style={{ marginTop: 'var(--space-5)' }}>Available Coupons</div>
                  {COUPONS.map(c => (
                    <div key={c.code} className={styles.coupon}>
                      <div>
                        <div className={styles.couponCode}>{c.code}</div>
                        <div className={styles.couponDesc}>{c.description}</div>
                      </div>
                      <button className={styles.applyBtn} style={{ padding: '6px 14px' }} onClick={() => applyCoupon(c.code)}>Apply</button>
                    </div>
                  ))}
                </>
              )}
            </div>

            <div className={styles.card} style={{ padding: 'var(--space-5)' }}>
              <div className={styles.sideTitle}>Payment Summary</div>
              <div className={styles.summaryChip}>{summary.title}{summary.mode ? ` · ${summary.mode}` : ''} · {summary.duration}</div>
              <div className={styles.sumRow}><span>Package price</span><strong>{inr(summary.price)}</strong></div>
              {discount > 0 && <div className={styles.sumRow}><span>Coupon ({coupon?.code})</span><strong>− {inr(discount)}</strong></div>}
              <div className={styles.total}><span>Total Payable</span><strong>{inr(total)}</strong></div>
            </div>
          </aside>
        </div>
      </div>

      <div className={styles.payBar}>
        <button className={styles.payBtn} disabled={paying} onClick={handlePay}>{paying ? 'Redirecting…' : `Pay now · ${inr(total)} →`}</button>
      </div>
    </div>
  );
}
