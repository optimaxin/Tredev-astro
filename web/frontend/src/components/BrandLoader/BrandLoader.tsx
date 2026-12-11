import { useEffect, useState } from 'react';
import styles from './BrandLoader.module.css';

// TredevaAstro's own loader: the logo at the centre of two counter-rotating
// rings with three small "planets" in orbit. Used everywhere the site waits
// on code or data so loading always looks like the same product.
//
//  page    — fills the content area (route/code-split loads, page data)
//  screen  — covers the viewport (first paint while a saved session restores)
//  inline  — compact, no caption (inside cards, panels, lists)

const DEFAULT_MESSAGES = [
  'Aligning the planets…',
  'Reading your sky…',
  'Consulting the stars…',
];

interface Props {
  variant?: 'page' | 'screen' | 'inline';
  /** A single caption. If omitted, page/screen cycle through astrology-themed lines. */
  label?: string;
}

export default function BrandLoader({ variant = 'page', label }: Props) {
  const [i, setI] = useState(0);
  const cycling = !label && variant !== 'inline';

  useEffect(() => {
    if (!cycling) return;
    const id = window.setInterval(() => setI(n => (n + 1) % DEFAULT_MESSAGES.length), 2200);
    return () => window.clearInterval(id);
  }, [cycling]);

  const caption = label ?? (variant === 'inline' ? undefined : DEFAULT_MESSAGES[i]);

  return (
    <div
      className={`${styles.wrap} ${styles[variant]}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className={styles.orbit} aria-hidden="true">
        <span className={styles.ringOuter} />
        <span className={styles.ringInner} />
        <span className={`${styles.planet} ${styles.p1}`} />
        <span className={`${styles.planet} ${styles.p2}`} />
        <span className={`${styles.planet} ${styles.p3}`} />
        <img className={styles.logo} src="/logo.png" alt="" draggable={false} />
      </div>
      {caption ? <p className={styles.caption}>{caption}</p> : <span className={styles.srOnly}>Loading</span>}
    </div>
  );
}
