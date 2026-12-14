// Synthesized mechanical key-click audio & exam-hall ambient keyboard clatter via Web Audio API

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private ambientActive = false;
  private ambientTimer: number | null = null;
  private ambientMasterGain: GainNode | null = null;
  private roomHumOsc: OscillatorNode | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const length = Math.floor(this.ctx.sampleRate * 0.05);
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  public playKeyClick(kind: 'normal' | 'space' | 'error' = 'normal') {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;

    // 1. Crisp switch transient (filtered noise burst)
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = kind === 'space' ? 1450 : kind === 'error' ? 950 : 2500 + (Math.random() * 320 - 160);
    filter.Q.value = kind === 'error' ? 1.8 : 2.4;

    const noiseGain = ctx.createGain();
    const peak = kind === 'error' ? 0.055 : kind === 'space' ? 0.095 : 0.08;
    noiseGain.gain.setValueAtTime(peak, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.018);

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);

    noise.start(now);
    noise.stop(now + 0.022);

    // 2. Subtle housing thock body
    const osc = ctx.createOscillator();
    osc.type = kind === 'error' ? 'sine' : 'triangle';
    const baseFreq = kind === 'space' ? 92 : kind === 'error' ? 78 : 148 + (Math.random() * 18 - 9);
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.022);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(kind === 'space' ? 0.075 : kind === 'error' ? 0.06 : 0.05, now);
    oscGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.024);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.026);
  }

  private playDistantKeystroke() {
    if (!this.ambientActive || !this.ctx || !this.noiseBuffer || !this.ambientMasterGain) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 900 + Math.random() * 1500;
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    const vol = 0.012 + Math.random() * 0.026;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.016 + Math.random() * 0.01);

    if (typeof ctx.createStereoPanner === 'function') {
      const pan = ctx.createStereoPanner();
      pan.pan.value = Math.random() * 1.6 - 0.8;
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(pan);
      pan.connect(this.ambientMasterGain);
    } else {
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ambientMasterGain);
    }

    noise.start(now);
    noise.stop(now + 0.03);
  }

  private scheduleNextBurst = () => {
    if (!this.ambientActive) return;

    // Occasionally fire 1-3 closely spaced clicks to mimic neighboring candidates typing words
    const burstCount = Math.random() < 0.3 ? 2 : 1;
    for (let i = 0; i < burstCount; i++) {
      window.setTimeout(() => {
        if (this.ambientActive) this.playDistantKeystroke();
      }, i * (35 + Math.random() * 55));
    }

    const delayMs = 75 + Math.random() * 185;
    this.ambientTimer = window.setTimeout(this.scheduleNextBurst, delayMs);
  };

  public startAmbientHallNoise() {
    if (this.ambientActive) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.ambientActive = true;
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.85, ctx.currentTime + 0.35);
    master.connect(ctx.destination);
    this.ambientMasterGain = master;

    // Very soft low room air floor
    const hum = ctx.createOscillator();
    hum.type = 'sine';
    hum.frequency.value = 60;
    const humGain = ctx.createGain();
    humGain.gain.value = 0.003;
    hum.connect(humGain);
    humGain.connect(master);
    hum.start();
    this.roomHumOsc = hum;

    this.scheduleNextBurst();
  }

  public stopAmbientHallNoise() {
    this.ambientActive = false;
    if (this.ambientTimer !== null) {
      window.clearTimeout(this.ambientTimer);
      this.ambientTimer = null;
    }
    if (this.roomHumOsc) {
      try {
        this.roomHumOsc.stop();
        this.roomHumOsc.disconnect();
      } catch {
        // Ignore already stopped oscillator
      }
      this.roomHumOsc = null;
    }
    if (this.ambientMasterGain) {
      try {
        this.ambientMasterGain.disconnect();
      } catch {
        // Ignore
      }
      this.ambientMasterGain = null;
    }
  }
}

export const soundEngine = new SoundEngine();
