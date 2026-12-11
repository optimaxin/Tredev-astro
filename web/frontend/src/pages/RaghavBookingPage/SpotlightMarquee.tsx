import styles from './SpotlightMarquee.module.css';

// Infinitely looping, horizontally sliding photo strip. The list is repeated
// until one "half" is wide enough to fill any screen, then the whole track is
// rendered twice and animated by exactly -50% — so the loop point is
// invisible. The second half is aria-hidden (pure visual duplicate).
const MIN_ITEMS_PER_HALF = 8;
const SECONDS_PER_PHOTO = 5;

export default function SpotlightMarquee({ urls }: { urls: string[] }) {
  if (urls.length === 0) return null;

  const half: string[] = [];
  while (half.length < Math.max(MIN_ITEMS_PER_HALF, urls.length)) half.push(...urls);

  const duration = half.length * SECONDS_PER_PHOTO;

  return (
    <div className={styles.viewport}>
      <div className={styles.track} style={{ ['--spotlight-duration' as string]: `${duration}s` }}>
        {[0, 1].map(copy => (
          <div key={copy} style={{ display: 'flex' }} aria-hidden={copy === 1 ? true : undefined}>
            {half.map((url, i) => (
              <div key={`${copy}-${i}`} className={styles.item}>
                <img src={url} alt="" loading="lazy" draggable={false} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
