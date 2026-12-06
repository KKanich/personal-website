// Reads the content files and checks that the three languages are complete.

import { readFile } from 'node:fs/promises';
import path from 'node:path';

async function readJson(file) {
  return JSON.parse(await readFile(file, 'utf8'));
}

// Loads everything in the content folder. Texts are grouped by language code.
export async function loadContent(dir) {
  const site = await readJson(path.join(dir, 'site.json'));
  const rating = await readJson(path.join(dir, 'rating.json'));
  const texts = {};
  for (const lang of site.languages) {
    texts[lang] = await readJson(path.join(dir, `${lang}.json`));
  }
  return { site, rating, texts };
}

// Writes every text of one language into a map: "index.lead" -> "I am ...".
// Items of a list get their position: "index.glance.0.text".
function flatten(value, prefix, into) {
  if (typeof value === 'object' && value !== null) {
    for (const [key, child] of Object.entries(value)) {
      flatten(child, prefix === '' ? key : `${prefix}.${key}`, into);
    }
  } else {
    into.set(prefix, value);
  }
  return into;
}

// Returns "language: key" for every text that exists in some language
// but is missing or empty in another one.
export function missingKeys(texts) {
  const flat = {};
  const allKeys = new Set();
  for (const [lang, text] of Object.entries(texts)) {
    flat[lang] = flatten(text, '', new Map());
    for (const key of flat[lang].keys()) allKeys.add(key);
  }

  const problems = [];
  for (const lang of Object.keys(texts)) {
    for (const key of allKeys) {
      const value = flat[lang].get(key);
      if (value === undefined || String(value).trim() === '') problems.push(`${lang}: ${key}`);
    }
  }
  return problems.sort();
}
