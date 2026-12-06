import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadContent, missingKeys } from '../../tools/lib/content.js';

const contentDir = fileURLToPath(new URL('../../content', import.meta.url));
const CYRILLIC = /[А-Яа-яЁё]/;
const KAZAKH_ONLY = /[ӘәҒғҚқҢңӨөҰұҮүҺһІі]/;

test('AC-20 a text that is missing or empty in one language is reported', () => {
  const texts = {
    en: { home: { lead: 'Hello', more: 'More' }, list: [{ text: 'One' }, { text: 'Two' }] },
    ru: { home: { lead: 'Привет' }, list: [{ text: 'Один' }, { text: 'Два' }] },
    kk: { home: { lead: '  ', more: 'Тағы' }, list: [{ text: 'Бір' }] },
  };
  assert.deepEqual(missingKeys(texts), ['kk: home.lead', 'kk: list.1.text', 'ru: home.more']);
});

test('AC-20 complete texts give no report', () => {
  assert.deepEqual(missingKeys({ en: { a: 'x' }, ru: { a: 'y' }, kk: { a: 'z' } }), []);
});

test('AC-06 the three language files have the same keys and no empty text', async () => {
  const { texts } = await loadContent(contentDir);
  assert.deepEqual(Object.keys(texts).sort(), ['en', 'kk', 'ru']);
  assert.deepEqual(missingKeys(texts), []);
});

test('AC-06 every page has a title, a description and a navigation label in each language', async () => {
  const { texts, site } = await loadContent(contentDir);
  for (const lang of site.languages) {
    for (const page of site.pages) {
      assert.ok(texts[lang][page].title.length > 3, `${lang} ${page} title`);
      assert.ok(texts[lang][page].description.length > 10, `${lang} ${page} description`);
      assert.ok(texts[lang].nav[page].length > 1, `${lang} ${page} nav`);
    }
  }
});

test('AC-06 Kazakh and Russian pages are written in Cyrillic, not left in English', async () => {
  const { texts, site } = await loadContent(contentDir);
  for (const lang of ['kk', 'ru']) {
    for (const page of site.pages) {
      assert.match(texts[lang][page].title, CYRILLIC, `${lang} ${page} title`);
      assert.match(texts[lang][page].description, CYRILLIC, `${lang} ${page} description`);
      assert.match(texts[lang].nav[page], CYRILLIC, `${lang} ${page} nav`);
    }
  }
});

// Names that are written the same in every language.
const NAMES = ['Kanich Website', 'Codeforces', 'Kanich', 'ICPC', 'WECODE', 'SDU'];

// Every text of a language file with its key: { a: { b: 'x' } } gives [['a.b', 'x']].
const everyText = (value, key = '') =>
  typeof value === 'string'
    ? [[key, value]]
    : Object.entries(value).flatMap(([name, inner]) => everyText(inner, key ? `${key}.${name}` : name));

test('AC-06 no Kazakh or Russian text is left in English: a text without Cyrillic is a number or a name', async () => {
  const { texts } = await loadContent(contentDir);
  for (const lang of ['kk', 'ru']) {
    for (const [key, value] of everyText(texts[lang])) {
      if (CYRILLIC.test(value)) continue;
      const rest = NAMES.reduce((text, name) => text.replaceAll(name, ''), value).replace(/\{\w+\}/g, '');
      assert.doesNotMatch(rest, /[A-Za-z]/, `${lang} ${key}: "${value}"`);
    }
  }
});

test('AC-06 the Kazakh text is Kazakh, not a copy of the Russian text', async () => {
  const { texts } = await loadContent(contentDir);
  assert.match(texts.kk.index.lead, KAZAKH_ONLY);
  assert.doesNotMatch(texts.ru.index.lead, KAZAKH_ONLY);
  assert.notEqual(texts.kk.index.lead, texts.ru.index.lead);
  assert.notEqual(texts.en.index.lead, texts.ru.index.lead);
});
