export type OrchestraInstrument =
  | 'acoustic_grand_piano'
  | 'violin'
  | 'viola'
  | 'cello'
  | 'acoustic_guitar_nylon'
  | 'flute'
  | 'oboe'
  | 'orchestral_harp'
  | 'celesta'
  | 'string_ensemble_1'
  | 'french_horn';

export interface OrchestraNoteEvent {
  instrument: OrchestraInstrument;
  note: string;
  /** Start time in score beat units */
  start: number;
  /** Duration in score beat units */
  duration: number;
  /** Expressive velocity 0..1 */
  velocity: number;
}

export interface OrchestraScore {
  id: string;
  title: string;
  subtitle: string;
  /** Score beat units per minute */
  tempo: number;
  /** Phrase length in beat units for natural human rubato breathing */
  phraseBeats: number;
  /** Total loop length in score beat units */
  totalBeats: number;
  events: OrchestraNoteEvent[];
}

function addBrokenChord(
  events: OrchestraNoteEvent[],
  instrument: OrchestraInstrument,
  notes: string[],
  start: number,
  step: number,
  holdDuration: number,
  velocity: number
) {
  notes.forEach((note, i) => {
    events.push({
      instrument,
      note,
      start: start + i * step,
      duration: Math.max(0.8, holdDuration - i * step * 0.45),
      velocity: velocity * (i === 0 ? 1.04 : 0.92),
    });
  });
}

function addChord(
  events: OrchestraNoteEvent[],
  instrument: OrchestraInstrument,
  notes: string[],
  start: number,
  duration: number,
  velocity: number,
  rollStep = 0.045
) {
  notes.forEach((note, i) => {
    events.push({
      instrument,
      note,
      start: start + i * rollStep,
      duration,
      velocity,
    });
  });
}

function buildSilentNight(): OrchestraScore {
  const e: OrchestraNoteEvent[] = [];

  // Intimate Acoustic Guitar & Piano Intro by the fireplace (12 eighth-note units)
  addBrokenChord(e, 'acoustic_guitar_nylon', ['C3', 'G3', 'E4', 'G4', 'B4', 'E5'], 0, 1, 3.2, 0.52);
  addBrokenChord(e, 'acoustic_guitar_nylon', ['C3', 'G3', 'E4', 'D5', 'G4', 'E4'], 6, 1, 3.2, 0.48);
  addChord(e, 'acoustic_grand_piano', ['C3', 'G3', 'E4', 'B4'], 0, 6, 0.46, 0.06);
  addChord(e, 'acoustic_grand_piano', ['C3', 'G3', 'E4', 'G4'], 6, 6, 0.44, 0.06);
  e.push({ instrument: 'cello', note: 'C3', start: 0, duration: 12, velocity: 0.48 });

  // Stanza 1 (Guitar + Solo Violin + Cello + Parlor Piano) & Stanza 2 (Full Warm Home Chamber Ensemble)
  for (let pass = 0; pass < 2; pass++) {
    const o = 12 + pass * 72;
    const isEnsemble = pass === 1;
    const leadInst: OrchestraInstrument = isEnsemble ? 'violin' : 'flute';
    const dyn = isEnsemble ? 0.76 : 0.66;

    // Bars 1-2: Silent night, holy night (C)
    e.push({ instrument: leadInst, note: 'G4', start: o + 0, duration: 1.5, velocity: dyn });
    e.push({ instrument: leadInst, note: 'A4', start: o + 1.5, duration: 0.5, velocity: dyn * 0.9 });
    e.push({ instrument: leadInst, note: 'G4', start: o + 2, duration: 1, velocity: dyn * 0.94 });
    e.push({ instrument: leadInst, note: 'E4', start: o + 3, duration: 3, velocity: dyn * 0.85 });

    e.push({ instrument: leadInst, note: 'G4', start: o + 6, duration: 1.5, velocity: dyn });
    e.push({ instrument: leadInst, note: 'A4', start: o + 7.5, duration: 0.5, velocity: dyn * 0.9 });
    e.push({ instrument: leadInst, note: 'G4', start: o + 8, duration: 1, velocity: dyn * 0.94 });
    e.push({ instrument: leadInst, note: 'E4', start: o + 9, duration: 3, velocity: dyn * 0.85 });

    addBrokenChord(e, 'acoustic_guitar_nylon', ['C3', 'G3', 'E4', 'G4', 'C5', 'G4'], o, 1, 2.8, 0.5);
    addBrokenChord(e, 'acoustic_guitar_nylon', ['C3', 'G3', 'E4', 'G4', 'C5', 'E4'], o + 6, 1, 2.8, 0.48);
    addChord(e, 'acoustic_grand_piano', ['C3', 'G3', 'E4'], o, 6, 0.48, 0.055);
    addChord(e, 'acoustic_grand_piano', ['C3', 'G3', 'E4'], o + 6, 6, 0.46, 0.055);
    e.push({ instrument: 'cello', note: 'C3', start: o, duration: 6, velocity: 0.52 });
    e.push({ instrument: 'cello', note: 'E3', start: o + 6, duration: 6, velocity: 0.5 });
    if (isEnsemble) {
      e.push({ instrument: 'viola', note: 'E4', start: o, duration: 6, velocity: 0.48 });
      e.push({ instrument: 'viola', note: 'C4', start: o + 6, duration: 6, velocity: 0.48 });
      addChord(e, 'string_ensemble_1', ['E4', 'G4', 'C5'], o, 12, 0.36);
    }

    // Bars 3-4: All is calm (G7), all is bright (C)
    e.push({ instrument: leadInst, note: 'D5', start: o + 12, duration: 2, velocity: dyn * 1.04 });
    e.push({ instrument: leadInst, note: 'D5', start: o + 14, duration: 1, velocity: dyn * 0.98 });
    e.push({ instrument: leadInst, note: 'B4', start: o + 15, duration: 3, velocity: dyn * 0.92 });

    e.push({ instrument: leadInst, note: 'C5', start: o + 18, duration: 2, velocity: dyn * 1.05 });
    e.push({ instrument: leadInst, note: 'C5', start: o + 20, duration: 1, velocity: dyn });
    e.push({ instrument: leadInst, note: 'G4', start: o + 21, duration: 3, velocity: dyn * 0.88 });

    addBrokenChord(e, 'acoustic_guitar_nylon', ['G2', 'D3', 'G3', 'B3', 'F4', 'B4'], o + 12, 1, 2.8, 0.5);
    addBrokenChord(e, 'acoustic_guitar_nylon', ['C3', 'G3', 'E4', 'G4', 'C5', 'G4'], o + 18, 1, 2.8, 0.5);
    addChord(e, 'acoustic_grand_piano', ['G2', 'F3', 'B3', 'D4'], o + 12, 6, 0.5, 0.055);
    addChord(e, 'acoustic_grand_piano', ['C3', 'E3', 'G3', 'C4'], o + 18, 6, 0.5, 0.055);
    e.push({ instrument: 'cello', note: 'G2', start: o + 12, duration: 6, velocity: 0.54 });
    e.push({ instrument: 'cello', note: 'C3', start: o + 18, duration: 6, velocity: 0.54 });
    if (isEnsemble) {
      e.push({ instrument: 'oboe', note: 'F4', start: o + 15, duration: 3, velocity: 0.48 });
      e.push({ instrument: 'oboe', note: 'E4', start: o + 18, duration: 6, velocity: 0.48 });
    }

    // Bars 5-8: Round yon Virgin (F -> C, F -> C)
    [o + 24, o + 36].forEach((m, idx) => {
      const mInst: OrchestraInstrument = isEnsemble ? 'violin' : idx === 0 ? 'oboe' : 'violin';
      e.push({ instrument: mInst, note: 'A4', start: m + 0, duration: 2, velocity: dyn * 1.05 });
      e.push({ instrument: mInst, note: 'A4', start: m + 2, duration: 1, velocity: dyn * 0.98 });
      e.push({ instrument: mInst, note: 'C5', start: m + 3, duration: 1.5, velocity: dyn * 1.08 });
      e.push({ instrument: mInst, note: 'B4', start: m + 4.5, duration: 0.5, velocity: dyn });
      e.push({ instrument: mInst, note: 'A4', start: m + 5, duration: 1, velocity: dyn * 0.94 });

      e.push({ instrument: mInst, note: 'G4', start: m + 6, duration: 1.5, velocity: dyn });
      e.push({ instrument: mInst, note: 'A4', start: m + 7.5, duration: 0.5, velocity: dyn * 0.92 });
      e.push({ instrument: mInst, note: 'G4', start: m + 8, duration: 1, velocity: dyn * 0.92 });
      e.push({ instrument: mInst, note: 'E4', start: m + 9, duration: 3, velocity: dyn * 0.86 });

      addBrokenChord(e, 'acoustic_guitar_nylon', ['F2', 'C3', 'F3', 'A3', 'C4', 'F4'], m, 1, 2.8, 0.5);
      addBrokenChord(e, 'acoustic_guitar_nylon', ['C3', 'G3', 'E4', 'G4', 'C5', 'G4'], m + 6, 1, 2.8, 0.48);
      addChord(e, 'acoustic_grand_piano', ['F2', 'C3', 'A3', 'C4'], m, 6, 0.52, 0.055);
      addChord(e, 'acoustic_grand_piano', ['C3', 'G3', 'E4'], m + 6, 6, 0.48, 0.055);
      e.push({ instrument: 'cello', note: 'F2', start: m, duration: 6, velocity: 0.54 });
      e.push({ instrument: 'cello', note: 'C3', start: m + 6, duration: 6, velocity: 0.52 });
      if (isEnsemble) {
        addChord(e, 'string_ensemble_1', ['C4', 'F4', 'A4'], m, 6, 0.42);
        addChord(e, 'string_ensemble_1', ['C4', 'E4', 'G4'], m + 6, 6, 0.38);
      }
    });

    // Bars 9-12: Sleep in heavenly peace
    const peak = o + 48;
    e.push({ instrument: 'violin', note: 'D5', start: peak + 0, duration: 2, velocity: dyn * 1.1 });
    e.push({ instrument: 'violin', note: 'D5', start: peak + 2, duration: 1, velocity: dyn * 1.04 });
    e.push({ instrument: 'violin', note: 'F5', start: peak + 3, duration: 1.5, velocity: dyn * 1.12 });
    e.push({ instrument: 'violin', note: 'D5', start: peak + 4.5, duration: 0.5, velocity: dyn * 1.02 });
    e.push({ instrument: 'violin', note: 'B4', start: peak + 5, duration: 1, velocity: dyn * 0.96 });

    e.push({ instrument: 'violin', note: 'C5', start: peak + 6, duration: 3, velocity: dyn * 1.1 });
    e.push({ instrument: 'violin', note: 'E5', start: peak + 9, duration: 3, velocity: dyn * 1.02 });

    if (isEnsemble) {
      e.push({ instrument: 'flute', note: 'E5', start: peak + 6, duration: 3, velocity: 0.58 });
      e.push({ instrument: 'flute', note: 'G5', start: peak + 9, duration: 3, velocity: 0.54 });
      addChord(e, 'string_ensemble_1', ['F4', 'G4', 'B4'], peak, 6, 0.48);
      addChord(e, 'string_ensemble_1', ['E4', 'G4', 'C5'], peak + 6, 6, 0.5);
    }

    e.push({ instrument: leadInst, note: 'C5', start: peak + 12, duration: 1.5, velocity: dyn * 0.94 });
    e.push({ instrument: leadInst, note: 'G4', start: peak + 13.5, duration: 0.5, velocity: dyn * 0.88 });
    e.push({ instrument: leadInst, note: 'E4', start: peak + 14, duration: 1, velocity: dyn * 0.86 });
    e.push({ instrument: leadInst, note: 'G4', start: peak + 15, duration: 1.5, velocity: dyn * 0.84 });
    e.push({ instrument: leadInst, note: 'F4', start: peak + 16.5, duration: 0.5, velocity: dyn * 0.78 });
    e.push({ instrument: leadInst, note: 'D4', start: peak + 17, duration: 1, velocity: dyn * 0.74 });
    e.push({ instrument: leadInst, note: 'C4', start: peak + 18, duration: 6, velocity: dyn * 0.7 });

    addBrokenChord(e, 'acoustic_guitar_nylon', ['G2', 'D3', 'G3', 'B3', 'F4', 'B4'], peak, 1, 2.8, 0.52);
    addBrokenChord(e, 'acoustic_guitar_nylon', ['C3', 'G3', 'E4', 'G4', 'C5', 'E5'], peak + 6, 1, 2.8, 0.52);
    addBrokenChord(e, 'acoustic_guitar_nylon', ['G2', 'G3', 'C4', 'E4', 'F4', 'D4'], peak + 12, 1, 2.8, 0.45);
    addBrokenChord(e, 'acoustic_guitar_nylon', ['C3', 'G3', 'E4', 'G4', 'C5', 'E5'], peak + 18, 1, 4.0, 0.42);

    addChord(e, 'acoustic_grand_piano', ['G2', 'F3', 'B3', 'D4'], peak, 6, 0.54, 0.05);
    addChord(e, 'acoustic_grand_piano', ['C3', 'G3', 'E4', 'C5'], peak + 6, 6, 0.56, 0.055);
    addChord(e, 'acoustic_grand_piano', ['G2', 'E3', 'C4'], peak + 12, 3, 0.46, 0.05);
    addChord(e, 'acoustic_grand_piano', ['G2', 'F3', 'B3'], peak + 15, 3, 0.44, 0.05);
    addChord(e, 'acoustic_grand_piano', ['C3', 'G3', 'E4', 'G4'], peak + 18, 6, 0.42, 0.07);

    e.push({ instrument: 'cello', note: 'G2', start: peak, duration: 6, velocity: 0.56 });
    e.push({ instrument: 'cello', note: 'C3', start: peak + 6, duration: 6, velocity: 0.56 });
    e.push({ instrument: 'cello', note: 'G2', start: peak + 12, duration: 6, velocity: 0.48 });
    e.push({ instrument: 'cello', note: 'C3', start: peak + 18, duration: 6, velocity: 0.44 });
    e.push({ instrument: 'celesta', note: 'C6', start: peak + 20, duration: 4, velocity: 0.36 });
  }

  return {
    id: 'silent_night',
    title: 'Silent Night',
    subtitle: 'Violin, Piano, Guitar & Cello at Home',
    tempo: 98,
    phraseBeats: 12,
    totalBeats: 162,
    events: e,
  };
}

function buildWhatChildIsThis(): OrchestraScore {
  const e: OrchestraNoteEvent[] = [];

  // Key of E minor (6/8 Adagio, 6 units/bar): Acoustic Guitar + Flute + Violin + Cello
  addBrokenChord(e, 'acoustic_guitar_nylon', ['E2', 'B2', 'E3', 'G3', 'B3', 'E4'], 0, 1, 3.0, 0.52);
  addBrokenChord(e, 'acoustic_guitar_nylon', ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4'], 6, 1, 3.0, 0.48);
  e.push({ instrument: 'cello', note: 'E3', start: 0, duration: 6, velocity: 0.5 });
  e.push({ instrument: 'cello', note: 'D3', start: 6, duration: 6, velocity: 0.48 });

  // Pickup at beat 11: E4
  const addBar68 = (barStart: number, guitarNotes: string[], celloNote: string, pianoNotes: string[], vel = 0.5) => {
    addBrokenChord(e, 'acoustic_guitar_nylon', guitarNotes, barStart, 1, 2.8, vel);
    e.push({ instrument: 'cello', note: celloNote, start: barStart, duration: 6, velocity: vel });
    addChord(e, 'acoustic_grand_piano', pianoNotes, barStart, 6, vel * 0.88, 0.055);
  };

  // Two lyrical passes: Flute lead then Violin + Viola + Strings
  for (let pass = 0; pass < 2; pass++) {
    const o = 12 + pass * 96;
    const lead: OrchestraInstrument = pass === 0 ? 'flute' : 'violin';
    const dyn = pass === 0 ? 0.68 : 0.78;

    e.push({ instrument: lead, note: 'E4', start: o - 1, duration: 1, velocity: dyn * 0.88 });

    // "What Child is this, who laid to rest, on Mary's lap is sleeping?"
    addBar68(o + 0, ['E2', 'B2', 'E3', 'G3', 'B3', 'E4'], 'E3', ['E3', 'B3', 'G4'], 0.5);
    e.push({ instrument: lead, note: 'G4', start: o + 0, duration: 2, velocity: dyn });
    e.push({ instrument: lead, note: 'A4', start: o + 2, duration: 1, velocity: dyn * 0.94 });
    e.push({ instrument: lead, note: 'B4', start: o + 3, duration: 1.5, velocity: dyn * 1.02 });
    e.push({ instrument: lead, note: 'C5', start: o + 4.5, duration: 0.5, velocity: dyn * 0.96 });
    e.push({ instrument: lead, note: 'B4', start: o + 5, duration: 1, velocity: dyn * 0.92 });

    addBar68(o + 6, ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4'], 'D3', ['D3', 'A3', 'F#4'], 0.5);
    e.push({ instrument: lead, note: 'A4', start: o + 6, duration: 2, velocity: dyn * 0.95 });
    e.push({ instrument: lead, note: 'F#4', start: o + 8, duration: 1, velocity: dyn * 0.88 });
    e.push({ instrument: lead, note: 'D4', start: o + 9, duration: 1.5, velocity: dyn * 0.9 });
    e.push({ instrument: lead, note: 'E4', start: o + 10.5, duration: 0.5, velocity: dyn * 0.88 });
    e.push({ instrument: lead, note: 'F#4', start: o + 11, duration: 1, velocity: dyn * 0.9 });

    addBar68(o + 12, ['C3', 'G3', 'C4', 'E4', 'G4', 'C5'], 'C3', ['C3', 'G3', 'E4'], 0.52);
    e.push({ instrument: lead, note: 'G4', start: o + 12, duration: 2, velocity: dyn });
    e.push({ instrument: lead, note: 'E4', start: o + 14, duration: 1, velocity: dyn * 0.92 });
    e.push({ instrument: lead, note: 'E4', start: o + 15, duration: 1.5, velocity: dyn * 0.94 });
    e.push({ instrument: lead, note: 'D#4', start: o + 16.5, duration: 0.5, velocity: dyn * 0.88 });
    e.push({ instrument: lead, note: 'E4', start: o + 17, duration: 1, velocity: dyn * 0.9 });

    addBar68(o + 18, ['B2', 'F#3', 'B3', 'D#4', 'F#4', 'B4'], 'B2', ['B2', 'F#3', 'D#4'], 0.5);
    e.push({ instrument: lead, note: 'F#4', start: o + 18, duration: 3, velocity: dyn * 0.92 });
    e.push({ instrument: lead, note: 'B3', start: o + 21, duration: 2, velocity: dyn * 0.84 });
    e.push({ instrument: lead, note: 'E4', start: o + 23, duration: 1, velocity: dyn * 0.88 });

    // Second line: "...is sleeping"
    addBar68(o + 24, ['E2', 'B2', 'E3', 'G3', 'B3', 'E4'], 'E3', ['E3', 'B3', 'G4'], 0.52);
    e.push({ instrument: lead, note: 'G4', start: o + 24, duration: 2, velocity: dyn });
    e.push({ instrument: lead, note: 'A4', start: o + 26, duration: 1, velocity: dyn * 0.95 });
    e.push({ instrument: lead, note: 'B4', start: o + 27, duration: 1.5, velocity: dyn * 1.04 });
    e.push({ instrument: lead, note: 'C5', start: o + 28.5, duration: 0.5, velocity: dyn * 0.98 });
    e.push({ instrument: lead, note: 'B4', start: o + 29, duration: 1, velocity: dyn * 0.94 });

    addBar68(o + 30, ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4'], 'D3', ['D3', 'A3', 'F#4'], 0.52);
    e.push({ instrument: lead, note: 'A4', start: o + 30, duration: 2, velocity: dyn * 0.95 });
    e.push({ instrument: lead, note: 'F#4', start: o + 32, duration: 1, velocity: dyn * 0.9 });
    e.push({ instrument: lead, note: 'D4', start: o + 33, duration: 1.5, velocity: dyn * 0.9 });
    e.push({ instrument: lead, note: 'E4', start: o + 34.5, duration: 0.5, velocity: dyn * 0.88 });
    e.push({ instrument: lead, note: 'F#4', start: o + 35, duration: 1, velocity: dyn * 0.9 });

    addBar68(o + 36, ['C3', 'G3', 'B3', 'D#4', 'F#4', 'B4'], 'B2', ['B2', 'G3', 'D#4'], 0.54);
    e.push({ instrument: lead, note: 'G4', start: o + 36, duration: 1.5, velocity: dyn * 0.98 });
    e.push({ instrument: lead, note: 'F#4', start: o + 37.5, duration: 0.5, velocity: dyn * 0.94 });
    e.push({ instrument: lead, note: 'E4', start: o + 38, duration: 1, velocity: dyn * 0.92 });
    e.push({ instrument: lead, note: 'D#4', start: o + 39, duration: 1.5, velocity: dyn * 0.9 });
    e.push({ instrument: lead, note: 'C#4', start: o + 40.5, duration: 0.5, velocity: dyn * 0.86 });
    e.push({ instrument: lead, note: 'D#4', start: o + 41, duration: 1, velocity: dyn * 0.88 });

    addBar68(o + 42, ['E2', 'B2', 'E3', 'G3', 'B3', 'E4'], 'E2', ['E2', 'B2', 'G3', 'E4'], 0.52);
    e.push({ instrument: lead, note: 'E4', start: o + 42, duration: 5, velocity: dyn * 0.92 });

    // Refrain: "This, this is Christ the King!"
    const r = o + 48;
    addBar68(r + 0, ['G2', 'D3', 'G3', 'B3', 'D4', 'G4'], 'G2', ['G2', 'D3', 'B3', 'G4'], 0.6);
    e.push({ instrument: 'violin', note: 'D5', start: r + 0, duration: 3, velocity: dyn * 1.12 });
    e.push({ instrument: 'violin', note: 'D5', start: r + 3, duration: 1.5, velocity: dyn * 1.06 });
    e.push({ instrument: 'violin', note: 'C5', start: r + 4.5, duration: 0.5, velocity: dyn });
    e.push({ instrument: 'violin', note: 'B4', start: r + 5, duration: 1, velocity: dyn * 0.96 });
    if (pass === 1) {
      addChord(e, 'string_ensemble_1', ['G4', 'B4', 'D5'], r, 6, 0.44);
    }

    addBar68(r + 6, ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4'], 'D3', ['D3', 'A3', 'F#4'], 0.58);
    e.push({ instrument: 'violin', note: 'A4', start: r + 6, duration: 2, velocity: dyn * 1.02 });
    e.push({ instrument: 'violin', note: 'F#4', start: r + 8, duration: 1, velocity: dyn * 0.95 });
    e.push({ instrument: 'violin', note: 'D4', start: r + 9, duration: 1.5, velocity: dyn * 0.94 });
    e.push({ instrument: 'violin', note: 'E4', start: r + 10.5, duration: 0.5, velocity: dyn * 0.92 });
    e.push({ instrument: 'violin', note: 'F#4', start: r + 11, duration: 1, velocity: dyn * 0.94 });

    addBar68(r + 12, ['C3', 'G3', 'C4', 'E4', 'G4', 'C5'], 'C3', ['C3', 'G3', 'E4'], 0.58);
    e.push({ instrument: 'violin', note: 'G4', start: r + 12, duration: 2, velocity: dyn * 1.04 });
    e.push({ instrument: 'violin', note: 'E4', start: r + 14, duration: 1, velocity: dyn * 0.94 });
    e.push({ instrument: 'violin', note: 'E4', start: r + 15, duration: 1.5, velocity: dyn * 0.95 });
    e.push({ instrument: 'violin', note: 'D#4', start: r + 16.5, duration: 0.5, velocity: dyn * 0.9 });
    e.push({ instrument: 'violin', note: 'E4', start: r + 17, duration: 1, velocity: dyn * 0.92 });

    addBar68(r + 18, ['B2', 'F#3', 'B3', 'D#4', 'F#4', 'B4'], 'B2', ['B2', 'F#3', 'D#4'], 0.56);
    e.push({ instrument: 'violin', note: 'F#4', start: r + 18, duration: 3, velocity: dyn * 0.94 });
    e.push({ instrument: 'violin', note: 'D#4', start: r + 21, duration: 2, velocity: dyn * 0.88 });
    e.push({ instrument: 'violin', note: 'B3', start: r + 23, duration: 1, velocity: dyn * 0.86 });

    // "Haste, haste to bring Him laud..."
    addBar68(r + 24, ['G2', 'D3', 'G3', 'B3', 'D4', 'G4'], 'G2', ['G2', 'D3', 'B3', 'G4'], 0.62);
    e.push({ instrument: 'violin', note: 'D5', start: r + 24, duration: 3, velocity: dyn * 1.12 });
    e.push({ instrument: 'violin', note: 'D5', start: r + 27, duration: 1.5, velocity: dyn * 1.06 });
    e.push({ instrument: 'violin', note: 'C5', start: r + 28.5, duration: 0.5, velocity: dyn });
    e.push({ instrument: 'violin', note: 'B4', start: r + 29, duration: 1, velocity: dyn * 0.98 });

    addBar68(r + 30, ['D2', 'A2', 'D3', 'F#3', 'A3', 'D4'], 'D3', ['D3', 'A3', 'F#4'], 0.58);
    e.push({ instrument: 'violin', note: 'A4', start: r + 30, duration: 2, velocity: dyn * 1.02 });
    e.push({ instrument: 'violin', note: 'F#4', start: r + 32, duration: 1, velocity: dyn * 0.95 });
    e.push({ instrument: 'violin', note: 'D4', start: r + 33, duration: 1.5, velocity: dyn * 0.94 });
    e.push({ instrument: 'violin', note: 'E4', start: r + 34.5, duration: 0.5, velocity: dyn * 0.92 });
    e.push({ instrument: 'violin', note: 'F#4', start: r + 35, duration: 1, velocity: dyn * 0.94 });

    addBar68(r + 36, ['C3', 'G3', 'B3', 'D#4', 'F#4', 'B4'], 'B2', ['B2', 'G3', 'D#4'], 0.58);
    e.push({ instrument: 'violin', note: 'G4', start: r + 36, duration: 1.5, velocity: dyn });
    e.push({ instrument: 'violin', note: 'F#4', start: r + 37.5, duration: 0.5, velocity: dyn * 0.94 });
    e.push({ instrument: 'violin', note: 'E4', start: r + 38, duration: 1, velocity: dyn * 0.92 });
    e.push({ instrument: 'violin', note: 'D#4', start: r + 39, duration: 1.5, velocity: dyn * 0.9 });
    e.push({ instrument: 'violin', note: 'C#4', start: r + 40.5, duration: 0.5, velocity: dyn * 0.86 });
    e.push({ instrument: 'violin', note: 'D#4', start: r + 41, duration: 1, velocity: dyn * 0.88 });

    addBar68(r + 42, ['E2', 'B2', 'E3', 'G3', 'B3', 'E4'], 'E2', ['E2', 'B2', 'G3', 'E4'], 0.54);
    e.push({ instrument: 'violin', note: 'E4', start: r + 42, duration: 5, velocity: dyn * 0.9 });
  }

  return {
    id: 'what_child_is_this',
    title: 'What Child Is This',
    subtitle: 'Nylon Guitar, Flute, Violin & Cello',
    tempo: 108,
    phraseBeats: 12,
    totalBeats: 206,
    events: e,
  };
}

function buildTheFirstNoel(): OrchestraScore {
  const e: OrchestraNoteEvent[] = [];

  // Pastoral 3/4 Andante in D Major (6 eighth-note units per bar)
  addBrokenChord(e, 'acoustic_grand_piano', ['D3', 'A3', 'F#4', 'A4', 'D5', 'A4'], 0, 1, 3.0, 0.5);
  addBrokenChord(e, 'acoustic_grand_piano', ['D3', 'A3', 'F#4', 'A4', 'D5', 'A4'], 6, 1, 3.0, 0.46);
  e.push({ instrument: 'cello', note: 'D3', start: 0, duration: 12, velocity: 0.5 });
  e.push({ instrument: 'flute', note: 'F#5', start: 0, duration: 4, velocity: 0.52 });
  e.push({ instrument: 'flute', note: 'E5', start: 4, duration: 2, velocity: 0.48 });
  e.push({ instrument: 'flute', note: 'D5', start: 6, duration: 4, velocity: 0.48 });

  const o = 10;
  const addBar34 = (barStart: number, bass: string, chord: string[], vel = 0.5) => {
    e.push({ instrument: 'cello', note: bass, start: barStart, duration: 6, velocity: vel });
    addBrokenChord(e, 'acoustic_grand_piano', [bass, chord[0], chord[1], chord[2], chord[1], chord[0]], barStart, 1, 2.8, vel * 0.9);
    addChord(e, 'viola', [chord[0], chord[1]], barStart, 6, vel * 0.72);
  };

  e.push({ instrument: 'oboe', note: 'F#4', start: o + 0, duration: 1, velocity: 0.62 });
  e.push({ instrument: 'oboe', note: 'E4', start: o + 1, duration: 1, velocity: 0.6 });

  addBar34(12, 'D3', ['D4', 'F#4', 'A4'], 0.5);
  e.push({ instrument: 'oboe', note: 'D4', start: 12, duration: 3, velocity: 0.68 });
  e.push({ instrument: 'oboe', note: 'E4', start: 15, duration: 1, velocity: 0.64 });
  e.push({ instrument: 'oboe', note: 'F#4', start: 16, duration: 1, velocity: 0.66 });
  e.push({ instrument: 'oboe', note: 'G4', start: 17, duration: 1, velocity: 0.68 });

  addBar34(18, 'A2', ['E4', 'A4', 'C#5'], 0.52);
  e.push({ instrument: 'oboe', note: 'A4', start: 18, duration: 4, velocity: 0.72 });
  e.push({ instrument: 'oboe', note: 'B4', start: 22, duration: 1, velocity: 0.7 });
  e.push({ instrument: 'oboe', note: 'C#5', start: 23, duration: 1, velocity: 0.72 });

  addBar34(24, 'B2', ['D4', 'F#4', 'B4'], 0.54);
  e.push({ instrument: 'oboe', note: 'D5', start: 24, duration: 2, velocity: 0.76 });
  e.push({ instrument: 'oboe', note: 'C#5', start: 26, duration: 2, velocity: 0.72 });
  e.push({ instrument: 'oboe', note: 'B4', start: 28, duration: 2, velocity: 0.68 });

  addBar34(30, 'D3', ['D4', 'F#4', 'A4'], 0.52);
  e.push({ instrument: 'oboe', note: 'A4', start: 30, duration: 4, velocity: 0.7 });
  e.push({ instrument: 'oboe', note: 'B4', start: 34, duration: 1, velocity: 0.68 });
  e.push({ instrument: 'oboe', note: 'C#5', start: 35, duration: 1, velocity: 0.7 });

  addBar34(36, 'G2', ['D4', 'G4', 'B4'], 0.54);
  e.push({ instrument: 'oboe', note: 'D5', start: 36, duration: 2, velocity: 0.76 });
  e.push({ instrument: 'oboe', note: 'C#5', start: 38, duration: 2, velocity: 0.72 });
  e.push({ instrument: 'oboe', note: 'B4', start: 40, duration: 2, velocity: 0.7 });

  addBar34(42, 'D3', ['D4', 'F#4', 'A4'], 0.54);
  e.push({ instrument: 'oboe', note: 'A4', start: 42, duration: 2, velocity: 0.72 });
  e.push({ instrument: 'oboe', note: 'B4', start: 44, duration: 2, velocity: 0.74 });
  e.push({ instrument: 'oboe', note: 'C#5', start: 46, duration: 2, velocity: 0.76 });

  addBar34(48, 'G2', ['D4', 'G4', 'B4'], 0.54);
  e.push({ instrument: 'oboe', note: 'D5', start: 48, duration: 2, velocity: 0.78 });
  e.push({ instrument: 'oboe', note: 'A4', start: 50, duration: 2, velocity: 0.72 });
  e.push({ instrument: 'oboe', note: 'G4', start: 52, duration: 2, velocity: 0.68 });

  addBar34(54, 'D3', ['D4', 'F#4', 'A4'], 0.52);
  e.push({ instrument: 'oboe', note: 'F#4', start: 54, duration: 4, velocity: 0.7 });

  // Refrain: "Noel, Noel..." on Solo Violin & String Quartet
  e.push({ instrument: 'violin', note: 'F#4', start: 58, duration: 1, velocity: 0.74 });
  e.push({ instrument: 'violin', note: 'E4', start: 59, duration: 1, velocity: 0.7 });

  addBar34(60, 'D3', ['D4', 'F#4', 'A4'], 0.62);
  e.push({ instrument: 'violin', note: 'D4', start: 60, duration: 3, velocity: 0.8 });
  e.push({ instrument: 'violin', note: 'E4', start: 63, duration: 1, velocity: 0.76 });
  e.push({ instrument: 'violin', note: 'F#4', start: 64, duration: 1, velocity: 0.78 });
  e.push({ instrument: 'violin', note: 'G4', start: 65, duration: 1, velocity: 0.8 });

  addBar34(66, 'A2', ['E4', 'A4', 'C#5'], 0.64);
  e.push({ instrument: 'violin', note: 'A4', start: 66, duration: 4, velocity: 0.84 });
  e.push({ instrument: 'violin', note: 'D5', start: 70, duration: 1, velocity: 0.86 });
  e.push({ instrument: 'violin', note: 'C#5', start: 71, duration: 1, velocity: 0.84 });

  addBar34(72, 'B2', ['D4', 'F#4', 'B4'], 0.66);
  e.push({ instrument: 'violin', note: 'B4', start: 72, duration: 4, velocity: 0.86 });
  e.push({ instrument: 'violin', note: 'B4', start: 76, duration: 2, velocity: 0.82 });
  addChord(e, 'string_ensemble_1', ['D4', 'F#4', 'B4'], 72, 6, 0.44);

  addBar34(78, 'D3', ['D4', 'F#4', 'A4'], 0.64);
  e.push({ instrument: 'violin', note: 'A4', start: 78, duration: 4, velocity: 0.84 });
  e.push({ instrument: 'violin', note: 'D5', start: 82, duration: 1, velocity: 0.86 });
  e.push({ instrument: 'violin', note: 'C#5', start: 83, duration: 1, velocity: 0.84 });

  addBar34(84, 'G2', ['D4', 'G4', 'B4'], 0.66);
  e.push({ instrument: 'violin', note: 'B4', start: 84, duration: 2, velocity: 0.86 });
  e.push({ instrument: 'violin', note: 'A4', start: 86, duration: 2, velocity: 0.82 });
  e.push({ instrument: 'violin', note: 'G4', start: 88, duration: 2, velocity: 0.8 });

  addBar34(90, 'A2', ['E4', 'A4', 'C#5'], 0.66);
  e.push({ instrument: 'violin', note: 'A4', start: 90, duration: 2, velocity: 0.84 });
  e.push({ instrument: 'violin', note: 'B4', start: 92, duration: 2, velocity: 0.86 });
  e.push({ instrument: 'violin', note: 'C#5', start: 94, duration: 2, velocity: 0.88 });

  addBar34(96, 'G2', ['D4', 'G4', 'B4'], 0.64);
  e.push({ instrument: 'violin', note: 'D5', start: 96, duration: 2, velocity: 0.88 });
  e.push({ instrument: 'violin', note: 'A4', start: 98, duration: 2, velocity: 0.82 });
  e.push({ instrument: 'violin', note: 'G4', start: 100, duration: 2, velocity: 0.78 });

  addBar34(102, 'D3', ['D4', 'F#4', 'A4'], 0.58);
  e.push({ instrument: 'violin', note: 'F#4', start: 102, duration: 6, velocity: 0.8 });
  e.push({ instrument: 'flute', note: 'D5', start: 102, duration: 6, velocity: 0.55 });
  e.push({ instrument: 'orchestral_harp', note: 'D5', start: 102, duration: 4, velocity: 0.45 });

  return {
    id: 'first_noel',
    title: 'The First Noel',
    subtitle: 'Oboe, Violin, Piano & Cello',
    tempo: 158,
    phraseBeats: 12,
    totalBeats: 112,
    events: e,
  };
}

function buildOHolyNight(): OrchestraScore {
  const e: OrchestraNoteEvent[] = [];

  // Warm Parlor Piano, Harp, Cello & Violin 12/8 Arrangement
  addBrokenChord(e, 'acoustic_grand_piano', ['C3', 'G3', 'E4', 'G4', 'C5', 'G4', 'C3', 'G3', 'E4', 'G4', 'C5', 'E5'], 0, 1, 3.0, 0.48);
  e.push({ instrument: 'cello', note: 'C3', start: 0, duration: 12, velocity: 0.5 });

  const o = 12;
  const addBarAccomp = (barStart: number, bass1: string, bass2: string, chord1: string[], chord2: string[], vel = 0.52) => {
    e.push({ instrument: 'cello', note: bass1, start: barStart, duration: 6, velocity: vel });
    e.push({ instrument: 'cello', note: bass2, start: barStart + 6, duration: 6, velocity: vel });
    addBrokenChord(
      e,
      'acoustic_grand_piano',
      [bass1, ...chord1, chord1[1], chord1[0], bass2, ...chord2, chord2[1], chord2[0]].slice(0, 12),
      barStart,
      1,
      2.6,
      vel * 0.86
    );
    addChord(e, 'viola', [chord1[0], chord1[1]], barStart, 6, vel * 0.65);
    addChord(e, 'viola', [chord2[0], chord2[1]], barStart + 6, 6, vel * 0.65);
  };

  // "O holy night, the stars are brightly shining"
  addBarAccomp(o, 'C3', 'C3', ['C4', 'E4', 'G4'], ['C4', 'E4', 'G4'], 0.5);
  e.push({ instrument: 'cello', note: 'E4', start: o + 0, duration: 3, velocity: 0.72 });
  e.push({ instrument: 'cello', note: 'E4', start: o + 3, duration: 2, velocity: 0.68 });
  e.push({ instrument: 'cello', note: 'E4', start: o + 5, duration: 1, velocity: 0.65 });
  e.push({ instrument: 'violin', note: 'G4', start: o + 6, duration: 3, velocity: 0.72 });
  e.push({ instrument: 'violin', note: 'G4', start: o + 9, duration: 2, velocity: 0.68 });
  e.push({ instrument: 'violin', note: 'G4', start: o + 11, duration: 1, velocity: 0.66 });

  addBarAccomp(o + 12, 'F2', 'C3', ['C4', 'F4', 'A4'], ['C4', 'E4', 'G4'], 0.54);
  e.push({ instrument: 'violin', note: 'A4', start: o + 12, duration: 2, velocity: 0.74 });
  e.push({ instrument: 'violin', note: 'A4', start: o + 14, duration: 1, velocity: 0.7 });
  e.push({ instrument: 'violin', note: 'F4', start: o + 15, duration: 2, velocity: 0.72 });
  e.push({ instrument: 'violin', note: 'A4', start: o + 17, duration: 1, velocity: 0.74 });
  e.push({ instrument: 'violin', note: 'C5', start: o + 18, duration: 6, velocity: 0.78 });

  // "It is the night of our dear Savior's birth"
  addBarAccomp(o + 24, 'C3', 'C3', ['C4', 'E4', 'G4'], ['C4', 'E4', 'G4'], 0.52);
  e.push({ instrument: 'oboe', note: 'G4', start: o + 24, duration: 2, velocity: 0.68 });
  e.push({ instrument: 'oboe', note: 'G4', start: o + 26, duration: 1, velocity: 0.64 });
  e.push({ instrument: 'oboe', note: 'E4', start: o + 27, duration: 2, velocity: 0.64 });
  e.push({ instrument: 'oboe', note: 'D4', start: o + 29, duration: 1, velocity: 0.62 });
  e.push({ instrument: 'oboe', note: 'C4', start: o + 30, duration: 3, velocity: 0.64 });
  e.push({ instrument: 'oboe', note: 'E4', start: o + 33, duration: 2, velocity: 0.66 });
  e.push({ instrument: 'oboe', note: 'F4', start: o + 35, duration: 1, velocity: 0.66 });

  addBarAccomp(o + 36, 'G2', 'C3', ['D4', 'F4', 'B4'], ['C4', 'E4', 'G4'], 0.52);
  e.push({ instrument: 'oboe', note: 'G4', start: o + 36, duration: 3, velocity: 0.7 });
  e.push({ instrument: 'oboe', note: 'F4', start: o + 39, duration: 2, velocity: 0.64 });
  e.push({ instrument: 'oboe', note: 'D4', start: o + 41, duration: 1, velocity: 0.6 });
  e.push({ instrument: 'oboe', note: 'C4', start: o + 42, duration: 6, velocity: 0.62 });

  // "A thrill of hope..."
  addBarAccomp(o + 48, 'G2', 'D3', ['B3', 'D4', 'G4'], ['C4', 'F#4', 'A4'], 0.58);
  e.push({ instrument: 'violin', note: 'G4', start: o + 48, duration: 3, velocity: 0.74 });
  e.push({ instrument: 'violin', note: 'G4', start: o + 51, duration: 2, velocity: 0.72 });
  e.push({ instrument: 'violin', note: 'A4', start: o + 53, duration: 1, velocity: 0.74 });
  e.push({ instrument: 'violin', note: 'D4', start: o + 54, duration: 3, velocity: 0.7 });
  e.push({ instrument: 'violin', note: 'G4', start: o + 57, duration: 2, velocity: 0.76 });
  e.push({ instrument: 'violin', note: 'A4', start: o + 59, duration: 1, velocity: 0.78 });

  addBarAccomp(o + 60, 'G2', 'C3', ['B3', 'D4', 'G4'], ['C4', 'E4', 'G4'], 0.62);
  e.push({ instrument: 'violin', note: 'B4', start: o + 60, duration: 3, velocity: 0.78 });
  e.push({ instrument: 'violin', note: 'C5', start: o + 63, duration: 3, velocity: 0.8 });
  e.push({ instrument: 'violin', note: 'B4', start: o + 66, duration: 3, velocity: 0.76 });
  e.push({ instrument: 'violin', note: 'G4', start: o + 69, duration: 3, velocity: 0.74 });

  // "Fall on your knees! O hear the angel voices! O night divine!"
  addBarAccomp(o + 72, 'A2', 'C3', ['C4', 'E4', 'A4'], ['C4', 'E4', 'G4'], 0.68);
  addChord(e, 'string_ensemble_1', ['C4', 'E4', 'A4'], o + 72, 6, 0.48);
  addChord(e, 'string_ensemble_1', ['C4', 'E4', 'G4'], o + 78, 6, 0.5);
  e.push({ instrument: 'violin', note: 'A4', start: o + 72, duration: 3, velocity: 0.84 });
  e.push({ instrument: 'violin', note: 'A4', start: o + 75, duration: 2, velocity: 0.82 });
  e.push({ instrument: 'violin', note: 'B4', start: o + 77, duration: 1, velocity: 0.84 });
  e.push({ instrument: 'violin', note: 'C5', start: o + 78, duration: 4, velocity: 0.88 });
  e.push({ instrument: 'violin', note: 'A4', start: o + 82, duration: 2, velocity: 0.82 });
  addChord(e, 'french_horn', ['A3', 'E4'], o + 72, 6, 0.52);

  addBarAccomp(o + 84, 'C3', 'G2', ['C4', 'E4', 'G4'], ['B3', 'D4', 'G4'], 0.7);
  e.push({ instrument: 'violin', note: 'G4', start: o + 84, duration: 2, velocity: 0.8 });
  e.push({ instrument: 'violin', note: 'C5', start: o + 86, duration: 2, velocity: 0.84 });
  e.push({ instrument: 'violin', note: 'B4', start: o + 88, duration: 1, velocity: 0.82 });
  e.push({ instrument: 'violin', note: 'A4', start: o + 89, duration: 1, velocity: 0.8 });
  e.push({ instrument: 'violin', note: 'G4', start: o + 90, duration: 2, velocity: 0.8 });
  e.push({ instrument: 'violin', note: 'C5', start: o + 92, duration: 2, velocity: 0.84 });
  e.push({ instrument: 'violin', note: 'D5', start: o + 94, duration: 2, velocity: 0.88 });

  addBarAccomp(o + 96, 'C3', 'C3', ['E4', 'G4', 'C5'], ['E4', 'G4', 'C5'], 0.74);
  e.push({ instrument: 'violin', note: 'E5', start: o + 96, duration: 4, velocity: 0.9 });
  e.push({ instrument: 'violin', note: 'D5', start: o + 100, duration: 2, velocity: 0.84 });
  e.push({ instrument: 'violin', note: 'C5', start: o + 102, duration: 3, velocity: 0.86 });
  e.push({ instrument: 'violin', note: 'E5', start: o + 105, duration: 3, velocity: 0.88 });
  e.push({ instrument: 'flute', note: 'E5', start: o + 96, duration: 6, velocity: 0.58 });
  addChord(e, 'orchestral_harp', ['C4', 'E4', 'G4', 'C5', 'E5'], o + 96, 6, 0.55, 0.2);

  addBarAccomp(o + 108, 'G2', 'C3', ['F4', 'G4', 'D5'], ['E4', 'G4', 'C5'], 0.72);
  e.push({ instrument: 'violin', note: 'D5', start: o + 108, duration: 3, velocity: 0.88 });
  e.push({ instrument: 'violin', note: 'G5', start: o + 111, duration: 3, velocity: 0.92 });
  e.push({ instrument: 'violin', note: 'E5', start: o + 114, duration: 3, velocity: 0.86 });
  e.push({ instrument: 'violin', note: 'D5', start: o + 117, duration: 2, velocity: 0.8 });
  e.push({ instrument: 'violin', note: 'C5', start: o + 119, duration: 1, velocity: 0.76 });
  e.push({ instrument: 'flute', note: 'G5', start: o + 111, duration: 3, velocity: 0.6 });

  addBarAccomp(o + 120, 'G2', 'C3', ['F4', 'G4', 'B4'], ['E4', 'G4', 'C5'], 0.58);
  e.push({ instrument: 'violin', note: 'D5', start: o + 120, duration: 3, velocity: 0.78 });
  e.push({ instrument: 'violin', note: 'C5', start: o + 123, duration: 9, velocity: 0.74 });
  e.push({ instrument: 'celesta', note: 'C6', start: o + 123, duration: 6, velocity: 0.42 });

  return {
    id: 'o_holy_night',
    title: 'O Holy Night',
    subtitle: 'Violin, Piano, Cello & Harp at Home',
    tempo: 144,
    phraseBeats: 12,
    totalBeats: 146,
    events: e,
  };
}

export const CHRISTMAS_ORCHESTRA_SCORES: OrchestraScore[] = [
  buildSilentNight(),
  buildWhatChildIsThis(),
  buildTheFirstNoel(),
  buildOHolyNight(),
];
