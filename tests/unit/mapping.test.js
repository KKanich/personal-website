import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { SCALE, ratingToNotes } from '../../src/assets/js/sonata/mapping.js';
import { noteToFrequency } from '../../src/assets/js/audio.js';

const lowestNote = SCALE[0];
const highestNote = SCALE.at(-1);

test('AC-17 the lowest rating gets the lowest note and the highest rating the highest note', () => {
  assert.deepEqual(ratingToNotes([442, 1774]), [lowestNote, highestNote]);
  assert.deepEqual(ratingToNotes([1774, 442]), [highestNote, lowestNote]);
});

test('AC-17 the notes keep the order of the contests', () => {
  const notes = ratingToNotes([1000, 500, 1500]);
  assert.equal(notes.length, 3);
  assert.equal(notes[1], lowestNote);
  assert.equal(notes[2], highestNote);
  assert.ok(SCALE.indexOf(notes[0]) > 0 && SCALE.indexOf(notes[0]) < SCALE.length - 1);
});

test('AC-17 a higher rating never sounds lower than a lower rating', async () => {
  const saved = JSON.parse(await readFile(new URL('../../content/rating.json', import.meta.url), 'utf8'));
  const ratings = saved.contests.map((contest) => contest.newRating);
  const pitch = ratingToNotes(ratings).map(noteToFrequency);
  assert.equal(pitch.length, ratings.length);
  for (let a = 0; a < ratings.length; a += 1) {
    for (let b = 0; b < ratings.length; b += 1) {
      if (ratings[a] > ratings[b]) assert.ok(pitch[a] >= pitch[b], `${ratings[a]} sounds lower than ${ratings[b]}`);
    }
  }
});

test('AC-17 equal ratings get the same note', () => {
  const notes = ratingToNotes([1200, 900, 1200, 1500]);
  assert.equal(notes[0], notes[2]);
});

test('AC-17 when all ratings are equal, or there is only one, the middle note is used', () => {
  const middle = SCALE[Math.floor((SCALE.length - 1) / 2)];
  assert.deepEqual(ratingToNotes([1500]), [middle]);
  assert.deepEqual(ratingToNotes([800, 800, 800]), [middle, middle, middle]);
});

test('AC-17 no ratings give no notes', () => {
  assert.deepEqual(ratingToNotes([]), []);
});

test('AC-17 the scale is five notes in each of three octaves, from low to high', () => {
  assert.equal(SCALE.length, 15);
  const pitch = SCALE.map(noteToFrequency);
  for (let i = 1; i < pitch.length; i += 1) assert.ok(pitch[i] > pitch[i - 1]);
  // one octave higher is the same note name with the next number
  assert.equal(noteToFrequency(SCALE[5]), noteToFrequency(SCALE[0]) * 2);
});
