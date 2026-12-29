// Procedural Web Audio API sound engine for SALLE DUEL (zero external audio files).

export class SalleAudio {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private ambienceGain: GainNode | null = null;
  private ambienceSource: AudioBufferSourceNode | null = null;
  public sfxEnabled = true;
  public ambienceEnabled = true;

  unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.buildNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.syncAmbience();
  }

  private buildNoiseBuffer(): void {
    if (!this.ctx) return;
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  setSfxEnabled(on: boolean): void {
    this.sfxEnabled = on;
  }

  setAmbienceEnabled(on: boolean): void {
    this.ambienceEnabled = on;
    this.syncAmbience();
  }

  private syncAmbience(): void {
    if (!this.ctx || !this.noiseBuffer) return;
    if (this.ambienceEnabled && !this.ambienceSource) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 340;
      filter.Q.value = 0.65;

      const gain = this.ctx.createGain();
      gain.gain.value = 0.018;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
      this.ambienceSource = src;
      this.ambienceGain = gain;
    } else if (this.ambienceGain) {
      this.ambienceGain.gain.setTargetAtTime(this.ambienceEnabled ? 0.018 : 0, this.ctx.currentTime, 0.15);
    }
  }

  private ready(): AudioContext | null {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  playStep(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(115 + Math.random() * 22, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.055);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  playFrameLock(): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Crisp mechanical metallic clamp clack-clack
    [0, 0.07].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(idx === 0 ? 420 : 620, now + offset);
      osc.frequency.exponentialRampToValueAtTime(160, now + offset + 0.05);
      gain.gain.setValueAtTime(0.08, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.055);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.06);
    });
  }

  playSwing(): void {
    const ctx = this.ready();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.frequency.exponentialRampToValueAtTime(800, now + 0.09);
    filter.Q.value = 3.2;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.1);
  }

  playParry(perfect: boolean): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Metallic ringing steel overtones
    const freqs = perfect ? [1680, 2610, 3840] : [1320, 2120];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f + (Math.random() - 0.5) * 80, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, now + (perfect ? 0.24 : 0.13));
      const peak = perfect ? 0.12 / (i + 1) : 0.07 / (i + 1);
      gain.gain.setValueAtTime(peak, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (perfect ? 0.26 : 0.14));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + (perfect ? 0.27 : 0.15));
    });
  }

  playScoringBuzzer(kind: 'valid' | 'off' | 'double'): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Authentic European electronic scoring machine tone!
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    if (kind === 'off') {
      osc.type = 'sawtooth';
      osc2.type = 'square';
      osc.frequency.setValueAtTime(340, now);
      osc2.frequency.setValueAtTime(344, now);
      filter.type = 'lowpass';
      filter.frequency.value = 1100;
      gain.gain.setValueAtTime(0.075, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.36);
      osc2.stop(now + 0.36);
      return;
    }

    const baseFreq = kind === 'double' ? 1120 : 1280;
    osc.type = 'square';
    osc2.type = 'sawtooth';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc2.frequency.setValueAtTime(baseFreq * 1.005, now);
    filter.type = 'bandpass';
    filter.frequency.value = baseFreq;
    filter.Q.value = 2.0;

    gain.gain.setValueAtTime(0.095, now);
    gain.gain.setValueAtTime(0.09, now + 0.28);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.44);
    osc2.stop(now + 0.44);
  }

  playCrowdCheer(intensity = 0.7): void {
    const ctx = this.ready();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    // Soft applause bursts simulating clubmates cheering in the salle
    const bursts = 5;
    for (let i = 0; i < bursts; i += 1) {
      const start = now + i * 0.065 + Math.random() * 0.03;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 950 + Math.random() * 750;
      filter.Q.value = 1.6;
      const gain = ctx.createGain();
      const peak = 0.045 * intensity * (1 - i * 0.12);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(peak, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(start);
      src.stop(start + 0.2);
    }
  }

  playCallTone(step: 'engarde' | 'ready' | 'fence' | 'halt'): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    if (step === 'engarde') {
      osc.frequency.setValueAtTime(392, now);
    } else if (step === 'ready') {
      osc.frequency.setValueAtTime(494, now);
    } else if (step === 'fence') {
      osc.frequency.setValueAtTime(659, now);
      osc.frequency.setValueAtTime(784, now + 0.055);
    } else {
      osc.frequency.setValueAtTime(330, now);
      osc.frequency.exponentialRampToValueAtTime(247, now + 0.16);
    }
    gain.gain.setValueAtTime(0.065, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (step === 'fence' ? 0.16 : 0.12));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  playFanfare(win: boolean): void {
    const ctx = this.ready();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = win ? [523, 659, 784, 1046] : [392, 349, 311, 261];
    notes.forEach((n, idx) => {
      const t = now + idx * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n, t);
      gain.gain.setValueAtTime(0.085, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
    if (win) this.playCrowdCheer(1.0);
  }
}
