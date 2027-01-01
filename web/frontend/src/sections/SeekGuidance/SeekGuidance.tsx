import React from 'react';
import { motion } from 'framer-motion';
import { useAppContext, type Concern } from '../../context/AppContext';
import styles from './SeekGuidance.module.css';

interface CategoryCard {
  id: string;
  titleKey: string;
  sanskrit: string;
  descKey: string;
  ctaKey: string;
  size: 'large' | 'small';
  iconSvg: React.ReactNode;
  concern: Concern;
}

// Maps a concern card to its info page id (see data/guidanceInfo.ts and
// pages/GuidanceInfoPage) — each card now leads to a real explanation of
// that life area (governing planets, why it can feel stuck, remedies)
// instead of jumping straight to the Astrologers list. Vastu is the one
// exception: it has its own dedicated calculator, which is a more direct
// answer than a reading page.
const INFO_ID_BY_CONCERN: Partial<Record<NonNullable<Concern>, string>> = {
  'Marriage': 'marriage',
  'Career & Business': 'career',
  'Money & Finance': 'money',
  'Family': 'family',
  'Personal Growth': 'growth',
  'Spirituality': 'spirituality',
};

export default function SeekGuidance() {
  const { setPage, setSelectedId, t, tOr } = useAppContext();

  const handleCardClick = (concern: Concern) => {
    if (concern === 'Vastu') {
      setPage('vastu-calculator');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const infoId = concern && INFO_ID_BY_CONCERN[concern];
    if (!infoId) return;
    setSelectedId(infoId);
    setPage('guidance-info');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const CARDS: CategoryCard[] = [
    {
      id: 'marriage',
      titleKey: 'seek_card_marriage_title',
      sanskrit: 'विवाह',
      descKey: 'seek_card_marriage_desc',
      ctaKey: 'seek_card_marriage_cta',
      size: 'small',
      concern: 'Marriage',
      iconSvg: (
        <svg className={styles.icon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="2.200">
            <circle cx="8.500" cy="12" r="6" />
            <circle cx="15.500" cy="12" r="6" />
          </g>
        </svg>
      )
    },
    {
      id: 'career',
      titleKey: 'seek_card_career_title',
      sanskrit: 'जीविका',
      descKey: 'seek_card_career_desc',
      ctaKey: 'seek_card_career_cta',
      size: 'small',
      concern: 'Career & Business',
      iconSvg: (
        <svg className={styles.icon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M9 3h6a2 2 0 0 1 2 2v2h3a2 2 0 0 1 2 2v3.500H2V9a2 2 0 0 1 2-2h3V5a2 2 0 0 1 2-2zm0 2v2h6V5z" />
          <path d="M2 14h8v2h4v-2h8v5a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" />
        </svg>
      )
    },
    {
      id: 'money',
      titleKey: 'seek_card_money_title',
      sanskrit: 'लक्ष्मी',
      descKey: 'seek_card_money_desc',
      ctaKey: 'seek_card_money_cta',
      size: 'small',
      concern: 'Money & Finance',
      iconSvg: (
        <svg className={styles.icon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M3 15h4v6H3zM10 12h4v9h-4zM17 9h4v12h-4z" />
          <path d="M3 12 10 6l3 2.500 5-4.500" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M15.500 2.500H21V8z" />
        </svg>
      )
    },
    {
      id: 'family',
      titleKey: 'seek_card_family_title',
      sanskrit: 'कुटुंब',
      descKey: 'seek_card_family_desc',
      ctaKey: 'seek_card_family_cta',
      size: 'small',
      concern: 'Family',
      iconSvg: (
        <svg className={styles.icon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="7" r="3.200" />
          <circle cx="4.800" cy="9" r="2.400" />
          <circle cx="19.200" cy="9" r="2.400" />
          <path d="M7 20v-4a5 5 0 0 1 10 0v4z" />
          <path d="M1 19v-3a4 4 0 0 1 5.500-3.700A7 7 0 0 0 5.500 16v3zM23 19v-3a4 4 0 0 0-5.500-3.700 7 7 0 0 1 1 3.700v3z" />
        </svg>
      )
    },
    {
      id: 'growth',
      titleKey: 'seek_card_growth_title',
      sanskrit: 'विकास',
      descKey: 'seek_card_growth_desc',
      ctaKey: 'seek_card_growth_cta',
      size: 'small',
      concern: 'Personal Growth',
      iconSvg: (
        <svg className={styles.icon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M3 15h4v6H3zM10 12h4v9h-4zM17 9h4v12h-4z" />
          <path d="M3 12 10 6l3 2.500 5-4.500" fill="none" stroke="currentColor" strokeWidth="2" />
          <path d="M15.500 2.500H21V8z" />
        </svg>
      )
    },
    {
      id: 'spirituality',
      titleKey: 'seek_card_spirituality_title',
      sanskrit: 'मोक्ष',
      descKey: 'seek_card_spirituality_desc',
      ctaKey: 'seek_card_spirituality_cta',
      size: 'small',
      concern: 'Spirituality',
      iconSvg: (
        <svg className={styles.icon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 3c2.500 2.500 3.700 5.200 3.700 8S14.500 16 12 18c-2.500-2-3.700-4.200-3.700-7S9.500 5.500 12 3z" />
          <path d="M3.500 7c3 .500 5.200 2 6.300 4.500.8 2 .9 4.300.2 6.500-3-.400-5-1.800-6-4-.9-2-1.100-4.500-.5-7zM20.500 7c-3 .500-5.200 2-6.300 4.500-.8 2-.9 4.300-.2 6.500 3-.400 5-1.800 6-4 .9-2 1.100-4.500.5-7z" />
          <path d="M1 14.500c2.200-.300 4 .3 5.300 1.700 1 1 2 1.800 3.700 2.300-2 1.500-4.200 1.800-6 .9S1.300 16.800 1 14.500zM23 14.500c-2.200-.300-4 .3-5.300 1.700-1 1-2 1.800-3.7 2.300 2 1.500 4.200 1.800 6 .9s2.700-2.600 3-4.900z" />
        </svg>
      )
    },
    {
      id: 'vastu',
      titleKey: 'seek_card_vastu_title',
      sanskrit: 'वास्तु',
      descKey: 'seek_card_vastu_desc',
      ctaKey: 'seek_card_vastu_cta',
      size: 'large',
      concern: 'Vastu',
      iconSvg: (
        <svg className={styles.icon} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeWidth="1">
            <rect x="3" y="3" width="18" height="18" />
            <path d="M12 1 23 12 12 23 1 12zM3 3l18 18M21 3 3 21M12 3v18M3 12h18" />
            <circle cx="12" cy="12" r="5" />
          </g>
          <circle cx="12" cy="12" r="1.800" />
        </svg>
      )
    }
  ];

  return (
    <section className={styles.section} id="seek-guidance">
      <div className="section-container">
        {/* Section Header */}
        <motion.div
          className="section-header-split"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="header-left">
            <span className="section-eyebrow-gold">{t('seek_eyebrow')}</span>
            <h2 className="section-title-serif">{t('seek_title')}</h2>
            <p className="section-desc-sans">
              {t('seek_desc')}
            </p>
          </div>
        </motion.div>

        {/* Asymmetrical grid layout - 3 balanced columns */}
        <div className={styles.cardsGrid}>
          {CARDS.map((card, i) => (
            <motion.div
              key={card.id}
              className={`${styles.card} ${styles[card.size]}`}
              style={{
                '--art': `url('/images/seek-cards/${card.id}.png')`,
                '--art-dark': `url('/images/seek-cards/${card.id}-dark.png')`,
              } as React.CSSProperties}
              onClick={() => handleCardClick(card.concern)}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.55 }}
            >
              {/* Background Sacred Geometry Mandala */}
              <div className={styles.cardBgPattern}>
                <svg width="100%" height="100%" viewBox="0 0 100 100" fill="none" opacity="0.06">
                  <circle cx="50" cy="50" r="40" stroke="currentColor" strokeWidth="0.5" />
                  <circle cx="50" cy="50" r="30" stroke="currentColor" strokeWidth="0.5" />
                  <line x1="10" y1="50" x2="90" y2="50" stroke="currentColor" strokeWidth="0.5" />
                  <line x1="50" y1="10" x2="50" y2="90" stroke="currentColor" strokeWidth="0.5" />
                </svg>
              </div>

              <div className={styles.cardHeader}>
                <span className={styles.iconRing}>{card.iconSvg}</span>
                <div>
                  <h3 className={styles.cardTitle}>{t(card.titleKey)}</h3>
                  <span className={styles.divider} aria-hidden="true" />
                </div>
              </div>
              <p className={styles.cardDesc}>{t(card.descKey)}</p>
              
              <span className={styles.cardCta}>{tOr(card.ctaKey, 'seek_card_cta')}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
