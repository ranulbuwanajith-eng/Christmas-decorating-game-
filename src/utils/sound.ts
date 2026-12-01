class FestiveAudio {
  private ctx: AudioContext | null = null;
  public muted = false;

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0,
    slideToFreq?: number
  ) {
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideToFreq) {
      osc.frequency.exponentialRampToValueAtTime(slideToFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playStoragePickup() {
    this.playTone(220, 0.12, 'triangle', 0.09, 0, 310);
    this.playTone(330, 0.14, 'sine', 0.06, 0.05);
  }

  public playAssembleWood() {
    this.playTone(145, 0.11, 'triangle', 0.11, 0, 95);
    this.playTone(290, 0.09, 'sine', 0.05, 0.02);
  }

  public playFluffBranch() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    // Soft pine-needle brush noise burst
    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.45));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.value = 0.09;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    this.playTone(440, 0.12, 'sine', 0.04, 0.03, 520);
  }

  public playLightBulb(index = 0) {
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
    const freq = scale[index % scale.length];
    this.playTone(freq, 0.25, 'sine', 0.07);
    this.playTone(freq * 1.5, 0.18, 'triangle', 0.03, 0.02);
  }

  public playOrnamentPlace() {
    this.playTone(784, 0.18, 'sine', 0.07, 0);
    this.playTone(1174.66, 0.22, 'sine', 0.04, 0.03);
  }

  public playHayFill() {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.18);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.5));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 2600;
    filter.Q.value = 0.8;

    const gain = ctx.createGain();
    gain.gain.value = 0.08;

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    this.playTone(392, 0.16, 'sine', 0.04, 0.04);
  }

  public playStatuePlace() {
    this.playTone(587.33, 0.18, 'sine', 0.06, 0);
    this.playTone(880, 0.24, 'triangle', 0.035, 0.04);
  }

  public playStageChime() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.35, 'sine', 0.065, idx * 0.08);
    });
  }

  public playFinaleChime() {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.55, 'sine', 0.075, idx * 0.09);
      this.playTone(n * 0.5, 0.5, 'triangle', 0.035, idx * 0.09);
    });
  }
}

export const soundFX = new FestiveAudio();
