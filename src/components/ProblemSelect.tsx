import { useMemo, useState } from 'react';
import { PROBLEMS, Problem } from '../data/problems';

interface Props {
  onSelect: (p: Problem) => void;
}

export default function ProblemSelect({ onSelect }: Props) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('Hamısı');

  const cats = useMemo(() => ['Hamısı', ...Array.from(new Set(PROBLEMS.map((p) => p.category)))], []);
  const list = PROBLEMS.filter(
    (p) =>
      (cat === 'Hamısı' || p.category === cat) &&
      (p.name + ' ' + p.desc).toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <div className="fade-in">
      <div className="mb-6">
        <div className="text-xs font-semibold uppercase tracking-widest text-cyan-400">Addım 1 / 5</div>
        <h2 className="mt-1 text-3xl font-bold text-white">Hansı problemlə bağlı müraciət edirsiniz?</h2>
        <p className="mt-2 max-w-2xl text-slate-400">
          Sizi ən çox narahat edən sahəni seçin. Sonra həmin sahə üzrə 5 sual veriləcək və cavablarınız beyin
          bölgələri üzrə təhlil ediləcək.
        </p>
      </div>

      <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="🔍  Problem axtarın (məs: yuxu, qorxu, diqqət…)"
          className="w-full rounded-xl border border-white/10 bg-slate-900/80 px-4 py-3 text-white placeholder-slate-500 outline-none focus:border-cyan-400 md:max-w-md"
        />
        <div className="flex flex-wrap gap-2">
          {cats.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                cat === c ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((p) => (
          <button
            key={p.id}
            onClick={() => onSelect(p)}
            className="group flex items-start gap-4 rounded-2xl border border-white/10 bg-slate-900/70 p-4 text-left transition hover:-translate-y-0.5 hover:border-cyan-400/60 hover:bg-slate-900"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-2xl group-hover:bg-cyan-500/20">
              {p.icon}
            </span>
            <span className="min-w-0">
              <span className="block font-bold text-white">{p.name}</span>
              <span className="mt-0.5 block text-sm text-slate-400">{p.desc}</span>
              <span className="mt-2 inline-block rounded-full bg-slate-800 px-2 py-0.5 text-[11px] text-slate-400">
                {p.category}
              </span>
            </span>
          </button>
        ))}
        {list.length === 0 && <div className="col-span-full rounded-2xl bg-slate-900/70 p-8 text-center text-slate-400">Heç nə tapılmadı.</div>}
      </div>
      <p className="mt-4 text-xs text-slate-500">{PROBLEMS.length} psixoloji problem sahəsi mövcuddur.</p>
    </div>
  );
}
