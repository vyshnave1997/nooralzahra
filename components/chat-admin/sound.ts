/** New-message sounds of the staff console: five short tunes made in the browser, so there are no files to load. */

type Note = [freq: number, at: number, length: number];
type Tune = { id: string; name: string; hint: string; wave: OscillatorType; notes: Note[] };

export const TUNES: Tune[] = [
  { id: 'chime', name: 'Chime', hint: 'Two quick notes', wave: 'sine', notes: [[880, 0, 0.35], [1319, 0.12, 0.5], [880, 0.6, 0.35], [1319, 0.72, 0.6]] },
  { id: 'bells', name: 'Morning bells', hint: 'Slow and clear', wave: 'sine', notes: [[1047, 0, 1], [1319, 0.28, 1], [1568, 0.56, 1], [2093, 0.84, 1.4]] },
  { id: 'marimba', name: 'Marimba', hint: 'Light and cheerful', wave: 'triangle', notes: [[523, 0, 0.22], [659, 0.14, 0.22], [784, 0.28, 0.22], [1047, 0.42, 0.3], [784, 0.62, 0.22], [1047, 0.78, 0.5]] },
  { id: 'harp', name: 'Soft harp', hint: 'Quiet and gentle', wave: 'sine', notes: [[392, 0, 0.9], [494, 0.16, 0.9], [587, 0.32, 0.9], [784, 0.48, 0.9], [988, 0.64, 1.4]] },
  { id: 'alert', name: 'Busy desk', hint: 'Loud, for a noisy reception', wave: 'square', notes: [[988, 0, 0.14], [988, 0.2, 0.14], [1319, 0.4, 0.24], [988, 0.85, 0.14], [988, 1.05, 0.14], [1319, 1.25, 0.3]] },
];

export type SoundPrefs = { on: boolean; volume: number; tune: string };
const KEY = 'noor-admin-sound';
const DEFAULT: SoundPrefs = { on: true, volume: 70, tune: 'chime' };

export function loadSound(): SoundPrefs {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw || raw === 'on') return DEFAULT;
    if (raw === 'off') return { ...DEFAULT, on: false }; // saved before there was a volume
    const p = JSON.parse(raw) as Partial<SoundPrefs>;
    return {
      on: p.on !== false,
      volume: Math.min(100, Math.max(0, Number(p.volume ?? DEFAULT.volume) || 0)),
      tune: TUNES.some((t) => t.id === p.tune) ? p.tune! : DEFAULT.tune,
    };
  } catch {
    return DEFAULT;
  }
}
export function saveSound(p: SoundPrefs) {
  try { window.localStorage.setItem(KEY, JSON.stringify(p)); } catch { /* private mode */ }
}

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let lastAt = 0;

function audio() {
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  ctx = ctx || new Ctx();
  return ctx;
}
/** Browsers keep sound off until the first click or key press on the page. */
export function unlockAudio() {
  try {
    if (audio().state !== 'running') void audio().resume();
  } catch { /* no audio */ }
}

/** Plays the chosen tune. `preview` plays it even while sound is off, and cuts short the one before. */
export function playSound(p: SoundPrefs, preview = false) {
  if (!preview && (!p.on || Date.now() - lastAt < 2000)) return; // several messages at once ring once
  lastAt = Date.now();
  const tune = TUNES.find((t) => t.id === p.tune) || TUNES[0];
  try {
    const ac = audio();
    if (ac.state !== 'running') void ac.resume();
    master?.disconnect();
    master = ac.createGain();
    // Squared, because loudness is heard that way: 50 sounds like half of 100.
    master.gain.value = (p.volume / 100) ** 2 * (tune.wave === 'square' ? 0.35 : 0.9);
    master.connect(ac.destination);
    const t0 = ac.currentTime + 0.03;
    for (const [freq, at, length] of tune.notes) {
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = tune.wave;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t0 + at);
      g.gain.exponentialRampToValueAtTime(0.5, t0 + at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + at + length);
      o.connect(g).connect(master);
      o.start(t0 + at);
      o.stop(t0 + at + length + 0.02);
    }
  } catch { /* no audio */ }
}
