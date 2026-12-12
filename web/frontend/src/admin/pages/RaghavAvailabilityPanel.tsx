import { useEffect, useState } from 'react';
import { adminService, AdminApiError } from '../../services/adminService';
import type { ApiAvailabilityWindow, ApiMeetingType } from '../../services/adminService';
import { AdminButton, EmptyState } from '../components/SharedControls';
import styles from './AdminPages.module.css';

// Staff add the time Raghav is free ("9 Dec, 5:00 PM to 9:00 PM"); the server
// splits it into 1-hour blocks (backend/app/services/meetingSchedule.ts) and
// users book a half-hour or a full hour of any block. The rate card below is
// what users are charged — changing it only affects future bookings.

const TYPES: { key: ApiMeetingType; label: string }[] = [
  { key: 'chat', label: 'Chat' },
  { key: 'voice', label: 'Call' },
  { key: 'video', label: 'Video call' },
  { key: 'in_person', label: 'In-person meet' },
];
const DURATIONS = [30, 60] as const;
const rateKey = (t: ApiMeetingType, d: number) => `${t}:${d}`;

const fmtDay = (ms: number) => new Date(ms).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const fmtTime = (ms: number) => new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

// "4 one-hour slots + a 30-min slot" for a window of this length.
function describeSplit(startAt: number, endAt: number): string {
  const mins = Math.floor((endAt - startAt) / 60_000);
  if (mins < 30) return '';
  const hours = Math.floor(mins / 60);
  const half = mins % 60 >= 30;
  const parts: string[] = [];
  if (hours) parts.push(`${hours} one-hour slot${hours > 1 ? 's' : ''}`);
  if (half) parts.push('a 30-min slot');
  return parts.join(' + ');
}

export default function RaghavAvailabilityPanel({ onAudit }: { onAudit: (action: string, detail: string) => void }) {
  const [windows, setWindows] = useState<ApiAvailabilityWindow[] | null>(null);
  const [loadError, setLoadError] = useState('');
  const [date, setDate] = useState('');
  const [from, setFrom] = useState('17:00');
  const [to, setTo] = useState('21:00');
  const [adding, setAdding] = useState(false);
  const [winError, setWinError] = useState('');

  const [rates, setRates] = useState<Record<string, string>>({});
  const [ratesSaving, setRatesSaving] = useState(false);
  const [ratesMsg, setRatesMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    adminService.getRaghavAvailability()
      .then(d => {
        setWindows(d.windows);
        setRates(Object.fromEntries(d.rates.map(r => [rateKey(r.type, r.durationMinutes), String(r.price)])));
      })
      .catch(err => setLoadError(err instanceof AdminApiError ? err.message : 'Could not load availability.'));
  }, []);

  const startAt = date && from ? new Date(`${date}T${from}`).getTime() : NaN;
  const endAt = date && to ? new Date(`${date}T${to}`).getTime() : NaN;
  const preview = Number.isFinite(startAt) && Number.isFinite(endAt) && endAt > startAt ? describeSplit(startAt, endAt) : '';

  const addWindow = async (e: React.FormEvent) => {
    e.preventDefault();
    setWinError('');
    if (!date) { setWinError('Pick a date.'); return; }
    if (!(endAt > startAt)) { setWinError('"To" time must be after "From" time.'); return; }
    if (endAt - startAt < 30 * 60_000) { setWinError('Availability must be at least 30 minutes.'); return; }
    setAdding(true);
    try {
      const w = await adminService.addRaghavAvailability({ startAt, endAt });
      setWindows(prev => [...(prev ?? []), w].sort((a, b) => a.startAt - b.startAt));
      onAudit('RAGHAV_AVAILABILITY_ADD', `${fmtDay(startAt)} ${fmtTime(startAt)}-${fmtTime(endAt)}`);
    } catch (err) {
      setWinError(err instanceof AdminApiError ? err.message : 'Could not add this availability.');
    } finally {
      setAdding(false);
    }
  };

  // Optimistic: the row disappears at once and returns if the server refuses.
  const removeWindow = async (w: ApiAvailabilityWindow) => {
    if (!window.confirm('Remove this availability? Meetings already booked in it are not affected.')) return;
    const snapshot = windows;
    setWindows(prev => (prev ?? []).filter(x => x.id !== w.id));
    try {
      await adminService.deleteRaghavAvailability(w.id);
      onAudit('RAGHAV_AVAILABILITY_DELETE', w.id);
    } catch (err) {
      setWindows(snapshot);
      setWinError(err instanceof AdminApiError ? err.message : 'Could not remove this availability.');
    }
  };

  const saveRates = async () => {
    const payload: { type: ApiMeetingType; durationMinutes: 30 | 60; price: number | null }[] = [];
    for (const t of TYPES) {
      for (const d of DURATIONS) {
        const raw = (rates[rateKey(t.key, d)] ?? '').trim();
        if (raw !== '' && !/^\d+$/.test(raw)) { setRatesMsg({ ok: false, text: `${t.label} (${d} min): enter a whole number of rupees, or leave it blank.` }); return; }
        payload.push({ type: t.key, durationMinutes: d, price: raw === '' ? null : Number(raw) });
      }
    }
    setRatesSaving(true);
    setRatesMsg(null);
    try {
      await adminService.saveRaghavRates(payload);
      setRatesMsg({ ok: true, text: 'Rates saved. They apply to new bookings from now on.' });
      onAudit('RAGHAV_RATES_UPDATE', 'rate card');
    } catch (err) {
      setRatesMsg({ ok: false, text: err instanceof AdminApiError ? err.message : 'Could not save the rates.' });
    } finally {
      setRatesSaving(false);
    }
  };

  const inputStyle = { width: 120 } as const;

  return (
    <>
      <div className={styles.section}>
        <div className={styles.sectionTitle}>Availability — when Raghav is free</div>
        <p style={{ fontSize: '0.82rem', color: 'var(--adm-muted)', margin: '0 0 12px' }}>
          Add a date with a from and to time. It is split into 1-hour slots automatically; users can then book a
          30-minute or a 1-hour session inside any slot.
        </p>
        <form onSubmit={addWindow} style={{ marginBottom: 12, display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <div className={styles.formGroup} style={{ marginBottom: 0 }}>
            <label className={styles.formLabel}>Date</label>
            <input type="date" className={styles.formInput} value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className={styles.formGroup} style={{ marginBottom: 0 }}>
            <label className={styles.formLabel}>From</label>
            <input type="time" className={styles.formInput} value={from} onChange={e => setFrom(e.target.value)} />
          </div>
          <div className={styles.formGroup} style={{ marginBottom: 0 }}>
            <label className={styles.formLabel}>To</label>
            <input type="time" className={styles.formInput} value={to} onChange={e => setTo(e.target.value)} />
          </div>
          <AdminButton variant="gold" type="submit" disabled={adding}>{adding ? 'Adding...' : 'Add Availability'}</AdminButton>
        </form>
        {preview && <p style={{ fontSize: '0.8rem', color: 'var(--adm-muted)', margin: '0 0 10px' }}>This will create {preview}.</p>}
        {winError && <p style={{ color: 'var(--adm-danger)', fontSize: '0.82rem', marginBottom: 10 }}>{winError}</p>}
        {loadError ? (
          <p style={{ color: 'var(--adm-danger)', fontSize: '0.82rem' }}>{loadError}</p>
        ) : windows === null ? (
          <p style={{ fontSize: '0.85rem', color: 'var(--adm-muted)' }}>Loading…</p>
        ) : windows.length === 0 ? (
          <EmptyState title="No availability added" description="Add a date and time range above so users can book." />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {windows.map(w => (
              <div key={w.id} className={styles.drawerField}>
                <span className={styles.drawerFieldLabel}>
                  {fmtDay(w.startAt)} · {fmtTime(w.startAt)} – {fmtTime(w.endAt)}
                  <span style={{ marginLeft: 8, color: 'var(--adm-muted)' }}>{describeSplit(w.startAt, w.endAt)}</span>
                </span>
                <AdminButton variant="danger" onClick={() => removeWindow(w)}>Remove</AdminButton>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>Rates (₹)</div>
        <p style={{ fontSize: '0.82rem', color: 'var(--adm-muted)', margin: '0 0 12px' }}>
          What users pay for each format. Leave a box blank to not offer that format or length. You can change
          these any time — bookings already paid keep the price they were charged.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(120px, 160px) 130px 130px', gap: 10, alignItems: 'center', marginBottom: 14 }}>
          <span />
          <span className={styles.formLabel}>30 minutes</span>
          <span className={styles.formLabel}>1 hour</span>
          {TYPES.map(t => (
            <div key={t.key} style={{ display: 'contents' }}>
              <span style={{ fontSize: '0.9rem' }}>{t.label}</span>
              {DURATIONS.map(d => (
                <input
                  key={d} type="number" min={0} inputMode="numeric" placeholder="Not offered" className={styles.formInput} style={inputStyle}
                  value={rates[rateKey(t.key, d)] ?? ''} onChange={e => setRates(prev => ({ ...prev, [rateKey(t.key, d)]: e.target.value }))}
                  aria-label={`${t.label} ${d} minutes price`}
                />
              ))}
            </div>
          ))}
        </div>
        <AdminButton variant="gold" onClick={saveRates} disabled={ratesSaving}>{ratesSaving ? 'Saving...' : 'Save Rates'}</AdminButton>
        {ratesMsg && <p style={{ color: ratesMsg.ok ? 'var(--adm-success)' : 'var(--adm-danger)', fontSize: '0.82rem', marginTop: 10 }}>{ratesMsg.text}</p>}
      </div>
    </>
  );
}
