import { useState } from 'react';
import { ANSWERS, Problem } from '../data/problems';

interface Props {
  problem: Problem;
  onDone: (answers: number[]) => void;
  onBack: () => void;
}

export default function Questionnaire({ problem, onDone, onBack }: Props) {
  const total = problem.questions.length;
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(Array(total).fill(null));

  const q = problem.questions[idx];
  const cur = answers[idx];
  const allDone = answers.every((a) => a !== null);

  const choose = (v: number) => {
    const next = [...answers];
    next[idx] = v;
    setAnswers(next);
    if (idx < total - 1) window.setTimeout(() => setIdx((i) => Math.min(total - 1, i + 1)), 280);
  };

  return (
    <div className="fade-in mx-auto max-w-3xl">
      <div className="mb-6">
        <div className="text-xs font-semibold uppercase tracking-widest text-cyan-400">Addım 2 / 5 · Analitik sorğu</div>
        <h2 className="mt-1 flex items-center gap-3 text-3xl font-bold text-white">
          <span>{problem.icon}</span> {problem.name}
        </h2>
        <p className="mt-2 text-slate-400">
          Son <b className="text-slate-200">2 həftəni</b> nəzərə alaraq hər ifadənin sizə nə qədər uyğun gəldiyini seçin.
        </p>
      </div>

      <div className="mb-4 flex gap-2">
        {problem.questions.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            className={`h-2 flex-1 rounded-full transition ${
              i === idx ? 'bg-cyan-400' : answers[i] !== null ? 'bg-emerald-500/70' : 'bg-slate-700'
            }`}
            aria-label={`Sual ${i + 1}`}
          />
        ))}
      </div>

      <div key={idx} className="fade-in rounded-3xl border border-white/10 bg-slate-900/80 p-6 sm:p-8">
        <div className="text-sm font-semibold text-cyan-400">
          Sual {idx + 1} / {total}
        </div>
        <h3 className="mt-2 text-xl font-semibold leading-snug text-white sm:text-2xl">{q.text}</h3>

        <div className="mt-6 grid gap-2.5">
          {ANSWERS.map((a) => (
            <button
              key={a.v}
              onClick={() => choose(a.v)}
              className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left transition ${
                cur === a.v
                  ? 'border-cyan-400 bg-cyan-400/15 text-white'
                  : 'border-white/10 bg-slate-800/60 text-slate-300 hover:border-white/30 hover:bg-slate-800'
              }`}
            >
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold ${
                  cur === a.v ? 'bg-cyan-400 text-slate-950' : 'bg-slate-700 text-slate-300'
                }`}
              >
                {a.v}
              </span>
              <span className="font-medium">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between">
        <button
          onClick={() => (idx === 0 ? onBack() : setIdx(idx - 1))}
          className="rounded-xl bg-slate-800 px-5 py-3 font-semibold text-slate-200 hover:bg-slate-700"
        >
          ← {idx === 0 ? 'Problem seçiminə' : 'Əvvəlki'}
        </button>
        {idx < total - 1 ? (
          <button
            onClick={() => setIdx(idx + 1)}
            disabled={cur === null}
            className="rounded-xl bg-slate-800 px-5 py-3 font-semibold text-slate-200 hover:bg-slate-700 disabled:opacity-40"
          >
            Növbəti →
          </button>
        ) : (
          <button
            onClick={() => onDone(answers as number[])}
            disabled={!allDone}
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-6 py-3 font-bold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:scale-[1.03] disabled:opacity-40"
          >
            Beyin dalğası seansına keç →
          </button>
        )}
      </div>
    </div>
  );
}
