import { EegProfile } from '../data/problems';

export type BandKey = 'delta' | 'theta' | 'alpha' | 'beta' | 'gamma';

export interface Band {
  key: BandKey;
  name: string;
  greek: string;
  range: string;
  color: string;
  freqs: [number, number];
  center: number;
  width: number;
  meaning: string;
}

export const BANDS: Band[] = [
  { key: 'delta', name: 'Delta', greek: 'δ', range: '0.5–4 Hz', color: '#a78bfa', freqs: [1.5, 3.2], center: 2, width: 2, meaning: 'dərin yuxu, bərpa' },
  { key: 'theta', name: 'Teta', greek: 'θ', range: '4–8 Hz', color: '#38bdf8', freqs: [5.2, 7], center: 6, width: 2, meaning: 'dərin relaksasiya, meditasiya' },
  { key: 'alpha', name: 'Alfa', greek: 'α', range: '8–13 Hz', color: '#34d399', freqs: [9.4, 11.6], center: 10, width: 2.5, meaning: 'sakit oyaqlıq, rahatlıq' },
  { key: 'beta', name: 'Beta', greek: 'β', range: '13–30 Hz', color: '#fbbf24', freqs: [17, 24], center: 18, width: 6, meaning: 'aktiv düşüncə, diqqət, gərginlik' },
  { key: 'gamma', name: 'Qamma', greek: 'γ', range: '30–45 Hz', color: '#f472b6', freqs: [34, 41], center: 36, width: 10, meaning: 'yüksək koqnitiv inteqrasiya' },
];

export const SESSION_SECONDS = 15 * 60;

export interface Phase {
  from: number;
  to: number;
  title: string;
  sub: string;
}

export const PHASES: Phase[] = [
  { from: 0, to: 0.2, title: 'Sakitləşmə', sub: 'Beta → Alfa (16 → 10 Hz)' },
  { from: 0.2, to: 2 / 3, title: 'Dərin relaksasiya', sub: 'Alfa → Teta (10 → 6 Hz)' },
  { from: 2 / 3, to: 0.9, title: 'Fokus və dayanıqlıq', sub: 'Teta → Alfa (6 → 10 Hz)' },
  { from: 0.9, to: 1, title: 'Yumşaq oyanış', sub: 'Alfa → Beta (10 → 14 Hz)' },
];

export function phaseAt(p: number): Phase {
  return PHASES.find((ph) => p >= ph.from && p < ph.to) ?? PHASES[PHASES.length - 1];
}

/** Binaural fərq tezliyi (Hz) seansın gedişatına görə */
export function beatAt(p: number): number {
  if (p < 0.2) return 16 - (6 * p) / 0.2;
  if (p < 2 / 3) return 10 - (4 * (p - 0.2)) / (2 / 3 - 0.2);
  if (p < 0.9) return 6 + (4 * (p - 2 / 3)) / (0.9 - 2 / 3);
  return 10 + (4 * (p - 0.9)) / 0.1;
}

const BASE: Record<BandKey, number> = { delta: 0.22, theta: 0.3, alpha: 0.45, beta: 0.32, gamma: 0.12 };

/** Hədəf amplitudlar: binaural ritmə uyğunlaşma + sorğu nəticəsinə görə profil meyli */
export function targetAmps(p: number, profile: EegProfile, severity: number): Record<BandKey, number> {
  const beat = beatAt(p);
  const out = {} as Record<BandKey, number>;
  for (const b of BANDS) {
    const d = (beat - b.center) / b.width;
    out[b.key] = BASE[b.key] + 0.65 * Math.exp(-d * d);
  }
  const s = severity;
  if (profile === 'hyper') {
    out.beta *= 1 + 0.7 * s;
    out.gamma *= 1 + 0.4 * s;
    out.alpha *= 1 - 0.35 * s;
  } else if (profile === 'slow') {
    out.theta *= 1 + 0.7 * s;
    out.delta *= 1 + 0.3 * s;
    out.alpha *= 1 - 0.3 * s;
    out.beta *= 1 - 0.2 * s;
  } else {
    out.alpha *= 1 - 0.15 * s;
    out.beta *= 1 + 0.15 * s;
    out.theta *= 1 + 0.1 * s;
  }
  return out;
}

export const SAMPLE_RATE = 200;
export const WINDOW_SECONDS = 5;
export const WINDOW_SAMPLES = SAMPLE_RATE * WINDOW_SECONDS;

const PHASE_OFFSETS = BANDS.map((_, i) => [i * 1.7 + 0.3, i * 2.9 + 1.1] as [number, number]);

export function genSample(t: number, amps: Record<BandKey, number>): number[] {
  const bands = BANDS.map((b, i) => {
    const [p1, p2] = PHASE_OFFSETS[i];
    let a = amps[b.key];
    if (b.key === 'alpha') a *= 0.82 + 0.18 * Math.sin(2 * Math.PI * 0.18 * t); // alfa "iynələri"
    const v =
      0.7 * Math.sin(2 * Math.PI * b.freqs[0] * t + p1) +
      0.5 * Math.sin(2 * Math.PI * b.freqs[1] * t + p2) +
      (Math.random() - 0.5) * 0.18;
    return a * v;
  });
  const comp =
    bands[0] * 0.9 + bands[1] * 0.8 + bands[2] * 0.75 + bands[3] * 0.5 + bands[4] * 0.3 + (Math.random() - 0.5) * 0.12;
  return [comp, ...bands];
}
