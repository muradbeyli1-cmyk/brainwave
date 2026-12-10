import { useMemo } from 'react';
import { ANSWERS, Problem, REGIONS, REGION_ORDER, RegionId } from '../data/problems';
import { BANDS } from '../lib/eeg';
import { Analysis, SessionData, STATUS_META } from '../lib/scoring';
import BrainSvg from './BrainSvg';

interface Props {
  problem: Problem;
  answers: number[];
  analysis: Analysis;
  session: SessionData;
  onRestart: () => void;
}

const fmtTime = (s: number) => `${Math.floor(s / 60)} dəq ${String(Math.round(s % 60)).padStart(2, '0')} san`;

function regionText(id: RegionId, status: 'none' | 'mild' | 'high', assessed: boolean, score: number) {
  const f = REGIONS[id].function.toLowerCase();
  if (!assessed)
    return 'Seçilmiş problem üzrə bu sahə birbaşa qiymətləndirilməyib; narahatedici göstərici qeydə alınmayıb.';
  if (status === 'high')
    return `Bu sahə ilə əlaqəli cavablar yüksək yük göstərir (${Math.round(score * 100)}%). ${f.charAt(0).toUpperCase() + f.slice(1)} ilə bağlı çətinliklər ola bilər; bu sahə üzrə prioritet diqqət tövsiyə olunur.`;
  if (status === 'mild')
    return `Yüngül dərəcəli gərginlik əlamətləri var (${Math.round(score * 100)}%). Stress, yuxu çatışmazlığı və yorğunluq dövründə bu sahənin yükü artıb ola bilər; müşahidə edin.`;
  return `Bu sahə üzrə narahatedici göstərici müəyyən edilməyib (${Math.round(score * 100)}%).`;
}

export default function Report({ problem, answers, analysis, session, onRestart }: Props) {
  const now = useMemo(() => new Date(), []);
  const reportId = useMemo(() => `NP-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`, [now]);

  const sorted = [...REGION_ORDER].sort((a, b) => analysis.regions[b].score - analysis.regions[a].score);
  const highRegions = sorted.filter((id) => analysis.regions[id].status === 'high');
  const mildRegions = sorted.filter((id) => analysis.regions[id].status === 'mild');

  const ba = session.bandAvg;
  const thetaBeta = ba.beta > 0 ? ba.theta / ba.beta : 0;
  const attentionTotal = session.hits + session.misses;
  const hitRate = attentionTotal > 0 ? session.hits / attentionTotal : null;
  const completion = session.completedSeconds / session.targetSeconds;

  const attentionLabel =
    hitRate === null ? 'Keçirilməyib' : hitRate >= 0.85 ? 'Yaxşı' : hitRate >= 0.6 ? 'Orta' : 'Zəif';

  const lvl = analysis.level;
  const advices: string[] = [];
  if (lvl.key === 'minimal') {
    advices.push('Hazırkı rejiminizi qoruyun: müntəzəm yuxu, gündəlik hərəkət və sosial ünsiyyət.');
    advices.push('Simptomlar artarsa və ya 2 həftədən çox davam edərsə testi təkrarlayın.');
  } else if (lvl.key === 'mild') {
    advices.push('Gündə 10–15 dəqiqə nəfəs və relaksasiya məşqləri (məs. 4-7-8 nəfəs texnikası) edin.');
    advices.push('Yuxu rejimini sabitləşdirin (7–9 saat), kofein və ekran vaxtını axşam azaldın.');
    advices.push('Simptom gündəliyi aparın və 2–4 həftə sonra testi təkrarlayın.');
  } else if (lvl.key === 'moderate') {
    advices.push('Klinik psixoloq və ya psixiatrla məsləhətləşmək məqsədəuyğundur.');
    advices.push('Gündəlik fiziki fəaliyyət (həftədə 3–5 dəfə 30 dəq) və sosial dəstək simptomları azaldır.');
    advices.push('Alkoqol və sakitləşdirici maddələrdən istifadə etməyin.');
  } else {
    advices.push('Yaxın günlərdə mütəxəssisə (psixiatr / klinik psixoloq) müraciət etməyiniz tövsiyə olunur.');
    advices.push('Vəziyyətinizi yaxın bir insanla bölüşün; tək qalmamağa çalışın.');
    advices.push('Gündəlik funksiyanız ciddi pozulubsa gecikdirmədən tibbi yardım alın.');
  }

  const psychoticUrgent = problem.id === 'psychosis' && analysis.total >= 0.35;

  const th = 'px-3 py-2 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500';
  const card = 'rounded-2xl border border-slate-200 p-5 break-inside-avoid';

  return (
    <div className="fade-in">
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-widest text-cyan-400">Addım 5 / 5</div>
          <h2 className="text-3xl font-bold text-white">Yekun raport</h2>
        </div>
        <div className="flex gap-2">
          <button onClick={() => window.print()} className="rounded-xl bg-cyan-500 px-5 py-3 font-bold text-slate-950 hover:bg-cyan-400">
            🖨️ Çap et / PDF saxla
          </button>
          <button onClick={onRestart} className="rounded-xl bg-slate-800 px-5 py-3 font-semibold text-white hover:bg-slate-700">
            ↺ Yeni analiz
          </button>
        </div>
      </div>

      <article className="print-paper mx-auto max-w-5xl space-y-5 rounded-3xl bg-white p-6 text-slate-800 shadow-2xl sm:p-10">
        {/* Başlıq */}
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-5">
          <div>
            <div className="text-xs font-bold uppercase tracking-[0.25em] text-cyan-700">NeuroWave Skrininq</div>
            <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Neyro-psixoloji təhlil raportu</h1>
            <p className="mt-1 text-sm text-slate-500">Beyin dalğası seansı + 5 suallı klinik skrininq əsasında</p>
          </div>
          <div className="text-right text-sm text-slate-500">
            <div>
              Raport №: <b className="font-mono text-slate-800">{reportId}</b>
            </div>
            <div>
              Tarix: <b className="text-slate-800">{now.toLocaleDateString('az-AZ')} {now.toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit' })}</b>
            </div>
          </div>
        </header>

        {analysis.critical && (
          <div className="break-inside-avoid rounded-2xl border-2 border-red-500 bg-red-50 p-5 text-red-900">
            <div className="text-lg font-extrabold">⚠️ Təcili diqqət tələb edən cavab</div>
            <p className="mt-1 text-sm">
              Özünüzə zərər vermək və ya yaşamaq istəməmək barədə fikirlərin olduğunu göstərmisiniz. Bu çox ciddi məsələdir və siz
              tək deyilsiniz. Zəhmət olmasa <b>bu gün</b> yaxın bir insana yaxınlaşın və ya psixiatr / psixoloqa müraciət edin. Təhlükə
              hiss edirsinizsə dərhal <b>112</b> nömrəsinə zəng edin.
            </p>
          </div>
        )}
        {psychoticUrgent && (
          <div className="break-inside-avoid rounded-2xl border-2 border-red-500 bg-red-50 p-5 text-red-900">
            <div className="text-lg font-extrabold">⚠️ Psixiatr qiymətləndirməsi tövsiyə olunur</div>
            <p className="mt-1 text-sm">
              Realliqla bağlı qavrayış dəyişiklikləri aşkarlanıb. Bu əlamətlər erkən mərhələdə psixiatr tərəfindən qiymətləndirilməlidir.
            </p>
          </div>
        )}

        {/* Xülasə */}
        <section className="grid gap-4 md:grid-cols-[1.1fr_1fr]">
          <div className={card} style={{ background: lvl.soft, borderColor: lvl.color + '55' }}>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Müraciət sahəsi</div>
            <div className="mt-1 text-2xl font-extrabold text-slate-900">
              {problem.icon} {problem.name}
            </div>
            <div className="mt-4 flex items-end gap-4">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Ümumi yük</div>
                <div className="text-5xl font-extrabold" style={{ color: lvl.color }}>
                  {Math.round(analysis.total * 100)}%
                </div>
              </div>
              <div className="pb-2">
                <span className="rounded-full px-4 py-1.5 text-sm font-bold text-white" style={{ background: lvl.color }}>
                  {lvl.label} səviyyə
                </span>
                <div className="mt-1 text-xs text-slate-500">
                  Bal: {analysis.raw} / {analysis.max}
                </div>
              </div>
            </div>
            <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/80">
              <div className="h-full rounded-full" style={{ width: `${analysis.total * 100}%`, background: lvl.color }} />
            </div>
            <p className="mt-3 text-sm text-slate-700">{lvl.summary}</p>
          </div>

          <div className={card}>
            <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Beyin sahələri üzrə yekun</div>
            <div className="mt-3 grid grid-cols-3 gap-3 text-center">
              {(['high', 'mild', 'none'] as const).map((s) => (
                <div key={s} className="rounded-xl p-3" style={{ background: STATUS_META[s].soft }}>
                  <div className="text-3xl font-extrabold" style={{ color: STATUS_META[s].text }}>
                    {analysis.counts[s]}
                  </div>
                  <div className="text-[11px] font-bold" style={{ color: STATUS_META[s].text }}>
                    {STATUS_META[s].label}
                  </div>
                  <div className="text-[10px] text-slate-500">{s === 'high' ? 'qırmızı' : s === 'mild' ? 'yaşıl' : 'göy'}</div>
                </div>
              ))}
            </div>
            <p className="mt-3 text-sm text-slate-600">
              {highRegions.length > 0 ? (
                <>
                  Əsas problem sahələri: <b>{highRegions.map((id) => REGIONS[id].name).join(', ')}</b>.
                </>
              ) : mildRegions.length > 0 ? (
                <>
                  Qırmızı (ağır) sahə yoxdur. Yüngül gərginlik: <b>{mildRegions.map((id) => REGIONS[id].name).join(', ')}</b>.
                </>
              ) : (
                <>Heç bir sahədə problem müəyyən edilməyib.</>
              )}
            </p>
          </div>
        </section>

        {/* Beyin xəritəsi */}
        <section className={card}>
          <h2 className="text-lg font-extrabold text-slate-900">1. Beyin xəritəsi</h2>
          <div className="mt-3 grid items-center gap-5 md:grid-cols-[1fr_1fr]">
            <div className="rounded-2xl bg-slate-100 p-3">
              <div className="aspect-[600/420]">
                <BrainSvg analysis={analysis} light />
              </div>
            </div>
            <div>
              <div className="space-y-2 text-sm">
                {(['high', 'mild', 'none'] as const).map((s) => (
                  <div key={s} className="flex items-center gap-3">
                    <span className="h-5 w-5 rounded-full" style={{ background: STATUS_META[s].color }} />
                    <span>
                      <b>{s === 'high' ? 'Qırmızı' : s === 'mild' ? 'Yaşıl' : 'Göy'}</b> — {STATUS_META[s].label.toLowerCase()}: {STATUS_META[s].desc.toLowerCase()}
                    </span>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-xs text-slate-500">
                Rəng hər sahə ilə əlaqəli sual cavablarının orta yükünə görə təyin edilir: &lt;30% göy, 30–59% yaşıl, ≥60% qırmızı.
              </p>
            </div>
          </div>
        </section>

        {/* Sahələr cədvəli */}
        <section className={card}>
          <h2 className="text-lg font-extrabold text-slate-900">2. Beyin sahələri üzrə ətraflı nəticə</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className={th}>Sahə</th>
                  <th className={th}>Vəziyyət</th>
                  <th className={th}>Yük</th>
                  <th className={th}>Şərh</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((id) => {
                  const r = analysis.regions[id];
                  const m = STATUS_META[r.status];
                  return (
                    <tr key={id} className="border-b border-slate-100 align-top">
                      <td className="px-3 py-3">
                        <div className="font-bold text-slate-900">{REGIONS[id].name}</div>
                        <div className="text-[11px] text-slate-500">{REGIONS[id].function}</div>
                      </td>
                      <td className="px-3 py-3">
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: m.soft, color: m.text }}>
                          <span className="h-2.5 w-2.5 rounded-full" style={{ background: m.color }} />
                          {m.label}
                        </span>
                      </td>
                      <td className="px-3 py-3 font-mono font-bold">{Math.round(r.score * 100)}%</td>
                      <td className="px-3 py-3 text-xs text-slate-600">
                        {regionText(id, r.status, r.assessed, r.score)}
                        {r.assessed && (
                          <div className="mt-1 text-[11px] text-slate-400">
                            Əlaqəli suallar: {r.linked.map((l) => `S${l.index + 1} (${l.value}/4)`).join(', ')}
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Cavablar */}
        <section className={card}>
          <h2 className="text-lg font-extrabold text-slate-900">3. Sorğu cavabları</h2>
          <div className="mt-3 space-y-3">
            {problem.questions.map((qq, i) => (
              <div key={i} className="rounded-xl bg-slate-50 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm text-slate-800">
                    <b>{i + 1}.</b> {qq.text}
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-sm font-bold text-slate-900">{ANSWERS[answers[i]].label}</div>
                    <div className="font-mono text-xs text-slate-500">{answers[i]} / 4</div>
                  </div>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(answers[i] / 4) * 100}%`,
                      background: answers[i] >= 3 ? STATUS_META.high.color : answers[i] >= 2 ? STATUS_META.mild.color : STATUS_META.none.color,
                    }}
                  />
                </div>
                <div className="mt-1.5 text-[11px] text-slate-500">
                  Əlaqəli sahələr: {qq.regions.map((r) => REGIONS[r].short).join(', ')}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* EEG seansı */}
        <section className={card}>
          <h2 className="text-lg font-extrabold text-slate-900">4. Beyin dalğası seansı</h2>
          <div className="mt-3 grid gap-5 md:grid-cols-2">
            <div>
              <div className="text-sm text-slate-600">
                Müddət: <b className="text-slate-900">{fmtTime(session.completedSeconds)}</b> / 15 dəq ({Math.round(completion * 100)}% tamamlandı)
                {completion < 0.9 && <span className="text-amber-700"> — seans erkən bitirilib, nəticələrin dəqiqliyi azalır.</span>}
              </div>
              <div className="mt-3 space-y-2.5">
                {BANDS.map((b) => (
                  <div key={b.key}>
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-slate-700">
                        {b.greek} {b.name} <span className="font-normal text-slate-400">· {b.range} · {b.meaning}</span>
                      </span>
                      <span className="font-mono font-bold">{(ba[b.key] * 100).toFixed(0)}%</span>
                    </div>
                    <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-slate-200">
                      <div className="h-full rounded-full" style={{ width: `${Math.min(100, ba[b.key] * 100 * 1.8)}%`, background: b.color }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 text-xs text-slate-500">
                Teta/Beta nisbəti: <b className="text-slate-800">{thetaBeta.toFixed(2)}</b> · Alfa payı: <b className="text-slate-800">{(ba.alpha * 100).toFixed(0)}%</b>
              </div>
            </div>
            <div className="rounded-xl bg-amber-50 p-4">
              <div className="text-sm font-bold text-amber-900">Diqqət siqnalı testi</div>
              {session.beeps === 0 ? (
                <p className="mt-2 text-sm text-amber-900/80">
                  Bu seansda diqqət testi keçirilməyib (sürətli rejim və ya səs söndürülüb).
                </p>
              ) : (
                <>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-center">
                    <div className="rounded-lg bg-white p-2">
                      <div className="text-xl font-extrabold">{session.beeps}</div>
                      <div className="text-[11px] text-slate-500">siqnal</div>
                    </div>
                    <div className="rounded-lg bg-white p-2">
                      <div className="text-xl font-extrabold text-emerald-600">{session.hits}</div>
                      <div className="text-[11px] text-slate-500">cavab</div>
                    </div>
                    <div className="rounded-lg bg-white p-2">
                      <div className="text-xl font-extrabold text-red-600">{session.misses}</div>
                      <div className="text-[11px] text-slate-500">buraxılan</div>
                    </div>
                  </div>
                  <ul className="mt-3 space-y-1 text-sm text-amber-950/80">
                    <li>
                      Dəqiqlik: <b>{hitRate !== null ? Math.round(hitRate * 100) : 0}%</b> — <b>{attentionLabel}</b>
                    </li>
                    <li>
                      Orta reaksiya vaxtı: <b>{session.meanRT ? `${Math.round(session.meanRT)} ms` : '—'}</b>
                    </li>
                    <li>
                      Yanlış basma: <b>{session.falseAlarms}</b>
                    </li>
                  </ul>
                </>
              )}
            </div>
          </div>
          <p className="mt-4 rounded-lg bg-slate-100 p-3 text-xs text-slate-600">
            <b>Qeyd:</b> Tətbiq real EEG elektrodlarına qoşulmur. Ekrandakı dalğalar binaural ritmlərə uyğun simulyasiya edilib və sorğu
            nəticələrinin profilinə görə uyğunlaşdırılıb. Beyin sahələrinin rəngi isə cavablarınızın bölgələrlə əlaqələndirilməsi əsasında
            hesablanıb. Bu, tibbi ölçmə deyil.
          </p>
        </section>

        {/* Tövsiyələr */}
        <section className={card}>
          <h2 className="text-lg font-extrabold text-slate-900">5. Nəticə və tövsiyələr</h2>
          <p className="mt-2 text-sm text-slate-700">
            <b>{problem.name}</b> sahəsi üzrə ümumi göstərici <b style={{ color: lvl.color }}>{lvl.label.toLowerCase()}</b> ({Math.round(analysis.total * 100)}%) səviyyədədir.{' '}
            {highRegions.length > 0
              ? `Ən çox yüklənmiş sahələr: ${highRegions.slice(0, 3).map((id) => `${REGIONS[id].name} (${Math.round(analysis.regions[id].score * 100)}%)`).join(', ')}.`
              : mildRegions.length > 0
              ? `Ən çox diqqət tələb edən sahə: ${REGIONS[mildRegions[0]].name} (${Math.round(analysis.regions[mildRegions[0]].score * 100)}%).`
              : 'Əhəmiyyətli yüklənmə aşkarlanmayıb.'}
          </p>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
            {advices.map((a) => (
              <li key={a}>{a}</li>
            ))}
            <li>
              <b>Hansı mütəxəssis / metod:</b> {problem.help}
            </li>
            <li>2–4 həftə sonra testi təkrarlayaraq dinamikanı izləyin.</li>
          </ul>
        </section>

        <footer className="rounded-2xl bg-slate-100 p-4 text-xs leading-relaxed text-slate-500">
          <b>Məsuliyyətdən imtina:</b> Bu raport yalnız ilkin özünüqiymətləndirmə və maarifləndirmə məqsədi daşıyır, tibbi diaqnoz deyil
          və mütəxəssis müayinəsini əvəz etmir. Dəqiq diaqnoz yalnız lisenziyalı psixiatr və ya klinik psixoloq tərəfindən qoyula bilər.
          Sorğu yalnız 5 sualdan ibarət olduğuna görə nəticələr istiqamətverici xarakter daşıyır.
        </footer>
      </article>
    </div>
  );
}
