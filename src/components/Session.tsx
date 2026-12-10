import { useCallback, useEffect, useRef, useState } from 'react';
import { EegProfile } from '../data/problems';
import { AudioEngine } from '../lib/audio';
import {
  BANDS,
  BandKey,
  PHASES,
  SAMPLE_RATE,
  SESSION_SECONDS,
  WINDOW_SAMPLES,
  beatAt,
  genSample,
  phaseAt,
  targetAmps,
} from '../lib/eeg';
import { SessionData } from '../lib/scoring';

type Mode = 'ready' | 'running' | 'paused' | 'done';

interface Props {
  severity: number;
  profile: EegProfile;
  problemName: string;
  onFinish: (d: SessionData) => void;
}

const ROW_DEFS = [
  { label: 'EEG · ÜMUMİ SİQNAL', color: '#22d3ee', weight: 2.2, scale: 1.7 },
  ...BANDS.map((b) => ({ label: `${b.greek} ${b.name.toUpperCase()} · ${b.range}`, color: b.color, weight: 1, scale: 1.25 })),
];

const fmt = (sec: number) => {
  const s = Math.max(0, Math.ceil(sec));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
};

const zeroAmps = (): Record<BandKey, number> => ({ delta: 0.2, theta: 0.2, alpha: 0.3, beta: 0.2, gamma: 0.1 });

export default function Session({ severity, profile, problemName, onFinish }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioRef = useRef<AudioEngine | null>(null);
  if (!audioRef.current) audioRef.current = new AudioEngine();
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;

  const [mode, setModeState] = useState<Mode>('ready');
  const [speed, setSpeedState] = useState(1);
  const [muted, setMutedState] = useState(false);
  const [volume, setVolumeState] = useState(0.7);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; ok: boolean } | null>(null);
  const [ui, setUi] = useState({
    t: 0,
    amps: zeroAmps(),
    beeps: 0,
    hits: 0,
    misses: 0,
    beatHz: 16,
  });

  const S = useRef({
    mode: 'ready' as Mode,
    speed: 1,
    muted: false,
    t: 0,
    simT: 0,
    last: 0,
    acc: 0,
    head: 0,
    buffers: Array.from({ length: 6 }, () => new Float32Array(WINDOW_SAMPLES)),
    amps: zeroAmps(),
    pow: { delta: 0, theta: 0, alpha: 0, beta: 0, gamma: 0 } as Record<BandKey, number>,
    uiTimer: 0,
    beatTimer: 0,
    nextBeep: 20,
    active: null as null | { at: number },
    beeps: 0,
    hits: 0,
    misses: 0,
    fa: 0,
    rts: [] as number[],
    finished: false,
  });

  const setMode = (m: Mode) => {
    S.current.mode = m;
    setModeState(m);
  };

  const flash = (text: string, ok: boolean) => {
    setFeedback({ text, ok });
    window.setTimeout(() => setFeedback((f) => (f && f.text === text ? null : f)), 1600);
  };

  const finish = useCallback(() => {
    const s = S.current;
    if (s.finished) return;
    s.finished = true;
    const total = Object.values(s.pow).reduce((a, b) => a + b, 0) || 1;
    const bandAvg = {
      delta: s.pow.delta / total,
      theta: s.pow.theta / total,
      alpha: s.pow.alpha / total,
      beta: s.pow.beta / total,
      gamma: s.pow.gamma / total,
    };
    // cavabsız qalmış aktiv siqnal
    if (s.active) {
      s.misses += 1;
      s.active = null;
    }
    const data: SessionData = {
      completedSeconds: Math.min(SESSION_SECONDS, Math.round(s.t)),
      targetSeconds: SESSION_SECONDS,
      bandAvg,
      beeps: s.beeps,
      hits: s.hits,
      misses: s.misses,
      falseAlarms: s.fa,
      meanRT: s.rts.length ? s.rts.reduce((a, b) => a + b, 0) / s.rts.length : null,
      audioOn: !s.muted,
    };
    s.mode = 'done';
    setModeState('done');
    audioRef.current?.chime();
    window.setTimeout(() => {
      audioRef.current?.stop();
      onFinishRef.current(data);
    }, 2600);
  }, []);

  const respond = useCallback(() => {
    const s = S.current;
    if (s.mode !== 'running') return;
    if (s.active) {
      const rt = performance.now() - s.active.at;
      s.rts.push(rt);
      s.hits += 1;
      s.active = null;
      flash(`✓ Cavab: ${Math.round(rt)} ms`, true);
    } else if (s.speed === 1 && !s.muted) {
      s.fa += 1;
      flash('Hazırda siqnal yox idi', false);
    }
  }, []);

  // Əsas animasiya dövrü
  useEffect(() => {
    let raf = 0;
    const s = S.current;
    s.last = performance.now();

    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const totalW = ROW_DEFS.reduce((a, r) => a + r.weight, 0);
      let y = 0;
      const N = WINDOW_SAMPLES;
      const leftPad = 0;
      // şaquli şəbəkə (hər saniyə)
      ctx.strokeStyle = 'rgba(148,163,184,0.07)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 5; i++) {
        const x = (i / 5) * w;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      ROW_DEFS.forEach((row, ri) => {
        const rh = (row.weight / totalW) * h;
        const mid = y + rh / 2;
        // ayırıcı xətt
        ctx.strokeStyle = 'rgba(148,163,184,0.12)';
        ctx.beginPath();
        ctx.moveTo(0, y + rh);
        ctx.lineTo(w, y + rh);
        ctx.stroke();
        // orta xətt
        ctx.strokeStyle = 'rgba(148,163,184,0.08)';
        ctx.beginPath();
        ctx.moveTo(0, mid);
        ctx.lineTo(w, mid);
        ctx.stroke();

        const buf = s.buffers[ri];
        ctx.beginPath();
        const amp = (rh / 2) * 0.88;
        for (let i = 0; i < N; i++) {
          const v = buf[(s.head + i) % N];
          const yy = mid - Math.max(-1, Math.min(1, v / row.scale)) * amp;
          const x = leftPad + (i / (N - 1)) * (w - leftPad);
          if (i === 0) ctx.moveTo(x, yy);
          else ctx.lineTo(x, yy);
        }
        ctx.strokeStyle = row.color;
        ctx.lineWidth = ri === 0 ? 1.8 : 1.3;
        ctx.shadowColor = row.color;
        ctx.shadowBlur = ri === 0 ? 10 : 4;
        ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = row.color;
        ctx.globalAlpha = 0.85;
        ctx.font = '600 10px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.fillText(row.label, 10, y + 14);
        ctx.globalAlpha = 1;
        y += rh;
      });
      // sağ kənarda "canlı" nöqtə
      ctx.fillStyle = 'rgba(34,211,238,0.9)';
      ctx.fillRect(w - 2, 0, 2, h);
    };

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - s.last) / 1000);
      s.last = now;
      const p = Math.min(1, s.t / SESSION_SECONDS);

      if (s.mode !== 'paused') {
        // amplitudların hamar dəyişməsi
        const target = targetAmps(p, profile, severity);
        const k = Math.min(1, dt * 2.5);
        (Object.keys(target) as BandKey[]).forEach((key) => {
          s.amps[key] += (target[key] - s.amps[key]) * k;
        });
        // nümunələr
        s.acc += dt * SAMPLE_RATE;
        const n = Math.floor(s.acc);
        s.acc -= n;
        for (let i = 0; i < n; i++) {
          s.simT += 1 / SAMPLE_RATE;
          const smp = genSample(s.simT, s.amps);
          for (let c = 0; c < 6; c++) s.buffers[c][s.head] = smp[c];
          s.head = (s.head + 1) % WINDOW_SAMPLES;
        }
      }

      if (s.mode === 'running') {
        const ds = dt * s.speed;
        s.t += ds;
        (Object.keys(s.pow) as BandKey[]).forEach((key) => {
          s.pow[key] += s.amps[key] * s.amps[key] * ds;
        });

        s.beatTimer += dt;
        if (s.beatTimer > 0.4) {
          s.beatTimer = 0;
          audioRef.current?.setBeat(beatAt(Math.min(1, s.t / SESSION_SECONDS)));
        }

        // diqqət siqnalı (yalnız normal sürətdə və səs açıq olduqda)
        if (s.speed === 1 && !s.muted && !s.active && s.t >= s.nextBeep && s.t < SESSION_SECONDS - 15) {
          audioRef.current?.beep();
          s.active = { at: performance.now() };
          s.beeps += 1;
          s.nextBeep = s.t + 25 + Math.random() * 25;
        }
        if (s.active && performance.now() - s.active.at > 3500) {
          s.active = null;
          s.misses += 1;
        }

        if (s.t >= SESSION_SECONDS) {
          s.t = SESSION_SECONDS;
          finish();
        }
      }

      s.uiTimer += dt;
      if (s.uiTimer > 0.25) {
        s.uiTimer = 0;
        setUi({
          t: s.t,
          amps: { ...s.amps },
          beeps: s.beeps,
          hits: s.hits,
          misses: s.misses,
          beatHz: beatAt(Math.min(1, s.t / SESSION_SECONDS)),
        });
      }

      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
    };
  }, [profile, severity, finish]);

  // Space düyməsi ilə cavab
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        respond();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [respond]);

  // Söküldükdə səsi söndür
  useEffect(() => {
    const a = audioRef.current;
    return () => a?.stop();
  }, []);

  const start = () => {
    const a = audioRef.current!;
    a.start();
    a.setVolume(volume);
    a.setMuted(muted);
    a.setBeat(beatAt(0));
    S.current.last = performance.now();
    setMode('running');
  };

  const togglePause = () => {
    const s = S.current;
    if (s.mode === 'running') {
      setMode('paused');
      audioRef.current?.pause();
    } else if (s.mode === 'paused') {
      audioRef.current?.resume();
      s.last = performance.now();
      setMode('running');
    }
  };

  const changeSpeed = (v: number) => {
    S.current.speed = v;
    setSpeedState(v);
  };

  const toggleMute = () => {
    const m = !muted;
    S.current.muted = m;
    setMutedState(m);
    audioRef.current?.setMuted(m);
  };

  const changeVolume = (v: number) => {
    setVolumeState(v);
    audioRef.current?.setVolume(v);
  };

  const p = Math.min(1, ui.t / SESSION_SECONDS);
  const phase = phaseAt(p);
  const remaining = SESSION_SECONDS - ui.t;
  const powTotal = Object.values(ui.amps).reduce((a, b) => a + b * b, 0) || 1;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div className="space-y-4">
        {/* Başlıq və taymer */}
        <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-white/10 bg-slate-900/70 p-5 backdrop-blur">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              {mode === 'ready' ? 'Seans hazırdır' : mode === 'done' ? 'Seans tamamlandı' : mode === 'paused' ? 'Fasilə' : 'Canlı qeydiyyat'}
            </div>
            <div className="mt-1 text-xl font-bold text-white">
              {phase.title} <span className="text-sm font-normal text-slate-400">· {phase.sub}</span>
            </div>
            <div className="mt-1 text-xs text-slate-400">Mövzu: {problemName}</div>
          </div>
          <div className="text-right">
            <div className="font-mono text-5xl font-bold tabular-nums text-white">{fmt(remaining)}</div>
            <div className="text-xs text-slate-400">
              qalan vaxt · binaural fərq: <span className="font-mono text-cyan-300">{ui.beatHz.toFixed(1)} Hz</span>
            </div>
          </div>
        </div>

        {/* EEG kanvası */}
        <div className="relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-slate-950 shadow-[0_0_60px_-20px_rgba(34,211,238,0.35)]">
          <canvas ref={canvasRef} className="block h-[440px] w-full sm:h-[520px]" />
          {mode === 'running' && (
            <div className="pointer-events-none absolute right-4 top-3 flex items-center gap-2 text-xs font-semibold text-red-400">
              <span className="h-2 w-2 animate-pulse rounded-full bg-red-500" /> REC
            </div>
          )}
          {feedback && (
            <div
              className={`absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full px-4 py-1.5 text-sm font-semibold ${
                feedback.ok ? 'bg-emerald-500/90 text-white' : 'bg-slate-700/90 text-slate-100'
              }`}
            >
              {feedback.text}
            </div>
          )}
          {mode === 'ready' && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
              <div className="max-w-md text-center">
                <div className="text-4xl">🎧</div>
                <h3 className="mt-2 text-xl font-bold text-white">15 dəqiqəlik beyin dalğası seansı</h3>
                <ul className="mt-3 space-y-1.5 text-left text-sm text-slate-300">
                  <li>• Qulaqlıq taxın (binaural ritmlər üçün stereo lazımdır) və səsi rahat səviyyəyə qoyun.</li>
                  <li>• Rahat oturun, gözləriniz açıq və ya yumulu ola bilər.</li>
                  <li>
                    • Zaman-zaman <b className="text-amber-300">səs siqnalı (bip)</b> çalınacaq — eşidən kimi{' '}
                    <b className="text-amber-300">Space</b> düyməsinə və ya "Siqnalı eşitdim" düyməsinə basın.
                  </li>
                  <li>• Seans 4 mərhələdən ibarətdir; sonunda beyin xəritəsi hazırlanacaq.</li>
                </ul>
                <button
                  onClick={start}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-7 py-3 font-bold text-slate-950 shadow-lg shadow-cyan-500/30 transition hover:scale-[1.03]"
                >
                  ▶ Seansı başlat
                </button>
              </div>
            </div>
          )}
          {mode === 'paused' && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/60 text-2xl font-bold text-white">
              ⏸ Fasilə
            </div>
          )}
          {mode === 'done' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-slate-950/80 text-center backdrop-blur-sm">
              <div className="h-12 w-12 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />
              <div className="text-xl font-bold text-white">Qeydiyyat tamamlandı</div>
              <div className="text-sm text-slate-300">Beyin xəritəsi hazırlanır…</div>
            </div>
          )}
        </div>

        {/* Mərhələ zolağı */}
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
          <div className="relative flex h-3 overflow-hidden rounded-full bg-slate-800">
            {PHASES.map((ph, i) => (
              <div
                key={ph.title}
                style={{ width: `${(ph.to - ph.from) * 100}%` }}
                className={`h-full border-r border-slate-950 ${['bg-amber-500/40', 'bg-cyan-500/40', 'bg-emerald-500/40', 'bg-pink-500/40'][i]}`}
              />
            ))}
            <div
              className="absolute inset-y-0 left-0 bg-white/50 transition-[width] duration-200"
              style={{ width: `${p * 100}%` }}
            />
          </div>
          <div className="mt-2 flex text-[11px] text-slate-400">
            {PHASES.map((ph) => (
              <div key={ph.title} style={{ width: `${(ph.to - ph.from) * 100}%` }} className="truncate pr-1">
                {ph.title}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Yan panel */}
      <aside className="space-y-4">
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">Dalğa zolaqları (nisbi güc)</h3>
          <div className="mt-3 space-y-3">
            {BANDS.map((b) => {
              const pct = (ui.amps[b.key] ** 2 / powTotal) * 100;
              return (
                <div key={b.key}>
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold" style={{ color: b.color }}>
                      {b.greek} {b.name} <span className="font-normal text-slate-500">{b.range}</span>
                    </span>
                    <span className="font-mono text-slate-300">{pct.toFixed(0)}%</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-800">
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{ width: `${Math.min(100, pct * 1.6)}%`, background: b.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">Səs və idarəetmə</h3>
          <div className="mt-3 flex items-center gap-3">
            <button
              onClick={toggleMute}
              className="rounded-lg bg-slate-800 px-3 py-2 text-lg hover:bg-slate-700"
              title={muted ? 'Səsi aç' : 'Səsi bağla'}
            >
              {muted ? '🔇' : '🔊'}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={(e) => changeVolume(parseFloat(e.target.value))}
              className="w-full accent-cyan-400"
            />
          </div>

          <div className="mt-4">
            <div className="text-xs text-slate-400">Seans sürəti</div>
            <div className="mt-1 grid grid-cols-3 gap-2">
              {[
                { v: 1, l: '1× real' },
                { v: 15, l: '15× sürətli' },
                { v: 60, l: '60× demo' },
              ].map((o) => (
                <button
                  key={o.v}
                  onClick={() => changeSpeed(o.v)}
                  className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                    speed === o.v ? 'bg-cyan-500 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {o.l}
                </button>
              ))}
            </div>
            {speed !== 1 && (
              <p className="mt-2 text-[11px] leading-snug text-amber-300/90">
                Sürətli rejimdə diqqət siqnalları (bip) verilmir; real nəticə üçün 1× seçin.
              </p>
            )}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              onClick={togglePause}
              disabled={mode === 'ready' || mode === 'done'}
              className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-40"
            >
              {mode === 'paused' ? '▶ Davam et' : '⏸ Fasilə'}
            </button>
            {confirmEnd ? (
              <button
                onClick={() => {
                  setConfirmEnd(false);
                  finish();
                }}
                disabled={mode === 'ready' || mode === 'done'}
                className="rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-40"
              >
                Bəli, bitir
              </button>
            ) : (
              <button
                onClick={() => setConfirmEnd(true)}
                disabled={mode === 'ready' || mode === 'done'}
                className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-700 disabled:opacity-40"
              >
                ⏹ Erkən bitir
              </button>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-400/30 bg-amber-400/5 p-5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300">Diqqət siqnalı testi</h3>
          <p className="mt-1 text-xs text-slate-400">Bip səsini eşidən kimi basın (Space).</p>
          <button
            onClick={respond}
            disabled={mode !== 'running'}
            className="mt-3 w-full rounded-xl bg-amber-400 py-4 text-base font-bold text-slate-950 transition active:scale-95 disabled:opacity-40"
          >
            🔔 Siqnalı eşitdim
          </button>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-lg bg-slate-800/70 py-2">
              <div className="font-mono text-lg font-bold text-white">{ui.beeps}</div>
              <div className="text-slate-400">siqnal</div>
            </div>
            <div className="rounded-lg bg-slate-800/70 py-2">
              <div className="font-mono text-lg font-bold text-emerald-400">{ui.hits}</div>
              <div className="text-slate-400">cavab</div>
            </div>
            <div className="rounded-lg bg-slate-800/70 py-2">
              <div className="font-mono text-lg font-bold text-red-400">{ui.misses}</div>
              <div className="text-slate-400">buraxılan</div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
