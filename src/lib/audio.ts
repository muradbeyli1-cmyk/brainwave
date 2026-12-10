// Web Audio mühərriki: binaural ritmlər + yumşaq fon küyü + diqqət siqnalı (beep)
export class AudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private left: OscillatorNode | null = null;
  private right: OscillatorNode | null = null;
  private noise: AudioBufferSourceNode | null = null;
  private carrier = 210;
  private volume = 0.7;
  private muted = false;

  start() {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : this.volume;
    master.connect(ctx.destination);
    this.master = master;

    // Binaural tonlar (sol və sağ qulaq fərqli tezlik)
    const toneGain = ctx.createGain();
    toneGain.gain.value = 0.16;
    toneGain.connect(master);

    const mkOsc = (pan: number, freq: number) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      osc.connect(p).connect(toneGain);
      osc.start();
      return osc;
    };
    this.left = mkOsc(-1, this.carrier);
    this.right = mkOsc(1, this.carrier + 10);

    // Qəhvəyi küy (yağış / dəniz kimi sakitləşdirici fon)
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      let last = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.02 * white) / 1.02;
        d[i] = last * 3.5;
      }
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    noise.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 900;
    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.35;
    noise.connect(lp).connect(noiseGain).connect(master);
    noise.start();
    this.noise = noise;
  }

  /** Binaural fərq tezliyi (Hz) — beyin dalğası diapazonu */
  setBeat(hz: number) {
    if (!this.ctx || !this.left || !this.right) return;
    const t = this.ctx.currentTime;
    this.left.frequency.setTargetAtTime(this.carrier, t, 0.3);
    this.right.frequency.setTargetAtTime(this.carrier + hz, t, 0.3);
  }

  setVolume(v: number) {
    this.volume = v;
    if (this.ctx && this.master && !this.muted) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05);
  }

  setMuted(m: boolean) {
    this.muted = m;
    if (this.ctx && this.master) this.master.gain.setTargetAtTime(m ? 0 : this.volume, this.ctx.currentTime, 0.05);
  }

  pause() {
    if (this.ctx && this.ctx.state === 'running') void this.ctx.suspend();
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  /** Diqqət siqnalı — qısa yüksək tonlu bip */
  beep() {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.setValueAtTime(1175, t + 0.18);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.45, t + 0.02);
    g.gain.setValueAtTime(0.45, t + 0.32);
    g.gain.linearRampToValueAtTime(0, t + 0.4);
    osc.connect(g).connect(this.master);
    osc.start(t);
    osc.stop(t + 0.45);
  }

  /** Seans sonu — yumşaq akkord */
  chime() {
    if (!this.ctx || !this.master) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, t + i * 0.15);
      g.gain.linearRampToValueAtTime(0.25, t + i * 0.15 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.15 + 1.6);
      osc.connect(g).connect(this.master!);
      osc.start(t + i * 0.15);
      osc.stop(t + i * 0.15 + 1.7);
    });
  }

  stop() {
    try {
      this.left?.stop();
      this.right?.stop();
      this.noise?.stop();
    } catch {
      /* ignore */
    }
    if (this.ctx) void this.ctx.close();
    this.ctx = null;
    this.master = null;
    this.left = this.right = null;
    this.noise = null;
  }
}
