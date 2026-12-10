import { Problem, REGION_ORDER, RegionId } from '../data/problems';

export type Status = 'none' | 'mild' | 'high';

export const STATUS_META: Record<
  Status,
  { label: string; color: string; soft: string; text: string; desc: string }
> = {
  none: {
    label: 'Problem yoxdur',
    color: '#3b82f6',
    soft: '#dbeafe',
    text: '#1d4ed8',
    desc: 'Bu sahə üzrə narahatedici göstərici müəyyən edilməyib',
  },
  mild: {
    label: 'Az problem',
    color: '#22c55e',
    soft: '#dcfce7',
    text: '#15803d',
    desc: 'Yüngül və ya mərhələli gərginlik əlamətləri var',
  },
  high: {
    label: 'Problem var',
    color: '#ef4444',
    soft: '#fee2e2',
    text: '#b91c1c',
    desc: 'Bu sahə ilə bağlı simptomlar aydın şəkildə ifadə olunub',
  },
};

export const MILD_THRESHOLD = 0.3;
export const HIGH_THRESHOLD = 0.6;

export function statusOf(score: number): Status {
  if (score >= HIGH_THRESHOLD) return 'high';
  if (score >= MILD_THRESHOLD) return 'mild';
  return 'none';
}

export interface RegionResult {
  id: RegionId;
  score: number; // 0..1
  status: Status;
  assessed: boolean;
  linked: { index: number; value: number }[];
}

export interface SeverityLevel {
  key: 'minimal' | 'mild' | 'moderate' | 'severe';
  label: string;
  color: string;
  soft: string;
  summary: string;
}

export interface Analysis {
  total: number; // 0..1
  raw: number;
  max: number;
  level: SeverityLevel;
  regions: Record<RegionId, RegionResult>;
  counts: Record<Status, number>;
  critical: boolean;
}

export function levelOf(total: number): SeverityLevel {
  if (total < 0.25)
    return {
      key: 'minimal',
      label: 'Minimal',
      color: '#2563eb',
      soft: '#dbeafe',
      summary: 'Seçdiyiniz problem üzrə əhəmiyyətli simptom müəyyən edilməyib.',
    };
  if (total < 0.45)
    return {
      key: 'mild',
      label: 'Yüngül',
      color: '#16a34a',
      soft: '#dcfce7',
      summary: 'Yüngül dərəcəli əlamətlər var; öz-özünə kömək üsulları və müşahidə tövsiyə olunur.',
    };
  if (total < 0.65)
    return {
      key: 'moderate',
      label: 'Orta',
      color: '#d97706',
      soft: '#fef3c7',
      summary: 'Orta dərəcəli simptomlar var və gündəlik həyata təsir göstərə bilər; mütəxəssislə məsləhətləşmək məqsədəuyğundur.',
    };
  return {
    key: 'severe',
    label: 'Yüksək',
    color: '#dc2626',
    soft: '#fee2e2',
    summary: 'Simptomlar ifadəli şəkildə yüksəkdir; mütəxəssisə yaxın vaxtda müraciət etmək tövsiyə olunur.',
  };
}

export function analyze(problem: Problem, answers: number[]): Analysis {
  const raw = answers.reduce((a, b) => a + b, 0);
  const max = problem.questions.length * 4;
  const total = raw / max;

  const regions = {} as Record<RegionId, RegionResult>;
  for (const id of REGION_ORDER) {
    const linked: { index: number; value: number }[] = [];
    problem.questions.forEach((qq, i) => {
      if (qq.regions.includes(id)) linked.push({ index: i, value: answers[i] ?? 0 });
    });
    const assessed = linked.length > 0;
    const score = assessed ? linked.reduce((a, b) => a + b.value, 0) / (linked.length * 4) : 0;
    regions[id] = { id, score, status: statusOf(score), assessed, linked };
  }

  const counts: Record<Status, number> = { none: 0, mild: 0, high: 0 };
  REGION_ORDER.forEach((id) => (counts[regions[id].status] += 1));

  const critical = problem.questions.some((qq, i) => qq.critical && (answers[i] ?? 0) >= 2);

  return { total, raw, max, level: levelOf(total), regions, counts, critical };
}

export interface SessionData {
  completedSeconds: number;
  targetSeconds: number;
  bandAvg: { delta: number; theta: number; alpha: number; beta: number; gamma: number };
  beeps: number;
  hits: number;
  misses: number;
  falseAlarms: number;
  meanRT: number | null;
  audioOn: boolean;
}
