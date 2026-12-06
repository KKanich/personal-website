// The style rules of the design document that a program can check (S-01, S-02, S-03, S-05, S-07).
// The rest of AC-27, how the pages look next to the wireframe, stays a manual check.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const css = await readFile(new URL('../../src/assets/css/site.css', import.meta.url), 'utf8');
const rules = css.replace(/\/\*[\s\S]*?\*\//g, ''); // without the comments

test('AC-27 S-01 the stylesheet knows exactly three colours: paper, ink and one accent', () => {
  const hex = [...new Set(rules.match(/#[0-9a-f]{3,8}\b/gi).map((colour) => colour.toLowerCase()))];
  assert.deepEqual(hex.sort(), ['#16130f', '#1f3fd0', '#f7f3ea']);
  assert.doesNotMatch(rules, /\b(rgba?|hsla?)\(/i, 'no colour written in another form');
});

test('AC-27 S-02 and S-05 nothing is loaded by the stylesheet: no web font, no picture', () => {
  assert.doesNotMatch(rules, /@font-face|@import|url\(/i);
});

test('AC-27 S-03 straight edges: no rounded corners, shadows or gradients', () => {
  for (const [, radius] of rules.matchAll(/border-radius:\s*([^;}]+)/g)) assert.equal(radius.trim(), '0');
  assert.doesNotMatch(rules, /box-shadow|text-shadow|drop-shadow|gradient\(/i);
});

test('AC-27 S-07 nothing in the stylesheet moves by itself: no animation, no transition', () => {
  assert.doesNotMatch(rules, /animation|transition|@keyframes/i);
});
