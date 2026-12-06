// Sound made in the browser with the Web Audio API. There are no audio files.
// noteToFrequency does not touch the browser, so it is tested without one.

const SEMITONES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }; // distance from C inside one octave

// "A4" -> 440, "Db4" -> 277.18. A name is a letter, up to two # or b, and an octave number.
export function noteToFrequency(name) {
  const match = /^([A-G])(#{0,2}|b{0,2})(\d)$/.exec(name);
  if (!match) throw new Error(`Not a note name: ${name}`);
  const [, letter, accidental, octave] = match;
  // Each # is one key up, each b one key down. The melody has a double flat (Bbb4).
  const shift = accidental.startsWith('#') ? accidental.length : -accidental.length;
  // Number the keys so that A4 is 69 (the MIDI numbering). One key up multiplies
  // the frequency by the twelfth root of 2, so twelve keys up doubles it.
  const key = (Number(octave) + 1) * 12 + SEMITONES[letter] + shift;
  return 440 * 2 ** ((key - 69) / 12);
}

let context = null; // the browser's sound engine; created on the first press, never before
let master = null; // everything sounds through this one volume control

// Must be called from a press: browsers refuse to make sound before the visitor does something.
export function start() {
  if (!context) {
    context = new AudioContext();
    master = context.createGain();
    master.connect(context.destination);
  }
  if (context.state === 'suspended') context.resume();
}

// True when notes would be heard at once. Before the first press on a page the browser keeps
// the sound engine waiting; notes started then would pile up and all sound at the first press.
export const isRunning = () => context !== null && context.state === 'running';

// Plays the given notes together. Each note starts at once and fades out, like a struck string.
export function playNotes(names, seconds = 1.5) {
  if (!context) return;
  const now = context.currentTime;
  for (const name of names) {
    const oscillator = context.createOscillator();
    const volume = context.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = noteToFrequency(name);
    volume.gain.setValueAtTime(0.2, now);
    volume.gain.exponentialRampToValueAtTime(0.001, now + seconds);
    oscillator.connect(volume);
    volume.connect(master);
    oscillator.start(now);
    oscillator.stop(now + seconds);
  }
}

// Silence at once: whatever is still sounding loses its way to the speakers.
export function stop() {
  if (!context) return;
  master.disconnect();
  master = context.createGain();
  master.connect(context.destination);
}
