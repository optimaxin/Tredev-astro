// Mode (Normal/Urgent) x Duration (30 Min/1 Hour) pricing for the consultation
// cards, shown while no real astrologer account is Featured. Once one is,
// cards show real slot prices from the backend instead.

export const MODE_OPTIONS = ['Normal', 'Urgent'] as const;
export type Mode = (typeof MODE_OPTIONS)[number];

export const DURATION_OPTIONS = ['30 Min', '1 Hour'] as const;
export type Duration = (typeof DURATION_OPTIONS)[number];

// PLACEHOLDER PRICES (₹) — replace with Raghav's real rates. One entry per
// card that has selectable pills; edit the numbers here, nothing else.
export const PRICE_TABLE: Partial<Record<'chat' | 'voice' | 'video' | 'in_person', Record<Mode, Record<Duration, number>>>> = {
  chat:  { Normal: { '30 Min': 25, '1 Hour': 50 }, Urgent: { '30 Min': 40, '1 Hour': 75 } },
  voice: { Normal: { '30 Min': 25, '1 Hour': 50 }, Urgent: { '30 Min': 40, '1 Hour': 75 } },
  video: { Normal: { '30 Min': 35, '1 Hour': 70 }, Urgent: { '30 Min': 55, '1 Hour': 105 } },
};

// The "Mode: Normal | Urgent" / "Duration: 30 Min | 1 Hour" pill toggles.
export function PillGroup<T extends string>({
  label, options, value, onChange, display,
}: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void; display?: (v: T) => string }) {
  return (
    <div>
      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginBottom: 'var(--space-2)' }}>{label}:</div>
      <div role="radiogroup" aria-label={label} style={{ display: 'inline-flex', border: '1px solid var(--gold-primary)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
        {options.map(o => {
          const active = o === value;
          return (
            <button
              key={o} role="radio" aria-checked={active} onClick={() => onChange(o)}
              style={{
                fontSize: '12px', fontWeight: 600, padding: '6px 16px', border: 'none', cursor: 'pointer',
                background: active ? 'var(--gold-primary)' : 'transparent', color: active ? '#fff' : 'var(--text-secondary)',
              }}
            >
              {display ? display(o) : o}
            </button>
          );
        })}
      </div>
    </div>
  );
}
