import React from 'react';

// Illustrated line-art symbols for the four flagship report cards (Career,
// Love, Marriage, Premium Kundli). Each is a self-contained 120×120 SVG with
// its own palette — they match the design mockup rather than the per-report
// admin colour, so they stay readable on the dark card.

interface ArtProps { size?: number; className?: string }

const GOLD = '#D9A441';
const GOLD_SOFT = '#F0C36A';
const ROSE = '#EE7B8B';
const TEAL = '#2BD4C2';

function Sparkle({ x, y, s = 6, color }: { x: number; y: number; s?: number; color: string }) {
  const d = `M0 ${-s} Q${s * 0.15} ${-s * 0.15} ${s} 0 Q${s * 0.15} ${s * 0.15} 0 ${s} Q${-s * 0.15} ${s * 0.15} ${-s} 0 Q${-s * 0.15} ${-s * 0.15} 0 ${-s}Z`;
  return <path d={d} transform={`translate(${x} ${y})`} stroke={color} strokeWidth="1" fill="none" strokeLinejoin="round" />;
}

const svgBase = {
  viewBox: '0 0 120 120',
  fill: 'none',
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
};

/** Career — ringed planet inside a dashed orbit with two nodes. */
export function CareerArt({ size = 96, className }: ArtProps) {
  return (
    <svg {...svgBase} width={size} height={size} className={className}>
      <defs>
        <clipPath id="reportart-sat-clip"><circle cx="0" cy="0" r="21" /></clipPath>
      </defs>
      {/* dashed orbit + nodes */}
      <circle cx="60" cy="60" r="51" stroke={GOLD} strokeWidth="0.9" strokeDasharray="2 4" opacity="0.8" />
      <circle cx="13.8" cy="38.4" r="4.2" stroke={GOLD} strokeWidth="1.1" />
      <circle cx="99" cy="92.8" r="4.2" stroke={GOLD} strokeWidth="1.1" />
      <circle cx="51" cy="110.3" r="2.2" fill={GOLD_SOFT} />
      <Sparkle x={99} y={17} s={7} color={GOLD_SOFT} />

      <g transform="translate(60 60) rotate(-22)">
        {/* ring, far side — stops at the planet's edge instead of being
            painted over, so the planet needs no opaque fill (works on any
            card background, light or dark) */}
        <path d="M-47 0 A47 13 0 0 1 -20 -11.8 M20 -11.8 A47 13 0 0 1 47 0" stroke={GOLD} strokeWidth="1.3" />
        <path d="M-38 0 A38 10.5 0 0 1 -19 -9.1 M19 -9.1 A38 10.5 0 0 1 38 0" stroke={GOLD} strokeWidth="1" opacity="0.8" />
        {/* planet */}
        <circle r="21" fill={GOLD} fillOpacity="0.14" stroke={GOLD_SOFT} strokeWidth="1.3" />
        <g clipPath="url(#reportart-sat-clip)" stroke={GOLD} strokeWidth="0.9" opacity="0.85">
          <path d="M-22 -9 Q0 -4 22 -9" />
          <path d="M-22 -1 Q0 4 22 -1" />
          <path d="M-22 8 Q0 13 22 8" />
        </g>
        {/* ring, near side */}
        <path d="M-47 0 A47 13 0 0 0 47 0" stroke={GOLD_SOFT} strokeWidth="1.5" />
        <path d="M-38 0 A38 10.5 0 0 0 38 0" stroke={GOLD} strokeWidth="1" opacity="0.8" />
      </g>
    </svg>
  );
}

/** Love — a heart standing in for the circle of the Venus (♀) symbol. */
export function LoveArt({ size = 96, className }: ArtProps) {
  const heart = 'M60 74 C34 58 22 44 22 31 C22 20 30 13 40 13 C49 13 56 18 60 25 C64 18 71 13 80 13 C90 13 98 20 98 31 C98 44 86 58 60 74 Z';
  return (
    <svg {...svgBase} width={size} height={size} className={className} strokeWidth="2" stroke={ROSE}>
      <path d={heart} />
      <path d="M31 31 Q31 23 39 21" strokeWidth="1.2" opacity="0.7" />
      <path d={heart} transform="translate(60 40) scale(0.38) translate(-60 -43)" strokeWidth="3.6" />
      <path d="M60 74 V108" />
      <path d="M45 92 H75" />
      <Sparkle x={104} y={12} s={6} color={ROSE} />
      <Sparkle x={16} y={84} s={7} color={ROSE} />
      <circle cx="11" cy="48" r="2" fill={ROSE} stroke="none" />
      <circle cx="109" cy="40" r="1.6" fill={ROSE} stroke="none" />
      <circle cx="98" cy="84" r="1.6" fill={ROSE} stroke="none" />
    </svg>
  );
}

// Points of an {8/3} star polygon — the interlaced octagram at the mandala's heart.
const OCTAGRAM = Array.from({ length: 8 }, (_, i) => {
  const a = ((i * 135 - 90) * Math.PI) / 180;
  return `${(60 + 27 * Math.cos(a)).toFixed(2)} ${(60 + 27 * Math.sin(a)).toFixed(2)}`;
});

/** Marriage — eight-petal teal mandala around a gold octagram. */
export function MarriageArt({ size = 96, className }: ArtProps) {
  return (
    <svg {...svgBase} width={size} height={size} className={className}>
      <g transform="translate(60 60)" stroke={TEAL} strokeWidth="1.4">
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d="M0 -57 C9 -50 9 -42 0 -36 C-9 -42 -9 -50 0 -57 Z" transform={`rotate(${i * 45})`} />
        ))}
        <circle r="35" />
        <circle r="31" strokeWidth="0.9" opacity="0.8" />
      </g>
      <g stroke={GOLD} strokeWidth="1.1">
        <path d={`M${OCTAGRAM.join(' L')} Z`} />
        <circle cx="60" cy="60" r="27" strokeWidth="0.8" opacity="0.6" />
        <circle cx="60" cy="60" r="8" />
        <circle cx="60" cy="60" r="2.5" fill={GOLD_SOFT} stroke="none" />
      </g>
    </svg>
  );
}

// Text-presentation selector so browsers draw these as glyphs, not emoji.
const T = '︎';
const KUNDLI_GLYPHS: Array<[string, number, number]> = [
  [`♉${T}`, 28, 31], [`♓${T}`, 92, 31],
  [`♊${T}`, 24, 61], [`♀${T}`, 96, 61],
  [`☊${T}`, 60, 40], [`♂${T}`, 60, 86],
  [`♌${T}`, 28, 93], [`♅${T}`, 92, 93],
];

/** Premium Kundli — North Indian chart with planetary glyphs in the houses. */
export function KundliArt({ size = 96, className }: ArtProps) {
  return (
    <svg {...svgBase} width={size} height={size} className={className} stroke={GOLD} strokeWidth="1.3">
      <rect x="10" y="10" width="100" height="100" />
      <rect x="14" y="14" width="92" height="92" strokeWidth="0.9" opacity="0.9" />
      <path d="M14 14 L106 106 M106 14 L14 106" strokeWidth="1" />
      <path d="M60 14 L106 60 L60 106 L14 60 Z" strokeWidth="1" />
      <g fill={GOLD_SOFT} stroke="none" fontSize="9.5" textAnchor="middle" dominantBaseline="central" fontFamily="'Segoe UI Symbol','Noto Sans Symbols','DejaVu Sans',sans-serif">
        {KUNDLI_GLYPHS.map(([g, x, y]) => <text key={`${x}-${y}`} x={x} y={y}>{g}</text>)}
      </g>
    </svg>
  );
}

/** Seeded default emoji → illustrated art. Anything else renders as before. */
export const REPORT_ART: Record<string, { Art: (p: ArtProps) => React.ReactElement; glow: string }> = {
  '🪐': { Art: CareerArt, glow: 'rgba(217, 164, 65, 0.45)' },
  '💫': { Art: LoveArt, glow: 'rgba(238, 123, 139, 0.45)' },
  '✨': { Art: MarriageArt, glow: 'rgba(43, 212, 194, 0.45)' },
  '🌙': { Art: KundliArt, glow: 'rgba(217, 164, 65, 0.35)' },
};
