import {
  CHRISTMAS_ORCHESTRA_SCORES,
  OrchestraInstrument,
  OrchestraNoteEvent,
  OrchestraScore,
} from '../data/christmasOrchestraScores';

export type OrchestraStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface OrchestraSnapshot {
  status: OrchestraStatus;
  trackIndex: number;
  trackTitle: string;
  trackSubtitle: string;
  volume: number;
  muted: boolean;
}

const SOUNDFONT_BASE = 'https://gleitz.github.io/midi-js-soundfonts/MusyngKite';

const SHARP_TO_FLAT: Record<string, string> = {
  'C#': 'Db',
  'D#': 'Eb',
  'F#': 'Gb',
  'G#': 'Ab',
  'A#': 'Bb',
};

function normalizeNoteToFlat(note: string): string {
  const match = note.match(/^([A-G]#?)(-?\d)$/);
  if (!match) return note;
  const [, pitch, oct] = match;
  return `${SHARP_TO_FLAT[pitch] ?? pitch}${oct}`;
}

function shiftOctave(note: string, delta: number): string | null {
  const match = note.match(/^([A-G]b?)(-?\d)$/);
  if (!match) return null;
  const nextOct = parseInt(match[2], 10) + delta;
  if (nextOct < 1 || nextOct > 7) return null;
  return `${match[1]}${nextOct}`;
}

/** Intimate semicircle seating around a cozy living-room fireplace */
const SECTION_PAN: Record<OrchestraInstrument, number> = {
  acoustic_guitar_nylon: -0.34,
  acoustic_grand_piano: -0.18,
  orchestral_harp: -0.28,
  french_horn: -0.22,
  violin: -0.12,
  flute: -0.05,
  oboe: 0.08,
  viola: 0.14,
  string_ensemble_1: 0.04,
  cello: 0.24,
  celesta: 0.3,
};

const SECTION_GAIN: Record<OrchestraInstrument, number> = {
  acoustic_grand_piano: 0.56,
  acoustic_guitar_nylon: 0.62,
  violin: 0.64,
  viola: 0.52,
  cello: 0.62,
  flute: 0.62,
  oboe: 0.6,
  orchestral_harp: 0.58,
  celesta: 0.45,
  string_ensemble_1: 0.44,
  french_horn: 0.48,
};

const BOWED_OR_WIND = new Set<OrchestraInstrument>([
  'violin',
  'viola',
  'cello',
  'flute',
  'oboe',
  'string_ensemble_1',
  'french_horn',
]);

interface DecodedSample {
  buffer: AudioBuffer;
  playbackRate: number;
}

class HomeChamberPlayer {
  private ctx: AudioContext | null = null;
  private dryBus: GainNode | null = null;
  private wetBus: GainNode | null = null;
  private masterGain: GainNode | null = null;
  private activeSources = new Set<AudioBufferSourceNode>();

  private sampleCache = new Map<string, DecodedSample | null>();
  private inFlightSamples = new Map<string, Promise<DecodedSample | null>>();

  private status: OrchestraStatus = 'idle';
  private trackIndex = 0;
  private volume = 0.58;
  private muted = false;

  private schedulerTimer: number | null = null;
  private nextBeatIndex = 0;
  private sortedEvents: OrchestraNoteEvent[] = [];
  private songStartTime = 0;
  private pausedAtSongSeconds = 0;
  private loadVersion = 0;

  private listeners = new Set<(snapshot: OrchestraSnapshot) => void>();

  public subscribe(listener: (snapshot: OrchestraSnapshot) => void): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSnapshot(): OrchestraSnapshot {
    const track = CHRISTMAS_ORCHESTRA_SCORES[this.trackIndex] ?? CHRISTMAS_ORCHESTRA_SCORES[0];
    return {
      status: this.status,
      trackIndex: this.trackIndex,
      trackTitle: track.title,
      trackSubtitle: track.subtitle,
      volume: this.volume,
      muted: this.muted,
    };
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  /**
   * Warm hardwood & soft-curtain living room impulse response (~0.75s),
   * giving close, natural in-home intimacy rather than a distant cathedral wash.
   */
  private createLivingRoomIR(ctx: AudioContext): AudioBuffer {
    const duration = 0.78;
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const buffer = ctx.createBuffer(2, length, rate);

    const earlyReflections = [0.006, 0.011, 0.017, 0.024, 0.033];

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / rate;
        const decay = Math.exp(-t * 5.2) * Math.min(1, t / 0.012);
        const white = (Math.random() * 2 - 1) * decay;
        lp = lp * 0.78 + white * 0.22;
        data[i] = lp * 0.42;
      }

      earlyReflections.forEach((delay, idx) => {
        const sampleIdx = Math.floor((delay + (ch === 1 ? 0.0025 : 0)) * rate);
        if (sampleIdx < length) {
          data[sampleIdx] += (idx % 2 === 0 ? 1 : -1) * (0.34 / (idx + 1));
        }
      });
    }

    return buffer;
  }

  private ensureAudioGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      const ctx = new AudioCtx();
      const dryBus = ctx.createGain();
      dryBus.gain.value = 0.85;

      const wetBus = ctx.createGain();
      wetBus.gain.value = 0.24;

      const convolver = ctx.createConvolver();
      convolver.buffer = this.createLivingRoomIR(ctx);

      const roomWarmth = ctx.createBiquadFilter();
      roomWarmth.type = 'lowpass';
      roomWarmth.frequency.value = 3400;

      const woodBody = ctx.createBiquadFilter();
      woodBody.type = 'lowshelf';
      woodBody.frequency.value = 160;
      woodBody.gain.value = 2.0;

      const closeAir = ctx.createBiquadFilter();
      closeAir.type = 'highshelf';
      closeAir.frequency.value = 6200;
      closeAir.gain.value = -2.4;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -15;
      compressor.knee.value = 18;
      compressor.ratio.value = 2.4;
      compressor.attack.value = 0.025;
      compressor.release.value = 0.28;

      const masterGain = ctx.createGain();
      masterGain.gain.value = this.muted ? 0 : this.volume;

      dryBus.connect(woodBody);
      wetBus.connect(convolver);
      convolver.connect(roomWarmth);
      roomWarmth.connect(woodBody);

      woodBody.connect(closeAir);
      closeAir.connect(compressor);
      compressor.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.ctx = ctx;
      this.dryBus = dryBus;
      this.wetBus = wetBus;
      this.masterGain = masterGain;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private async fetchNoteSample(
    ctx: AudioContext,
    instrument: OrchestraInstrument,
    flatNote: string
  ): Promise<AudioBuffer | null> {
    const url = `${SOUNDFONT_BASE}/${instrument}-mp3/${encodeURIComponent(flatNote)}.mp3`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const arrayBuf = await res.arrayBuffer();
    return await ctx.decodeAudioData(arrayBuf);
  }

  private loadSample(
    ctx: AudioContext,
    instrument: OrchestraInstrument,
    rawNote: string
  ): Promise<DecodedSample | null> {
    const flatNote = normalizeNoteToFlat(rawNote);
    const key = `${instrument}:${flatNote}`;
    if (this.sampleCache.has(key)) {
      return Promise.resolve(this.sampleCache.get(key) ?? null);
    }

    const existing = this.inFlightSamples.get(key);
    if (existing) return existing;

    const promise = (async (): Promise<DecodedSample | null> => {
      try {
        const direct = await this.fetchNoteSample(ctx, instrument, flatNote);
        if (direct) {
          const entry = { buffer: direct, playbackRate: 1 };
          this.sampleCache.set(key, entry);
          return entry;
        }

        for (const shift of [-1, 1, -2, 2]) {
          const alt = shiftOctave(flatNote, shift);
          if (!alt) continue;
          const altBuf = await this.fetchNoteSample(ctx, instrument, alt);
          if (altBuf) {
            const entry = { buffer: altBuf, playbackRate: Math.pow(2, -shift) };
            this.sampleCache.set(key, entry);
            return entry;
          }
        }

        this.sampleCache.set(key, null);
        return null;
      } catch {
        this.sampleCache.set(key, null);
        return null;
      } finally {
        this.inFlightSamples.delete(key);
      }
    })();

    this.inFlightSamples.set(key, promise);
    return promise;
  }

  private async preloadScore(ctx: AudioContext, score: OrchestraScore): Promise<boolean> {
    const uniquePairs = new Map<string, { instrument: OrchestraInstrument; note: string }>();
    for (const ev of score.events) {
      const flat = normalizeNoteToFlat(ev.note);
      const key = `${ev.instrument}:${flat}`;
      if (!uniquePairs.has(key) && !this.sampleCache.has(key)) {
        uniquePairs.set(key, { instrument: ev.instrument, note: flat });
      }
    }

    const list = Array.from(uniquePairs.values());
    const batchSize = 14;
    let loadedAny = false;

    for (let i = 0; i < list.length; i += batchSize) {
      const batch = list.slice(i, i + batchSize);
      const results = await Promise.all(
        batch.map((item) => this.loadSample(ctx, item.instrument, item.note))
      );
      if (results.some(Boolean)) loadedAny = true;
    }

    if (!loadedAny && list.length > 0) {
      for (const ev of score.events) {
        const k = `${ev.instrument}:${normalizeNoteToFlat(ev.note)}`;
        if (this.sampleCache.get(k)) return true;
      }
      return false;
    }

    return true;
  }

  /**
   * Continuous musical rubato mapping: phrases lean warmly forward mid-phrase
   * and gently linger at cadences & final measures like real musicians breathing together.
   */
  private mapBeatToSeconds(score: OrchestraScore, beat: number): number {
    const secPerBeat = 60 / score.tempo;
    const phrase = Math.max(6, score.phraseBeats);
    const breathWave = Math.sin((2 * Math.PI * beat) / phrase) * 0.045;
    const endingProgress = Math.max(0, (beat - (score.totalBeats - 12)) / 12);
    const cadenceRitard = endingProgress * endingProgress * 0.35;
    return (beat + breathWave + cadenceRitard) * secPerBeat;
  }

  private stopScheduledAudio() {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    this.activeSources.forEach((src) => {
      try {
        src.stop();
      } catch {
        // already stopped
      }
    });
    this.activeSources.clear();
  }

  private scheduleNote(ctx: AudioContext, ev: OrchestraNoteEvent, when: number, durationSec: number) {
    if (!this.dryBus || !this.wetBus) return;
    const key = `${ev.instrument}:${normalizeNoteToFlat(ev.note)}`;
    const sample = this.sampleCache.get(key);
    if (!sample) return;

    const source = ctx.createBufferSource();
    source.buffer = sample.buffer;
    source.playbackRate.value = sample.playbackRate;

    const noteGain = ctx.createGain();
    const panner = ctx.createStereoPanner();
    panner.pan.value = SECTION_PAN[ev.instrument] ?? 0;

    const isBowed = BOWED_OR_WIND.has(ev.instrument);
    const humanVelocity = ev.velocity * (0.94 + Math.random() * 0.12);
    const targetGain = Math.max(0.04, Math.min(1, humanVelocity)) * (SECTION_GAIN[ev.instrument] ?? 0.55);

    // Subtle human timing feel between live players
    const jitter = isBowed ? (Math.random() - 0.5) * 0.018 : (Math.random() - 0.5) * 0.012;
    const startAt = Math.max(ctx.currentTime + 0.01, when + jitter);

    if (isBowed) {
      const attack = ev.instrument === 'violin' || ev.instrument === 'cello' ? 0.065 : 0.05;
      const release = ev.instrument === 'violin' || ev.instrument === 'cello' ? 0.38 : 0.3;
      const sustainEnd = startAt + Math.max(attack + 0.04, durationSec);

      noteGain.gain.setValueAtTime(0.0001, startAt);
      noteGain.gain.linearRampToValueAtTime(targetGain, startAt + attack);
      noteGain.gain.setValueAtTime(targetGain * 0.93, sustainEnd);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, sustainEnd + release);

      source.connect(noteGain);
      noteGain.connect(panner);
      panner.connect(this.dryBus);
      panner.connect(this.wetBus);

      source.start(startAt);
      source.stop(sustainEnd + release + 0.04);
    } else {
      // Piano, Nylon Guitar, Harp, Celesta: natural sustain pedal / plucked wood resonance
      const pedalHold =
        ev.instrument === 'acoustic_grand_piano'
          ? Math.max(durationSec * 1.45, 1.55)
          : Math.max(durationSec * 1.3, 1.8);
      noteGain.gain.setValueAtTime(targetGain, startAt);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, startAt + pedalHold);

      source.connect(noteGain);
      noteGain.connect(panner);
      panner.connect(this.dryBus);
      panner.connect(this.wetBus);

      source.start(startAt);
      source.stop(startAt + pedalHold + 0.05);
    }

    this.activeSources.add(source);
    source.onended = () => {
      this.activeSources.delete(source);
    };
  }

  private startPlaybackLoop(ctx: AudioContext, score: OrchestraScore, offsetSec: number) {
    this.stopScheduledAudio();

    this.sortedEvents = [...score.events].sort((a, b) => a.start - b.start);
    this.songStartTime = ctx.currentTime + 0.08 - offsetSec;

    this.nextBeatIndex = this.sortedEvents.findIndex(
      (ev) => this.mapBeatToSeconds(score, ev.start) >= offsetSec - 0.01
    );
    if (this.nextBeatIndex === -1) {
      this.nextBeatIndex = this.sortedEvents.length;
    }

    const totalSongSec = this.mapBeatToSeconds(score, score.totalBeats);
    const lookaheadSec = 0.45;

    const tick = () => {
      if (!this.ctx || this.status !== 'playing') return;
      const now = this.ctx.currentTime;
      const elapsed = now - this.songStartTime;

      while (this.nextBeatIndex < this.sortedEvents.length) {
        const ev = this.sortedEvents[this.nextBeatIndex];
        const startSec = this.mapBeatToSeconds(score, ev.start);
        if (startSec > elapsed + lookaheadSec) break;
        const endSec = this.mapBeatToSeconds(score, ev.start + ev.duration);
        this.scheduleNote(this.ctx, ev, this.songStartTime + startSec, Math.max(0.12, endSec - startSec));
        this.nextBeatIndex++;
      }

      if (elapsed >= totalSongSec + 0.9) {
        this.nextTrack();
      }
    };

    tick();
    this.schedulerTimer = window.setInterval(tick, 120);
  }

  public async play(trackIdx?: number) {
    if (typeof trackIdx === 'number') {
      this.trackIndex =
        ((trackIdx % CHRISTMAS_ORCHESTRA_SCORES.length) + CHRISTMAS_ORCHESTRA_SCORES.length) %
        CHRISTMAS_ORCHESTRA_SCORES.length;
      this.pausedAtSongSeconds = 0;
    }

    const ctx = this.ensureAudioGraph();
    if (!ctx) {
      this.status = 'error';
      this.emit();
      return;
    }

    const score = CHRISTMAS_ORCHESTRA_SCORES[this.trackIndex];
    const myVersion = ++this.loadVersion;
    this.status = 'loading';
    this.emit();

    const ok = await this.preloadScore(ctx, score);
    if (myVersion !== this.loadVersion) return;

    if (!ok) {
      this.status = 'error';
      this.emit();
      return;
    }

    this.status = 'playing';
    this.emit();
    this.startPlaybackLoop(ctx, score, this.pausedAtSongSeconds);
  }

  public pause() {
    this.loadVersion++;
    if (this.ctx && this.status === 'playing') {
      this.pausedAtSongSeconds = Math.max(0, this.ctx.currentTime - this.songStartTime);
    }
    this.stopScheduledAudio();
    this.status = 'paused';
    this.emit();
  }

  public togglePlay() {
    if (this.status === 'playing' || this.status === 'loading') {
      this.pause();
    } else {
      void this.play();
    }
  }

  public nextTrack() {
    this.pausedAtSongSeconds = 0;
    void this.play((this.trackIndex + 1) % CHRISTMAS_ORCHESTRA_SCORES.length);
  }

  public setMuted(nextMuted: boolean) {
    this.muted = nextMuted;
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        nextMuted ? 0 : this.volume,
        this.ctx.currentTime,
        0.08
      );
    }
    this.emit();
  }

  public setVolume(nextVol: number) {
    this.volume = Math.max(0, Math.min(1, nextVol));
    if (this.ctx && this.masterGain && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.06);
    }
    this.emit();
  }
}

export const orchestraPlayer = new HomeChamberPlayer();
