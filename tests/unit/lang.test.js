import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { LANGUAGES, pickLanguage } from '../../src/assets/js/lang.js';

test('AC-04 a language chosen before is the one the start page opens', () => {
  for (const lang of LANGUAGES) assert.equal(pickLanguage(lang), lang);
});

test('AC-04 a saved value that is not one of the three languages is ignored', () => {
  assert.equal(pickLanguage('xx'), null);
  assert.equal(pickLanguage(''), null);
});

test('AC-05 without a saved choice no language is picked for the visitor', () => {
  assert.equal(pickLanguage(null), null);
  assert.equal(pickLanguage(undefined), null);
});

test('AC-03 the script and the site data list the same languages', async () => {
  const site = JSON.parse(await readFile(new URL('../../content/site.json', import.meta.url), 'utf8'));
  assert.deepEqual([...LANGUAGES].sort(), [...site.languages].sort());
});
