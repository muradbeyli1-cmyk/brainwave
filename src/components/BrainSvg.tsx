import { useId, type CSSProperties } from 'react';
import { REGIONS, RegionId } from '../data/problems';
import { Analysis, STATUS_META } from '../lib/scoring';

interface Props {
  analysis: Analysis;
  revealed?: boolean;
  selected?: RegionId | null;
  onSelect?: (id: RegionId) => void;
  light?: boolean; // raport üçün açıq fon
  labels?: boolean;
}

const OUTLINE =
  'M 62 205 C 50 130 120 52 250 46 C 380 40 490 80 515 165 C 528 215 505 262 465 276 C 430 286 400 282 375 292 C 350 302 335 320 300 322 C 265 324 250 300 225 292 C 190 288 150 292 120 272 C 85 250 66 235 62 205 Z';

const CORTEX: { id: RegionId; d: string; label: [number, number] }[] = [
  { id: 'prefrontal', d: 'M0 0 L205 0 L200 120 L215 240 L215 400 L0 400 Z', label: [130, 190] },
  { id: 'motor', d: 'M205 0 L290 0 L285 110 L300 227 L215 240 L200 120 Z', label: [243, 85] },
  { id: 'parietal', d: 'M290 0 L415 0 L405 120 L385 217 L300 227 L285 110 Z', label: [352, 75] },
  { id: 'occipital', d: 'M415 0 L600 0 L600 400 L395 400 L385 217 L405 120 Z', label: [472, 160] },
  { id: 'temporal', d: 'M215 240 L300 227 L385 217 L395 400 L215 400 Z', label: [335, 247] },
];

const DEEP: { id: RegionId; d: string; label: [number, number] }[] = [
  { id: 'acc', d: 'M 225 145 Q 300 80 385 145 Q 300 115 225 145 Z', label: [305, 112] },
  { id: 'basal', d: 'M 262 178 a 38 22 0 1 0 76 0 a 38 22 0 1 0 -76 0', label: [300, 181] },
  {
    id: 'hippocampus',
    d: 'M 268 276 C 285 256 330 256 352 276 C 358 284 346 288 338 282 C 318 268 292 270 278 286 C 268 292 262 282 268 276 Z',
    label: [310, 304],
  },
  { id: 'amygdala', d: 'M 233 266 a 13 13 0 1 0 26 0 a 13 13 0 1 0 -26 0', label: [246, 291] },
];

const CEREBELLUM =
  'M 380 300 C 400 290 450 292 490 282 C 506 300 492 336 442 346 C 402 353 374 336 380 300 Z';
const BRAINSTEM = 'M 328 308 C 334 332 338 362 340 398 L 374 398 C 374 362 372 334 380 304 Z';

const GYRI = [
  'M 80 150 C 110 120 140 160 170 125 S 200 90 215 70',
  'M 100 230 C 130 200 160 240 195 205',
  'M 240 50 C 255 90 235 120 262 150 S 290 200 270 225',
  'M 330 55 C 345 100 320 130 350 160 S 380 190 365 215',
  'M 420 70 C 440 110 420 140 450 170 S 490 200 480 240',
  'M 215 242 C 270 228 310 250 350 230 S 400 222 440 240',
  'M 240 288 C 280 272 320 302 360 286',
  'M 470 110 C 490 140 470 170 500 190',
  'M 150 262 C 180 250 195 270 215 262',
  'M 130 110 C 150 90 175 100 190 80',
];

const FOLDS = [
  'M 392 306 C 425 298 465 302 486 294',
  'M 396 320 C 430 312 470 316 492 306',
  'M 404 334 C 435 328 466 330 484 322',
];

export default function BrainSvg({ analysis, revealed = true, selected, onSelect, light, labels = true }: Props) {
  const uid = useId().replace(/:/g, '');
  const clipId = `clip-${uid}`;
  const shadeId = `shade-${uid}`;

  const colorOf = (id: RegionId) => (revealed ? STATUS_META[analysis.regions[id].status].color : light ? '#cbd5e1' : '#334155');
  const classOf = (id: RegionId) =>
    revealed && analysis.regions[id].status === 'high' ? 'region-high' : '';

  const common = (id: RegionId) => ({
    onClick: () => onSelect?.(id),
    style: { cursor: onSelect ? 'pointer' : 'default', transition: 'fill 1.2s ease' } as CSSProperties,
    className: classOf(id),
  });

  const stroke = light ? '#ffffff' : '#0b1220';
  const textStyle: CSSProperties = {
    fontSize: 11,
    fontWeight: 700,
    fill: '#fff',
    paintOrder: 'stroke',
    stroke: 'rgba(0,0,0,0.45)',
    strokeWidth: 2.5,
    pointerEvents: 'none',
    letterSpacing: 0.3,
  };

  const selStroke = (id: RegionId) =>
    selected === id ? { stroke: '#ffffff', strokeWidth: 3.5 } : {};

  return (
    <svg viewBox="0 0 600 420" className="h-full w-full" role="img" aria-label="Beyin xəritəsi">
      <defs>
        <clipPath id={clipId}>
          <path d={OUTLINE} />
        </clipPath>
        <radialGradient id={shadeId} cx="45%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="60%" stopColor="#fff" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.35" />
        </radialGradient>
        <linearGradient id={`scan-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0" />
          <stop offset="85%" stopColor="#22d3ee" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#a5f3fc" stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* Beyin gövdəsi */}
      <path
        d={BRAINSTEM}
        fill={colorOf('brainstem')}
        stroke={stroke}
        strokeWidth={2}
        {...common('brainstem')}
        {...selStroke('brainstem')}
        fillOpacity={0.92}
      >
        <title>{REGIONS.brainstem.name}</title>
      </path>
      {/* Beyincik */}
      <path
        d={CEREBELLUM}
        fill={colorOf('cerebellum')}
        stroke={stroke}
        strokeWidth={2}
        {...common('cerebellum')}
        {...selStroke('cerebellum')}
        fillOpacity={0.92}
      >
        <title>{REGIONS.cerebellum.name}</title>
      </path>
      {FOLDS.map((d) => (
        <path key={d} d={d} fill="none" stroke="#fff" strokeOpacity={0.35} strokeWidth={1.4} pointerEvents="none" />
      ))}

      {/* Böyük beyin pulları */}
      <g clipPath={`url(#${clipId})`}>
        {CORTEX.map((c) => (
          <path
            key={c.id}
            d={c.d}
            fill={colorOf(c.id)}
            fillOpacity={0.9}
            stroke={stroke}
            strokeWidth={2.5}
            {...common(c.id)}
            {...selStroke(c.id)}
          >
            <title>{REGIONS[c.id].name}</title>
          </path>
        ))}
        {GYRI.map((d) => (
          <path key={d} d={d} fill="none" stroke="#fff" strokeOpacity={0.3} strokeWidth={2} strokeLinecap="round" pointerEvents="none" />
        ))}
        <rect x="0" y="0" width="600" height="420" fill={`url(#${shadeId})`} pointerEvents="none" />
      </g>
      <path d={OUTLINE} fill="none" stroke={light ? '#334155' : '#e2e8f0'} strokeOpacity={light ? 0.7 : 0.55} strokeWidth={2.5} pointerEvents="none" />

      {/* Dərin strukturlar */}
      {DEEP.map((d) => (
        <path
          key={d.id}
          d={d.d}
          fill={colorOf(d.id)}
          fillOpacity={1}
          stroke="#ffffff"
          strokeWidth={selected === d.id ? 3.5 : 1.8}
          strokeDasharray={selected === d.id ? undefined : '4 3'}
          {...common(d.id)}
        >
          <title>{REGIONS[d.id].name}</title>
        </path>
      ))}

      {labels && (
        <g>
          {CORTEX.map((c) => (
            <text key={c.id} x={c.label[0]} y={c.label[1]} textAnchor="middle" style={textStyle}>
              {REGIONS[c.id].short}
            </text>
          ))}
          {DEEP.map((d) => (
            <text key={d.id} x={d.label[0]} y={d.label[1]} textAnchor="middle" style={{ ...textStyle, fontSize: 9.5 }}>
              {REGIONS[d.id].short}
            </text>
          ))}
          <text x={437} y={322} textAnchor="middle" style={textStyle}>
            Beyincik
          </text>
          <text x={357} y={372} textAnchor="middle" style={{ ...textStyle, fontSize: 9.5 }}>
            Gövdə
          </text>
        </g>
      )}

      {/* Skan xətti */}
      {!revealed && (
        <g pointerEvents="none">
          <rect className="scan-line" x="30" y="-60" width="540" height="60" fill={`url(#scan-${uid})`} />
        </g>
      )}
    </svg>
  );
}
