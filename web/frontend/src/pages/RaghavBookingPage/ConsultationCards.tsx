import React from 'react';
import { CheckCircleIcon } from '../../components/Icons/Icons';
import type { IconProps } from '../../components/Icons/Icons';
import type { MeetingType } from '../../services/astrologerService';
import { PillGroup, MODE_OPTIONS, DURATION_OPTIONS, PRICE_TABLE } from './RaghavPricingOptions';
import type { Mode, Duration } from './RaghavPricingOptions';
import styles from './ConsultationCards.module.css';

export interface PickedOption { mode: string; duration: string; price: number }

export interface ConsultationCard {
  type: MeetingType;
  Icon: React.ComponentType<IconProps>;
  info: { title: string; description: string; includes: string[] };
  // Empty when no price is set yet — the card then reads "On request".
  prices: { label: string; price: number }[];
  footerNote: string;
  buttonLabel: string;
  // Placeholder mode only: Mode/Duration pills priced from PRICE_TABLE.
  selectable?: boolean;
  onBook: (sel?: PickedOption) => void;
}

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

function Card({ type, Icon, info, prices, footerNote, buttonLabel, selectable, onBook }: ConsultationCard) {
  const [mode, setMode] = React.useState<Mode>('Normal');
  const [duration, setDuration] = React.useState<Duration>('30 Min');
  const table = selectable ? PRICE_TABLE[type] : undefined;
  const picked = table ? { mode, duration, price: table[mode][duration] } : undefined;
  const tiles = picked ? [{ label: picked.duration, price: picked.price }] : prices;

  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <span className={styles.icon}><Icon size={22} /></span>
        <h4 className={styles.title}>{info.title}</h4>
      </div>
      <p className={styles.description}>{info.description}</p>
      {table && (
        <div className={styles.options}>
          <PillGroup label="Mode" options={MODE_OPTIONS} value={mode} onChange={setMode} />
          <PillGroup label="Duration" options={DURATION_OPTIONS} value={duration} onChange={setDuration} />
        </div>
      )}
      <div className={styles.prices}>
        {tiles.length > 0 ? tiles.map(t => (
          <div key={t.label} className={styles.priceTile}>
            <span className={styles.priceLabel}>{t.label}</span>
            <span className={styles.price}>{inr(t.price)}</span>
          </div>
        )) : (
          <div className={styles.priceTile}>
            <span className={styles.priceLabel}>Price</span>
            <span className={styles.price}>On request</span>
          </div>
        )}
      </div>
      <ul className={styles.includes}>
        {info.includes.map(item => (
          <li key={item}><CheckCircleIcon size={16} />{item}</li>
        ))}
      </ul>
      <p className={styles.note}>{footerNote}</p>
      <button type="button" className={`btn btn-gold ${styles.button}`} onClick={() => onBook(picked)}>
        {buttonLabel}
      </button>
    </article>
  );
}

export default function ConsultationCards({ cards }: { cards: ConsultationCard[] }) {
  return (
    <div className={styles.grid}>
      {cards.map(c => <Card key={c.type} {...c} />)}
    </div>
  );
}
