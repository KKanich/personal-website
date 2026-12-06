import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { LANGUAGES, FALLBACK, pickLanguage } from '../../src/assets/js/lang.js';

test('AC-04 a saved choice wins over the browser language', () => {
  assert.equal(pickLanguage('kk', ['ru-RU', 'en']), 'kk');
});

test('AC-04 a saved value that is not one of the three languages is ignored', () => {
  assert.equal(pickLanguage('xx', ['ru']), 'ru');
  assert.equal(pickLanguage('', ['kk-KZ']), 'kk');
});

test('AC-05 without a saved choice the browser language decides', () => {
  assert.equal(pickLanguage(null, ['ru-RU']), 'ru');
  assert.equal(pickLanguage(null, ['kk-KZ', 'ru']), 'kk');
  assert.equal(pickLanguage(null, ['en-GB']), 'en');
  assert.equal(pickLanguage(null, ['RU']), 'ru');
});

test('AC-05 the first browser language that the site has is used', () => {
  assert.equal(pickLanguage(null, ['de-DE', 'ru', 'en']), 'ru');
  assert.equal(pickLanguage(null, ['en-US', 'ru']), 'en');
});

test('AC-05 any other browser language opens English', () => {
  assert.equal(pickLanguage(null, ['de-DE', 'fr']), 'en');
  assert.equal(pickLanguage(null, []), 'en');
  assert.equal(pickLanguage(null, undefined), 'en');
  assert.equal(pickLanguage(undefined, null), 'en');
});

test('AC-03 the script and the site data list the same languages', async () => {
  const site = JSON.parse(await readFile(new URL('../../content/site.json', import.meta.url), 'utf8'));
  assert.deepEqual([...LANGUAGES].sort(), [...site.languages].sort());
  assert.equal(FALLBACK, site.fallbackLanguage);
});
