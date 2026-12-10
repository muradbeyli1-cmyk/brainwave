import { useEffect, useMemo, useState } from 'react';
import { Problem, REGIONS, REGION_ORDER, RegionId } from '../data/problems';
import { Analysis, STATUS_META, Status } from '../lib/scoring';
import BrainSvg from './BrainSvg';

interface Props {
  problem: Problem;
  analysis: Analysis;
  onNext: () => void;
}

const LEGEND: Status[] = ['high', 'mild', 'none'];

export default function BrainMap({ problem, analysis, onNext }: Props) {
  const [revealed, setRevealed] = useState(false);
  const [selected, setSelected] = useState<RegionId | null>(null);

  useEffect(() => {
    const t = window.setTimeout(() => setRevealed(true), 3400);
    return () => window.clearTimeout(t);
  }, []);

  const sorted = useMemo(
    () => [...REGION_ORDER].sort((a, b) => analysis.regions[b].score - analysis.regions[a].score),
    [analysis],
  );

  const sel = selected ? analysis.regions[selected] : null;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="space-y-4">
        <div className="relative overflow-hidden rounded-3xl border border-cyan-400/20 bg-slate-950 p-4 shadow-[0_0_80px_-25px_rgba(34,211,238,0.4)]">
          <div className="bg-grid absolute inset-0 opacity-70" />
          <div className="relative mx-auto aspect-[600/420] w-full max-w-[760px]">
            <BrainSvg analysis={analysis} revealed={revealed} selected={selected} onSelect={setSelected} />
          </div>
          <div className="relative mt-2 flex items-center justify-center gap-2 text-xs text-slate-400">
            {revealed ? (
              'Sahəyə klikləyin — ətraflı məlumat sağda göstərilir'
            ) : (
              <>
                <span className="h-2 w-2 animate-ping rounded-full bg-cyan-400" />
                Beyin skan edilir və qeydə alınmış göstəricilər təhlil olunur…
              </>
            )}
          </div>
        </div>

        <div className={`grid grid-cols-3 gap-3 transition-opacity duration-700 ${revealed ? 'opacity-100' : 'opacity-0'}`}>
          {LEGEND.map((s) => (
            <div key={s} className="rounded-2xl border border-white/10 bg-slate-900/70 p-3">
              <div className="flex items-center gap-2">
                <span className="h-4 w-4 rounded-full" style={{ background: STATUS_META[s].color, boxShadow: `0 0 12px ${STATUS_META[s].color}` }} />
                <span className="text-sm font-bold text-white">{STATUS_META[s].label}</span>
              </div>
              <div className="mt-1 text-2xl font-bold text-white">
                {analysis.counts[s]} <span className="text-xs font-normal text-slate-400">sahə</span>
              </div>
              <div className="text-[11px] leading-snug text-slate-400">
                {s === 'high' ? 'Qırmızı' : s === 'mild' ? 'Yaşıl' : 'Göy'} rəng
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={`space-y-4 transition-all duration-700 ${revealed ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'}`}>
        {sel && selected ? (
          <div
            className="rounded-2xl border p-5"
            style={{ borderColor: STATUS_META[sel.status].color + '88', background: STATUS_META[sel.status].color + '14' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider" style={{ color: STATUS_META[sel.status].color }}>
                  {STATUS_META[sel.status].label}
                </div>
                <h3 className="text-xl font-bold text-white">{REGIONS[selected].name}</h3>
              </div>
              <div className="text-right">
                <div className="font-mono text-3xl font-bold text-white">{Math.round(sel.score * 100)}%</div>
                <div className="text-[11px] text-slate-400">yük göstəricisi</div>
              </div>
            </div>
            <p className="mt-2 text-sm text-slate-300">
              <b className="text-slate-100">Funksiyası:</b> {REGIONS[selected].function}.
            </p>
            {sel.assessed ? (
              <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                {sel.linked.map((l) => (
                  <li key={l.index} className="rounded-lg bg-slate-900/60 p-2">
                    <span className="font-mono text-slate-500">Sual {l.index + 1} · {l.value}/4 ·</span> {problem.questions[l.index].text}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-lg bg-slate-900/60 p-2 text-xs text-slate-400">
                Bu sahə seçilmiş problem ({problem.name}) üzrə sorğuda birbaşa qiymətləndirilməyib, buna görə narahatedici göstərici yoxdur (göy).
              </p>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 text-sm text-slate-300">
            <h3 className="font-bold text-white">Nəticə xülasəsi</h3>
            <p className="mt-1">
              <b>{problem.name}</b> üzrə ümumi yük: <b style={{ color: analysis.level.color === '#2563eb' ? '#60a5fa' : analysis.level.color }}>{analysis.level.label}</b> ({Math.round(analysis.total * 100)}%).
            </p>
            <p className="mt-2 text-slate-400">Beyin xəritəsində bir sahəyə klikləyərək onun funksiyası və hansı cavablarla əlaqəli olduğunu görə bilərsiniz.</p>
          </div>
        )}

        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-300">Sahələr üzrə vəziyyət</h3>
          <div className="space-y-1.5">
            {sorted.map((id) => {
              const r = analysis.regions[id];
              const m = STATUS_META[r.status];
              return (
                <button
                  key={id}
                  onClick={() => setSelected(id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-white/5 ${
                    selected === id ? 'bg-white/10' : ''
                  }`}
                >
                  <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: m.color }} />
                  <span className="min-w-0 flex-1 truncate text-sm text-slate-100">{REGIONS[id].name}</span>
                  <span className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-800">
                    <span className="block h-full rounded-full" style={{ width: `${Math.max(4, r.score * 100)}%`, background: m.color }} />
                  </span>
                  <span className="w-9 text-right font-mono text-xs text-slate-300">{Math.round(r.score * 100)}%</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          onClick={onNext}
          disabled={!revealed}
          className="w-full rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 py-4 text-lg font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:scale-[1.01] disabled:opacity-40"
        >
          📄 Ətraflı raportu göstər
        </button>
      </div>
    </div>
  );
}
