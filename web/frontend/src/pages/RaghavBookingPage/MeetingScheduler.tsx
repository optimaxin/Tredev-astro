import React from 'react';
import { motion } from 'framer-motion';
import type { MeetingAvailability, MeetingBlock, MeetingType } from '../../services/astrologerService';
import { useRaghavT } from './useRaghavT';

// The user-facing half of availability-window booking: pick a format, a day,
// one of the 1-hour blocks staff opened up, then either the whole hour or one
// half-hour of it. The price shown is the rate card's price for that format +
// length (the server re-reads it when the payment is created).

export interface MeetingSelection {
  astrologerId: number;
  startAt: number;
  durationMinutes: 30 | 60 | 480; // 480 = a full in-person day (8 working hours)
  type: MeetingType;
  price: number;
}

const TYPE_ORDER: MeetingType[] = ['chat', 'voice', 'video', 'in_person'];

// Always 12-hour with AM/PM, whatever the browser's own locale prefers.
export const timeOf = (ms: number) =>
  new Date(ms).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase();
export const dayLabelOf = (ms: number, locale = 'en-IN') => new Date(ms).toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });
const dayKeyOf = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

const chip = (active: boolean, disabled = false): React.CSSProperties => ({
  padding: '9px 16px', borderRadius: 'var(--radius-full)', cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 'var(--text-sm)',
  border: active ? '1px solid var(--gold-primary)' : '1px solid var(--border-subtle)',
  background: active ? 'var(--gold-primary)' : 'transparent',
  color: active ? '#fff' : 'var(--text-secondary)', opacity: disabled ? 0.45 : 1,
});

const label: React.CSSProperties = { fontSize: 'var(--text-xs)', letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 'var(--space-3)' };

export default function MeetingScheduler({
  astrologerId, availability, initialType, onPick,
}: {
  astrologerId: number;
  availability: MeetingAvailability;
  initialType?: MeetingType | null;
  onPick: (sel: MeetingSelection) => void;
}) {
  const { rt, dateLocale } = useRaghavT();
  const typeLabel = (t: MeetingType) => rt(`rg_type_${t}`);
  const lengthLabel = (d: number) => rt(d === 480 ? 'rg_ms_len_480' : d === 60 ? 'rg_ms_len_60' : 'rg_ms_len_30');
  const rateOf = React.useCallback(
    (type: MeetingType, d: 30 | 60 | 480) => availability.rates.find(r => r.type === type && r.durationMinutes === d)?.price ?? null,
    [availability.rates],
  );
  const types = TYPE_ORDER.filter(t => availability.rates.some(r => r.type === t));

  const [type, setType] = React.useState<MeetingType | null>(() => (initialType && types.includes(initialType) ? initialType : types[0] ?? null));
  const isFullDay = type === 'in_person';
  // Online formats pick from 1-hour blocks; an in-person meeting is a whole
  // 8-hour day, so its "blocks" are the full days staff's windows can fit.
  const days = React.useMemo(() => {
    const map = new Map<string, { key: string; label: string; blocks: MeetingBlock[]; fullDays: { startAt: number; endAt: number }[] }>();
    const day = (ms: number) => {
      const k = dayKeyOf(ms);
      if (!map.has(k)) map.set(k, { key: k, label: dayLabelOf(ms, dateLocale), blocks: [], fullDays: [] });
      return map.get(k)!;
    };
    if (isFullDay) for (const f of availability.fullDays ?? []) day(f.startAt).fullDays.push(f);
    else for (const b of availability.blocks) day(b.startAt).blocks.push(b);
    return Array.from(map.values());
  }, [availability.blocks, availability.fullDays, isFullDay, dateLocale]);
  const [dayKey, setDayKey] = React.useState<string | null>(null);
  const [blockStart, setBlockStart] = React.useState<number | null>(null);
  const [choice, setChoice] = React.useState<{ startAt: number; durationMinutes: 30 | 60 | 480 } | null>(null);

  const day = days.find(d => d.key === dayKey) ?? days[0];
  const block = day?.blocks.find(b => b.startAt === blockStart) ?? null;

  if (types.length === 0) {
    return <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>{rt('rg_ms_no_times')}</p>;
  }

  // The options inside the chosen block: the whole hour, plus each free half.
  const options: { startAt: number; durationMinutes: 30 | 60 | 480; text: string; enabled: boolean }[] = block ? [
    ...(block.halves.length === 2 ? [{ startAt: block.startAt, durationMinutes: 60 as const, text: rt('rg_ms_opt_hour', { from: timeOf(block.startAt), to: timeOf(block.endAt) }), enabled: block.hourFree }] : []),
    ...block.halves.map(h => ({ startAt: h.startAt, durationMinutes: 30 as const, text: rt('rg_ms_opt_half', { from: timeOf(h.startAt), to: timeOf(h.startAt + 30 * 60_000) }), enabled: h.free })),
  ] : [];

  const price = type && choice ? rateOf(type, choice.durationMinutes) : null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      <div>
        <div style={label}>{rt('rg_ms_step_format')}</div>
        <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
          {types.map(t => (
            <button key={t} type="button" style={chip(type === t)} onClick={() => { setType(t); setDayKey(null); setBlockStart(null); setChoice(null); }}>
              {typeLabel(t)}
            </button>
          ))}
        </div>
      </div>

      {days.length === 0 ? (
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
          {isFullDay ? rt('rg_ms_no_fulldays') : rt('rg_ms_no_times_format')}
        </p>
      ) : (
        <>
          <div>
            <div style={label}>{rt('rg_ms_step_day')}</div>
            <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
              {days.map(d => (
                <button key={d.key} type="button" style={chip(day?.key === d.key)} onClick={() => { setDayKey(d.key); setBlockStart(null); setChoice(null); }}>
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {isFullDay ? (
            <div>
              <div style={label}>{rt('rg_ms_step_fullday')}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {day?.fullDays.map(f => {
                  const p = rateOf('in_person', 480);
                  const active = choice?.startAt === f.startAt;
                  return (
                    <button
                      key={f.startAt} type="button" disabled={p === null}
                      onClick={() => setChoice({ startAt: f.startAt, durationMinutes: 480 })}
                      style={{ ...chip(active, p === null), borderRadius: 'var(--radius-lg)', display: 'flex', justifyContent: 'space-between', gap: 'var(--space-4)', textAlign: 'left' }}
                    >
                      <span>{rt('rg_ms_fullday_opt', { from: timeOf(f.startAt), to: timeOf(f.endAt) })}</span>
                      <strong>{p === null ? rt('rg_ms_not_offered') : inr(p)}</strong>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div>
              <div style={label}>{rt('rg_ms_step_slot')}</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))', gap: 'var(--space-3)' }}>
                {day?.blocks.map(b => {
                  const active = b.startAt === blockStart;
                  return (
                    <motion.button
                      key={b.startAt} type="button" whileHover={{ y: -2 }}
                      onClick={() => { setBlockStart(b.startAt); setChoice(null); }}
                      style={{
                        textAlign: 'left', cursor: 'pointer', padding: 'var(--space-3) var(--space-4)', borderRadius: 'var(--radius-lg)',
                        border: active ? '1px solid var(--gold-primary)' : '1px solid var(--border-subtle)',
                        background: active ? 'rgba(181,138,59,0.12)' : 'var(--surface)',
                      }}
                    >
                      <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-base)', color: 'var(--text-primary)' }}>{timeOf(b.startAt)} – {timeOf(b.endAt)}</div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: 2 }}>
                        {b.hourFree ? rt('rg_ms_hour_or_half') : rt('rg_ms_half_only')}
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {block && type && !isFullDay && (
        <div>
          <div style={label}>{rt('rg_ms_step_length')}</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            {options.map(o => {
              const p = rateOf(type, o.durationMinutes);
              const disabled = !o.enabled || p === null;
              const active = !!choice && choice.startAt === o.startAt && choice.durationMinutes === o.durationMinutes;
              return (
                <button
                  key={`${o.startAt}-${o.durationMinutes}`} type="button" disabled={disabled}
                  onClick={() => setChoice({ startAt: o.startAt, durationMinutes: o.durationMinutes })}
                  style={{ ...chip(active, disabled), borderRadius: 'var(--radius-lg)', display: 'flex', justifyContent: 'space-between', gap: 'var(--space-4)', textAlign: 'left' }}
                >
                  <span>{o.text}</span>
                  <strong>{p === null ? rt('rg_ms_not_offered') : !o.enabled ? rt('rg_ms_booked') : inr(p)}</strong>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {choice && type && price !== null && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-4)', flexWrap: 'wrap', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-subtle)' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-serif)', fontSize: 'var(--text-base)', color: 'var(--text-primary)' }}>
              {typeLabel(type)} · {lengthLabel(choice.durationMinutes)}
            </div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
              {dayLabelOf(choice.startAt, dateLocale)}, {timeOf(choice.startAt)} – {timeOf(choice.startAt + choice.durationMinutes * 60_000)}
            </div>
          </div>
          <motion.button
            className="btn btn-gold" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            onClick={() => onPick({ astrologerId, startAt: choice.startAt, durationMinutes: choice.durationMinutes, type, price })}
          >
            {rt('rg_ms_continue', { price: inr(price) })}
          </motion.button>
        </div>
      )}
    </div>
  );
}
