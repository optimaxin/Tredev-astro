import React from 'react';
import { useAppContext } from '../../context/AppContext';
import LocationAutocomplete from '../../components/LocationAutocomplete/LocationAutocomplete';
import { COUNTRY_CODES, DEFAULT_COUNTRY, flagEmoji } from '../../data/countryCodes';
import { validateRequiredEmail } from '../../utils/emailValidation';
import { LockIcon, CheckCircleIcon, ClockIcon } from '../../components/Icons/Icons';
import { paymentService, PaymentApiError, USER_CANCELLED, type PaymentStatusResult } from '../../services/paymentService';
import type { ConsultationSlot } from '../../services/astrologerService';
import { dayLabelOf, timeOf } from './MeetingScheduler';
import { useRaghavT } from './useRaghavT';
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

type RT = ReturnType<typeof useRaghavT>['rt'];

function meetingToSelection(m: MeetingSelection, rt: RT, locale: string): CheckoutSelection {
  const when = m.durationMinutes === 480
    ? `${dayLabelOf(m.startAt, locale)}, ${timeOf(m.startAt)} – ${timeOf(m.startAt + 480 * 60_000)}`
    : `${dayLabelOf(m.startAt, locale)}, ${timeOf(m.startAt)}`;
  const duration = rt(m.durationMinutes === 480 ? 'rg_dl_480' : m.durationMinutes === 60 ? 'rg_dl_60' : 'rg_dl_30');
  return {
    title: m.type === 'in_person' ? rt('rg_co_in_person_title') : rt('rg_co_consultation_suffix', { type: rt(`rg_type_${m.type}`) }),
    mode: when, duration, price: m.price,
  };
}

function slotToSelection(slot: ConsultationSlot, rt: RT): CheckoutSelection {
  return { title: rt('rg_co_consultation_suffix', { type: rt(`rg_type_${slot.type}`) }), mode: '', duration: rt('rg_n_min', { n: slot.durationMinutes }), price: slot.price };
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
  const { rt, dateLocale } = useRaghavT();
  const summary = selection ?? (meeting ? meetingToSelection(meeting, rt, dateLocale) : slotToSelection(slot!, rt));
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
    if (!code) { setCouponMsg(rt('rg_co_err_coupon_empty')); return; }
    const found = COUPONS.find(c => c.code === code);
    if (!found) { setCoupon(null); setCouponMsg(rt('rg_co_err_coupon_invalid')); return; }
    if (couponDiscount(found, summary.price) === 0) { setCoupon(null); setCouponMsg(rt('rg_co_err_coupon_na')); return; }
    setCoupon(found);
    setCouponInput(found.code);
    setCouponMsg(rt('rg_co_coupon_applied', { code: found.code }));
  };

  const validate = (): Errors => {
    const e: Errors = {};
    if (!name.trim()) e.name = rt('rg_co_err_name');
    if (!gender) e.gender = rt('rg_co_err_gender');
    if (!place.trim() || !placePicked) e.place = rt('rg_co_err_place');
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 6 || digits.length > 15) e.phone = rt('rg_co_err_phone');
    if (!dob) e.dob = rt('rg_co_err_dob');
    else if (new Date(dob).getTime() > Date.now()) e.dob = rt('rg_co_err_dob_future');
    if (!timeUnknown) {
      const m = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
      if (!m || Number(m[1]) < 1 || Number(m[1]) > 12 || Number(m[2]) > 59) e.time = rt('rg_co_err_time');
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
        setPayError(rt('rg_co_err_cancelled'));
      } else {
        setPayError(err instanceof PaymentApiError ? err.message : rt('rg_co_err_start'));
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
        <button className={styles.back} onClick={onBack}>{rt('rg_co_back')}</button>

        {notice && (
          <div className={styles.notice} role="status">
            {rt('rg_co_notice', { name: astroName })}
          </div>
        )}
        {payError && (
          <div className={styles.notice} role="status">{payError}</div>
        )}

        <div className={styles.grid}>
          <div>
            <div className={styles.card}>
              <h2 className={styles.title}>{rt('rg_co_title', { name: astroName })}</h2>
              <div className={styles.fields}>
                <div {...field('name')}>
                  <label className={styles.label} htmlFor="rc-name">{rt('rg_co_full_name')}<span className={styles.req}>*</span></label>
                  <input id="rc-name" className={inputCls('name')} value={name} onChange={e => setName(e.target.value)} placeholder={rt('rg_co_full_name')} autoComplete="name" />
                  {err('name')}
                </div>

                <div {...field('gender')}>
                  <span className={styles.label}>{rt('rg_co_gender')}<span className={styles.req}>*</span></span>
                  <div className={styles.genderRow} role="radiogroup" aria-label={rt('rg_co_gender')}>
                    {(['Male', 'Female'] as const).map(g => (
                      <label key={g} className={styles.radio}>
                        <input type="radio" name="rc-gender" checked={gender === g} onChange={() => setGender(g)} /> {rt(g === 'Male' ? 'rg_co_male' : 'rg_co_female')}
                      </label>
                    ))}
                  </div>
                  {err('gender')}
                </div>

                <div {...field('place')}>
                  <label className={styles.label} htmlFor="rc-place">{rt('rg_co_place')}<span className={styles.req}>*</span></label>
                  <LocationAutocomplete
                    id="rc-place" value={place} required
                    onChange={v => { setPlace(v); setPlacePicked(false); }}
                    onSelect={r => { setPlace(r.displayName); setPlacePicked(true); }}
                    placeholder={rt('rg_co_place_ph')}
                    className={inputCls('place')}
                  />
                  {err('place')}
                </div>

                <div {...field('phone')}>
                  <label className={styles.label} htmlFor="rc-phone">{rt('rg_co_whatsapp')}<span className={styles.req}>*</span></label>
                  <div className={styles.phoneRow}>
                    <select className={styles.input} value={dialIso} onChange={e => setDialIso(e.target.value)} aria-label={rt('rg_co_country_code')}>
                      {COUNTRY_CODES.map(c => <option key={c.iso2} value={c.iso2}>{flagEmoji(c.iso2)} +{c.dialCode}</option>)}
                    </select>
                    <input id="rc-phone" className={inputCls('phone')} value={phone} inputMode="tel" autoComplete="tel-national"
                      onChange={e => setPhone(e.target.value.replace(/[^\d\s-]/g, ''))} placeholder={rt('rg_co_whatsapp')} />
                  </div>
                  <div className={styles.hint}>{rt('rg_co_whatsapp_hint', { code: country.dialCode })}</div>
                  {err('phone')}
                </div>

                <div {...field('dob')}>
                  <label className={styles.label} htmlFor="rc-dob">{rt('rg_co_dob')}<span className={styles.req}>*</span></label>
                  <input id="rc-dob" type="date" className={inputCls('dob')} value={dob} max={new Date().toISOString().slice(0, 10)} onChange={e => setDob(e.target.value)} />
                  {err('dob')}
                </div>

                <div {...field('time')}>
                  <label className={styles.label} htmlFor="rc-time">{rt('rg_co_tob')}<span className={styles.req}>*</span></label>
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
                    <input type="checkbox" checked={timeUnknown} onChange={e => setTimeUnknown(e.target.checked)} /> {rt('rg_co_tob_unknown')}
                  </label>
                  {err('time')}
                </div>

                <div className={styles.full} {...field('email')}>
                  <label className={styles.label} htmlFor="rc-email">{rt('rg_co_email')}</label>
                  <input id="rc-email" type="email" className={inputCls('email')} value={email} onChange={e => setEmail(e.target.value)} placeholder="email@example.com" autoComplete="email" />
                  {err('email')}
                </div>
              </div>

              <p className={styles.terms}>
                {rt('rg_co_terms_pre')}<button type="button" onClick={() => setPage('terms')}>{rt('rg_co_terms_link')}</button>
              </p>
            </div>

            <div className={styles.trust}>
              <span><LockIcon size={16} /> {rt('rg_co_trust_secure')}</span>
              <span><CheckCircleIcon size={16} /> {rt('rg_co_trust_private')}</span>
              <span><ClockIcon size={16} /> {rt('rg_co_trust_personal')}</span>
            </div>
          </div>

          <aside className={styles.side}>
            <div className={styles.card} style={{ padding: 'var(--space-5)' }}>
              <div className={styles.sideTitle}>{rt('rg_co_apply_coupon')}</div>
              <div className={styles.couponRow}>
                <input className={styles.input} value={couponInput} onChange={e => setCouponInput(e.target.value)} placeholder={rt('rg_co_coupon_ph')}
                  onKeyDown={e => { if (e.key === 'Enter') applyCoupon(couponInput); }} aria-label={rt('rg_co_coupon_aria')} />
                <button className={styles.applyBtn} onClick={() => applyCoupon(couponInput)}>{rt('rg_co_apply')}</button>
              </div>
              {couponMsg && <div className={`${styles.couponMsg} ${coupon ? styles.couponOk : styles.error}`}>{couponMsg}</div>}

              {COUPONS.length > 0 && (
                <>
                  <div className={styles.sideTitle} style={{ marginTop: 'var(--space-5)' }}>{rt('rg_co_avail_coupons')}</div>
                  {COUPONS.map(c => (
                    <div key={c.code} className={styles.coupon}>
                      <div>
                        <div className={styles.couponCode}>{c.code}</div>
                        <div className={styles.couponDesc}>{c.description}</div>
                      </div>
                      <button className={styles.applyBtn} style={{ padding: '6px 14px' }} onClick={() => applyCoupon(c.code)}>{rt('rg_co_apply')}</button>
                    </div>
                  ))}
                </>
              )}
            </div>

            <div className={styles.card} style={{ padding: 'var(--space-5)' }}>
              <div className={styles.sideTitle}>{rt('rg_co_pay_summary')}</div>
              <div className={styles.summaryChip}>{summary.title}{summary.mode ? ` · ${summary.mode}` : ''} · {summary.duration}</div>
              <div className={styles.sumRow}><span>{rt('rg_co_pkg_price')}</span><strong>{inr(summary.price)}</strong></div>
              {discount > 0 && <div className={styles.sumRow}><span>{rt('rg_co_coupon_line', { code: coupon?.code ?? '' })}</span><strong>− {inr(discount)}</strong></div>}
              <div className={styles.total}><span>{rt('rg_co_total')}</span><strong>{inr(total)}</strong></div>
            </div>
          </aside>
        </div>
      </div>

      <div className={styles.payBar}>
        <button className={styles.payBtn} disabled={paying} onClick={handlePay}>{paying ? rt('rg_co_paying') : rt('rg_co_pay_btn', { price: inr(total) })}</button>
      </div>
    </div>
  );
}
