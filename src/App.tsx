import { useMemo, useState } from 'react';
import BrainMap from './components/BrainMap';
import ProblemSelect from './components/ProblemSelect';
import Questionnaire from './components/Questionnaire';
import Report from './components/Report';
import Session from './components/Session';
import { PROBLEMS, Problem } from './data/problems';
import { analyze, SessionData } from './lib/scoring';

type Stage = 'intro' | 'select' | 'questions' | 'session' | 'brain' | 'report';

const STEPS: { key: Stage; label: string }[] = [
  { key: 'select', label: 'Problem' },
  { key: 'questions', label: '5 sual' },
  { key: 'session', label: 'EEG seansı' },
  { key: 'brain', label: 'Beyin xəritəsi' },
  { key: 'report', label: 'Raport' },
];

export default function App() {
  const [stage, setStage] = useState<Stage>('intro');
  const [problem, setProblem] = useState<Problem | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [session, setSession] = useState<SessionData | null>(null);

  const analysis = useMemo(() => (problem && answers.length ? analyze(problem, answers) : null), [problem, answers]);

  const restart = () => {
    setProblem(null);
    setAnswers([]);
    setSession(null);
    setStage('select');
  };

  const stepIdx = STEPS.findIndex((s) => s.key === stage);

  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(ellipse_at_top,rgba(34,211,238,0.12),transparent_55%)] text-slate-200">
      <header className="no-print sticky top-0 z-20 border-b border-white/5 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <button onClick={() => stage !== 'session' && setStage('intro')} className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-lg">🧠</span>
            <span className="text-left leading-tight">
              <span className="block font-extrabold tracking-tight text-white">NeuroWave</span>
              <span className="block text-[10px] uppercase tracking-widest text-slate-500">Beyin dalğası skrininqi</span>
            </span>
          </button>
          {stepIdx >= 0 && (
            <ol className="hidden items-center gap-1 md:flex">
              {STEPS.map((s, i) => (
                <li key={s.key} className="flex items-center gap-1">
                  <span
                    className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                      i === stepIdx ? 'bg-cyan-500 text-slate-950' : i < stepIdx ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-800/70 text-slate-500'
                    }`}
                  >
                    <span>{i < stepIdx ? '✓' : i + 1}</span> {s.label}
                  </span>
                  {i < STEPS.length - 1 && <span className="h-px w-4 bg-slate-700" />}
                </li>
              ))}
            </ol>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">
        {stage === 'intro' && (
          <section className="fade-in">
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/50 px-6 py-14 text-center sm:px-12 sm:py-20">
              <div className="bg-grid absolute inset-0 opacity-60" />
              <svg className="absolute inset-x-0 top-1/2 h-40 w-full -translate-y-1/2 opacity-30" viewBox="0 0 1200 160" preserveAspectRatio="none">
                <path
                  d="M0 80 C 40 20 80 140 120 80 S 200 20 240 80 S 320 140 360 80 S 440 20 480 80 S 560 140 600 80 S 680 20 720 80 S 800 140 840 80 S 920 20 960 80 S 1040 140 1080 80 S 1160 20 1200 80"
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="3"
                />
              </svg>
              <div className="relative">
                <span className="inline-block rounded-full border border-cyan-400/30 bg-cyan-400/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-cyan-300">
                  Neyro-psixoloji skrininq
                </span>
                <h1 className="mx-auto mt-5 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-6xl">
                  Beyin dalğalarını dinlə, <span className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">beyin xəritəni</span> gör
                </h1>
                <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-400">
                  Problemi seçin → 5 sualı cavablandırın → 15 dəqiqəlik səs siqnallı beyin dalğası seansı keçin → beyin
                  sahələrinin qırmızı, yaşıl və göy rənglə xəritəsini və dəqiq raportu alın.
                </p>
                <button
                  onClick={() => setStage('select')}
                  className="mt-8 rounded-2xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-9 py-4 text-lg font-bold text-slate-950 shadow-xl shadow-cyan-500/25 transition hover:scale-105"
                >
                  Analizə başla →
                </button>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              {[
                { i: '🎧', t: 'Səs siqnalları', d: 'Binaural ritmlər, sakitləşdirici fon və diqqət testi üçün bip siqnalları.' },
                { i: '〰️', t: '15 dəqiqəlik dalğa', d: 'Delta, Teta, Alfa, Beta və Qamma dalğaları canlı şəkildə göstərilir.' },
                { i: '🧠', t: 'Rəngli beyin xəritəsi', d: 'Qırmızı — problem var, yaşıl — az problem, göy — problem yoxdur.' },
              ].map((c) => (
                <div key={c.t} className="rounded-2xl border border-white/10 bg-slate-900/60 p-5">
                  <div className="text-3xl">{c.i}</div>
                  <h3 className="mt-2 font-bold text-white">{c.t}</h3>
                  <p className="mt-1 text-sm text-slate-400">{c.d}</p>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5 text-sm text-amber-100/90">
              <b className="text-amber-300">Vacib qeyd:</b> Bu tətbiq real EEG cihazı deyil və tibbi diaqnoz qoymur. Dalğalar simulyasiya
              olunur, nəticələr isə cavablarınıza əsaslanan skrininq xarakteri daşıyır. {PROBLEMS.length} psixoloji problem sahəsi
              dəstəklənir. Ciddi narahatlığınız varsa mütəxəssisə müraciət edin.
            </div>
          </section>
        )}

        {stage === 'select' && (
          <ProblemSelect
            onSelect={(p) => {
              setProblem(p);
              setStage('questions');
            }}
          />
        )}

        {stage === 'questions' && problem && (
          <Questionnaire
            problem={problem}
            onBack={() => setStage('select')}
            onDone={(a) => {
              setAnswers(a);
              setStage('session');
            }}
          />
        )}

        {stage === 'session' && problem && analysis && (
          <div className="fade-in">
            <div className="mb-4">
              <div className="text-xs font-semibold uppercase tracking-widest text-cyan-400">Addım 3 / 5</div>
              <h2 className="text-3xl font-bold text-white">Beyin dalğası seansı</h2>
            </div>
            <Session
              severity={analysis.total}
              profile={problem.profile}
              problemName={problem.name}
              onFinish={(d) => {
                setSession(d);
                setStage('brain');
              }}
            />
          </div>
        )}

        {stage === 'brain' && problem && analysis && (
          <div className="fade-in">
            <div className="mb-4">
              <div className="text-xs font-semibold uppercase tracking-widest text-cyan-400">Addım 4 / 5</div>
              <h2 className="text-3xl font-bold text-white">Beyin xəritəsi</h2>
            </div>
            <BrainMap problem={problem} analysis={analysis} onNext={() => setStage('report')} />
          </div>
        )}

        {stage === 'report' && problem && analysis && session && (
          <Report problem={problem} answers={answers} analysis={analysis} session={session} onRestart={restart} />
        )}
      </main>
    </div>
  );
}
