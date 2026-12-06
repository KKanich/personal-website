import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { noteToFrequency } from '../../src/assets/js/audio.js';

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 0.01, `${actual} is not ${expected}`);

test('AC-17 A4 is 440 Hz and every octave doubles the frequency', () => {
  assert.equal(noteToFrequency('A4'), 440);
  assert.equal(noteToFrequency('A5'), 880);
  assert.equal(noteToFrequency('A3'), 220);
  close(noteToFrequency('C4'), 261.63);
});

test('AC-17 a flat lowers and a sharp raises the note by one semitone', () => {
  close(noteToFrequency('Db4'), 277.18);
  assert.equal(noteToFrequency('Db4'), noteToFrequency('C#4'));
  assert.ok(noteToFrequency('Bb3') < noteToFrequency('B3'));
});

test('AC-19 a double flat lowers the note by two semitones, as in bar 2 of the melody', () => {
  assert.equal(noteToFrequency('Bbb4'), noteToFrequency('A4'));
  assert.equal(noteToFrequency('F##4'), noteToFrequency('G4'));
});

test('AC-17 a higher note has a higher frequency', () => {
  const upwards = ['Db3', 'Eb3', 'F3', 'Ab3', 'Bb3', 'Db4', 'F4', 'Bb5'].map(noteToFrequency);
  for (let i = 1; i < upwards.length; i += 1) assert.ok(upwards[i] > upwards[i - 1]);
});

test('AC-17 a name that is not a note is refused', () => {
  for (const wrong of ['H4', 'A', '4A', 'Abbb4', 'A#b4', '', 'a4']) {
    assert.throws(() => noteToFrequency(wrong), /Not a note name/, wrong);
  }
});

test('AC-19 every note of the saved melody is a note the piano has', async () => {
  const melody = JSON.parse(await readFile(new URL('../../content/melody.json', import.meta.url), 'utf8'));
  assert.equal(melody.steps.length, 46);
  for (const step of melody.steps) {
    assert.ok(step.notes.length >= 1, `bar ${step.bar}`);
    for (const note of step.notes) {
      const frequency = noteToFrequency(note);
      assert.ok(frequency > 27 && frequency < 4200, `${note} in bar ${step.bar}`);
    }
  }
});

test('AC-18 loading the sound module prepares no sound', () => {
  // Node has no AudioContext. The import at the top of this file would have failed
  // if the module tried to create one before the visitor presses something.
  assert.equal(typeof globalThis.AudioContext, 'undefined');
});
