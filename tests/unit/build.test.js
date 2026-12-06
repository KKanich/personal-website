// Builds the whole site into a temporary folder once, then checks the files it produced.

import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from '../../tools/build.js';

const root = fileURLToPath(new URL('../..', import.meta.url));
const contentDir = path.join(root, 'content');
const srcDir = path.join(root, 'src');
const readJson = async (file) => JSON.parse(await readFile(file, 'utf8'));

const site = await readJson(path.join(contentDir, 'site.json'));
const texts = {};
for (const lang of site.languages) texts[lang] = await readJson(path.join(contentDir, `${lang}.json`));

let out;
before(async () => {
  out = await mkdtemp(path.join(os.tmpdir(), 'kanich-website-'));
  await build({ contentDir, srcDir, outDir: out });
});
after(async () => {
  await rm(out, { recursive: true, force: true });
});

const page = (lang, id) => readFile(path.join(out, lang, `${id}.html`), 'utf8');
const section = (html, id) => {
  const start = html.indexOf(`id="${id}"`);
  assert.notEqual(start, -1, `section ${id} is missing`);
  return html.slice(start, html.indexOf('</section>', start));
};
const count = (html, pattern) => (html.match(pattern) ?? []).length;
const escaped = (text) => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

async function everyPage() {
  const pages = [];
  for (const lang of site.languages) {
    for (const id of site.pages) pages.push({ lang, id, file: `${lang}/${id}.html`, html: await page(lang, id) });
  }
  return pages;
}
async function everyFile() {
  const files = await everyPage();
  for (const file of ['index.html', '404.html']) {
    files.push({ file, html: await readFile(path.join(out, file), 'utf8') });
  }
  return files;
}

test('AC-06 every page exists in three languages and declares language, encoding, title and description', async () => {
  const pages = await everyPage();
  assert.equal(pages.length, 15);
  for (const { lang, id, file, html } of pages) {
    assert.ok(html.startsWith('<!doctype html>'), file);
    assert.ok(html.includes(`<html lang="${lang}">`), `${file} language`);
    assert.ok(html.includes('<meta charset="utf-8">'), `${file} encoding`);
    assert.ok(html.includes(`<title>${escaped(texts[lang][id].title)}</title>`), `${file} title`);
    assert.ok(html.includes(`<meta name="description" content="${escaped(texts[lang][id].description)}">`), `${file} description`);
    assert.equal(count(html, /<h1[\s>]/g), 1, `${file} must have exactly one h1`);
    assert.ok(!/\{\w+\}/.test(html.replace(/data-messages="[^"]*"/, '')), `${file} has an unfilled marker`);
  }
});

test('AC-03 every page links to the same page in the other two languages', async () => {
  for (const { lang, id, file, html } of await everyPage()) {
    for (const other of site.languages) {
      assert.ok(
        html.includes(`<a href="/${other}/${id}.html" lang="${other}" hreflang="${other}" data-lang="${other}"`),
        `${file} -> ${other}`,
      );
      assert.ok(html.includes(`<link rel="alternate" hreflang="${other}" href="${site.baseUrl}/${other}/${id}.html">`), file);
    }
    assert.ok(html.includes(`data-lang="${lang}" aria-current="true"`), `${file} marks its own language`);
  }
});

test('AC-02 every page links to all five main pages and marks the current one', async () => {
  for (const { lang, id, file, html } of await everyPage()) {
    const nav = html.slice(html.indexOf('<nav class="keys'), html.indexOf('</nav>', html.indexOf('<nav class="keys')));
    for (const target of site.pages) {
      assert.ok(nav.includes(`href="/${lang}/${target}.html"`), `${file} -> ${target}`);
      assert.ok(nav.includes(`>${escaped(texts[lang].nav[target])}<`), `${file} label ${target}`);
    }
    assert.equal(count(nav, /aria-current="page"/g), 1, file);
    assert.ok(nav.includes(`href="/${lang}/${id}.html" aria-current="page"`), file);
  }
});

test('AC-12 every page starts with a skip link to the main content', async () => {
  for (const { lang, file, html } of await everyPage()) {
    assert.ok(html.includes(`<a class="skip" href="#main">${escaped(texts[lang].site.skip)}</a>`), file);
    assert.ok(html.includes('<main id="main"'), file);
  }
});

test('AC-22 every page declares a Content-Security-Policy and has no inline script, style or handler', async () => {
  for (const { file, html } of await everyFile()) {
    const policy = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]+)">/);
    assert.ok(policy, `${file} policy`);
    assert.ok(policy[1].includes('default-src &#39;none&#39;'), file);
    assert.ok(policy[1].includes('script-src &#39;self&#39;'), file);
    assert.ok(!policy[1].includes('unsafe-inline'), file);
    assert.ok(!/<script(?![^>]*\ssrc=)/.test(html), `${file} has an inline script`);
    assert.ok(!/<style[\s>]/.test(html), `${file} has a style element`);
    assert.ok(!/<[^>]+\sstyle=/.test(html), `${file} has a style attribute`);
    assert.ok(!/<[^>]+\son[a-z]+=/.test(html), `${file} has an inline event handler`);
    // The only addresses outside the site are the site's own public address and the GitHub profile link.
    for (const [, address] of html.matchAll(/(?:src|href)="((?:https?:)?\/\/[^"]+)"/g)) {
      assert.ok(address.startsWith(`${site.baseUrl}/`) || address === site.github, `${file} points to ${address}`);
    }
    // Everything a page loads (scripts, images, styles) comes from the site's own assets folder.
    for (const [, loaded] of html.matchAll(/<(?:script|img|iframe)[^>]*\ssrc="([^"]+)"/g)) {
      assert.ok(loaded.startsWith('/assets/'), `${file} loads ${loaded}`);
    }
    for (const [, sheet] of html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)) {
      assert.ok(sheet.startsWith('/assets/'), `${file} loads ${sheet}`);
    }
  }
});

test('AC-26 every internal link and file reference points to a file that exists', async () => {
  for (const { file, html } of await everyFile()) {
    for (const [, target] of html.matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      const onDisk = path.join(out, target.endsWith('/') ? `${target}index.html` : target);
      assert.ok(existsSync(onDisk), `${file} links to ${target}, which does not exist`);
    }
  }
});

test('AC-26 the start page offers the three languages as plain links', async () => {
  const html = await readFile(path.join(out, 'index.html'), 'utf8');
  assert.ok(html.includes('data-start'));
  for (const lang of site.languages) {
    assert.ok(html.includes(`<a href="/${lang}/index.html" lang="${lang}"`), lang);
    assert.ok(html.includes(texts[lang].site.langName), lang);
  }
});

test('AC-24 the error page speaks three languages and links to each home page', async () => {
  const html = await readFile(path.join(out, '404.html'), 'utf8');
  for (const lang of site.languages) {
    assert.ok(html.includes(`<section lang="${lang}">`), lang);
    assert.ok(html.includes(texts[lang].notFound.heading), lang);
    assert.ok(html.includes(`<a href="/${lang}/index.html">${texts[lang].notFound.home}</a>`), lang);
  }
});

test('NFR-03 with a photo, the home page shows it with a text alternative in the page language', async () => {
  const { pages } = await import('../../src/templates/pages.js');
  const rating = await readJson(path.join(contentDir, 'rating.json'));
  for (const lang of site.languages) {
    const html = pages.index(texts[lang], { lang, site, rating, photo: true });
    const picture = `<img class="portrait" src="/${site.photo}" alt="${texts[lang].index.photoAlt}" width="160" height="160">`;
    assert.ok(html.includes(picture), lang);
  }
});

test('NFR-03 without a photo file, the home page has no picture and no empty frame', async () => {
  const { pages } = await import('../../src/templates/pages.js');
  const rating = await readJson(path.join(contentDir, 'rating.json'));
  const html = pages.index(texts.en, { lang: 'en', site, rating, photo: false });
  assert.ok(!html.includes('<img'));
});

test('AC-25 the photo is in the build only when its file exists, and it weighs less than 200 KiB', async () => {
  const inSource = existsSync(path.join(srcDir, site.photo));
  const built = path.join(out, site.photo);
  assert.equal(existsSync(built), inSource);
  assert.equal((await page('en', 'index')).includes('<img'), inSource);
  if (inSource) assert.ok((await stat(built)).size < 200 * 1024);
});

test('AC-16 every page with the chart says in its caption on which day the rating was saved', async () => {
  const { savedOn } = await readJson(path.join(contentDir, 'rating.json'));
  for (const lang of site.languages) {
    for (const id of ['index', 'achievements']) {
      const [, caption] = /<figcaption>([^<]*)<\/figcaption>/.exec(await page(lang, id));
      assert.ok(caption.includes(savedOn), `${lang} ${id}: ${caption}`);
    }
  }
});

test('AC-24 the heading and the title of the error page come from the texts, not from the template', async () => {
  const { notFound } = await import('../../src/templates/pages.js');
  const words = { code: 'Nothing here', heading: 'h', text: 't', home: 'home' };
  const html = notFound({ kk: { notFound: words }, ru: { notFound: words }, en: { notFound: words } }, site);
  assert.ok(html.includes('<h1 class="page">Nothing here</h1>'));
  assert.ok(!html.includes('404'));

  const built = await readFile(path.join(out, '404.html'), 'utf8');
  const fallback = texts[site.fallbackLanguage].notFound;
  assert.ok(fallback.title.length > 3);
  assert.ok(built.includes(`<title>${fallback.title}</title>`));
  assert.ok(built.includes(`<h1 class="page">${fallback.code}</h1>`));
});

test('AC-01 the home page shows the name, the introduction and the language selector', async () => {
  for (const lang of site.languages) {
    const html = await page(lang, 'index');
    assert.ok(html.includes(`<h1>${texts[lang].index.name}</h1>`), lang);
    assert.ok(html.includes(`<p class="lead">${escaped(texts[lang].index.lead)}</p>`), lang);
    assert.ok(html.indexOf('class="langs"') < html.indexOf('<h1>'), `${lang}: selector comes first`);
  }
});

test('AC-07 Education shows KBTU, both schools and at least five subjects', async () => {
  for (const lang of site.languages) {
    const html = await page(lang, 'education');
    assert.equal(count(section(html, 'university'), /<dt>/g), 5, `${lang} university facts`);
    assert.ok(section(html, 'university').includes('2028'), lang);
    assert.equal(count(section(html, 'schools'), /<li>/g), 2, `${lang} schools`);
    const subjects = section(html, 'subjects');
    assert.ok(count(subjects, /<th scope="row">/g) >= 5, `${lang} subjects`);
    assert.equal(count(subjects, /<th scope="row">/g), count(subjects, /<td>[^<]{5,}<\/td>/g), `${lang}: a description for each`);
  }
});

test('AC-08 Achievements shows every result with its year, piano and activities', async () => {
  for (const lang of site.languages) {
    const html = await page(lang, 'achievements');
    const rows = section(html, 'results').match(/<tr><td>.*?<\/tr>/g);
    assert.equal(rows.length, 5, `${lang} results`);
    for (const row of rows) assert.match(row, /<tr><td>20\d\d/, `${lang}: ${row}`);
    assert.ok(section(html, 'piano').includes(escaped(texts[lang].achievements.piano)), lang);
    assert.ok(section(html, 'activities').includes(escaped(texts[lang].achievements.activities)), lang);
  }
});

test('AC-16 Achievements contains the chart, its text alternative and the data table', async () => {
  const rating = await readJson(path.join(contentDir, 'rating.json'));
  for (const lang of site.languages) {
    const rating_section = section(await page(lang, 'achievements'), 'rating');
    assert.equal(count(rating_section, /class="note"/g), rating.contests.length * 2, lang);
    assert.ok(rating_section.includes('role="img" aria-label="'), lang);
    assert.equal(count(rating_section, /<tr><td>/g), rating.contests.length, `${lang} table rows`);
  }
});

test('AC-09 Projects says what each project does and what I did, and states the plans', async () => {
  for (const lang of site.languages) {
    const html = await page(lang, 'projects');
    const projects = section(html, 'projects');
    assert.equal(count(projects, /<article/g), 2, lang);
    assert.equal(count(projects, new RegExp(`<dt>${texts[lang].projects.does}</dt>`, 'g')), 2, lang);
    assert.equal(count(projects, new RegExp(`<dt>${texts[lang].projects.did}</dt>`, 'g')), 2, lang);
    assert.ok(count(section(html, 'plans'), /<li>/g) >= 1, lang);
  }
});

test('AC-15 Contact shows the GitHub link and a privacy statement', async () => {
  for (const lang of site.languages) {
    const html = await page(lang, 'contact');
    assert.ok(section(html, 'links').includes(`<a href="${site.github}" rel="noopener noreferrer">`), lang);
    assert.ok(count(section(html, 'privacy'), /<li>/g) >= 4, lang);
  }
});

test('AC-13 the contact form carries its messages in the page language and labels every field', async () => {
  for (const lang of site.languages) {
    const html = await page(lang, 'contact');
    const encoded = html.match(/data-messages="([^"]+)"/)[1];
    const messages = JSON.parse(encoded.replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&amp;', '&'));
    assert.deepEqual(messages, texts[lang].contact.errors, lang);
    for (const field of ['name', 'email', 'message']) {
      assert.ok(html.includes(`<label for="f-${field}">`), `${lang} label ${field}`);
      assert.ok(html.includes(`id="e-${field}"`), `${lang} error place ${field}`);
    }
  }
});

test('AC-13 the three fields of the form are marked as required', async () => {
  // The form checks itself (novalidate), so this mark is for screen readers: they announce the field as required.
  for (const lang of site.languages) {
    const html = await page(lang, 'contact');
    for (const field of ['name', 'email', 'message']) {
      assert.match(html, new RegExp(`<(input|textarea) id="f-${field}"[^>]* required[ >]`), `${lang} ${field}`);
    }
  }
});

test('AC-14 the address is not written in the page as plain text', async () => {
  const address = `${site.emailUser}@${site.emailDomain}`;
  for (const { file, html } of await everyFile()) {
    assert.ok(!html.includes(address), file);
    assert.ok(!html.includes('mailto:'), file);
  }
});

test('AC-20 changing a text in a content file changes the page', async () => {
  const content = await mkdtemp(path.join(os.tmpdir(), 'kanich-website-content-'));
  const output = await mkdtemp(path.join(os.tmpdir(), 'kanich-website-out-'));
  try {
    await cp(contentDir, content, { recursive: true });
    const en = await readJson(path.join(content, 'en.json'));
    en.index.lead = 'A changed introduction & more';
    await writeFile(path.join(content, 'en.json'), JSON.stringify(en));
    await build({ contentDir: content, srcDir, outDir: output });
    const html = await readFile(path.join(output, 'en', 'index.html'), 'utf8');
    assert.ok(html.includes('<p class="lead">A changed introduction &amp; more</p>'));
  } finally {
    await rm(content, { recursive: true, force: true });
    await rm(output, { recursive: true, force: true });
  }
});

test('AC-20 the build stops when a text is missing in one language', async () => {
  const content = await mkdtemp(path.join(os.tmpdir(), 'kanich-website-content-'));
  const output = await mkdtemp(path.join(os.tmpdir(), 'kanich-website-out-'));
  try {
    await cp(contentDir, content, { recursive: true });
    const ru = await readJson(path.join(content, 'ru.json'));
    delete ru.index.lead;
    await writeFile(path.join(content, 'ru.json'), JSON.stringify(ru));
    await assert.rejects(build({ contentDir: content, srcDir, outDir: output }), /ru: index\.lead/);
  } finally {
    await rm(content, { recursive: true, force: true });
    await rm(output, { recursive: true, force: true });
  }
});

test('AC-21 the server settings redirect to HTTPS, hide folder listings and name the error page', async () => {
  const settings = await readFile(path.join(out, '.htaccess'), 'utf8');
  assert.match(settings, /RewriteRule \^ https:\/\/%\{HTTP_HOST\}%\{REQUEST_URI\} \[L,R=301\]/);
  assert.match(settings, /Options -Indexes/);
  assert.match(settings, /ErrorDocument 404 \/404\.html/);
  assert.match(settings, /Content-Security-Policy/);
});

test('AC-22 the server sends the same policy as the pages declare, and also forbids framing', async () => {
  const settings = await readFile(path.join(out, '.htaccess'), 'utf8');
  const sent = settings.match(/Header set Content-Security-Policy "([^"]+)"/)[1];
  const declared = (await page('en', 'index')).match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  assert.equal(sent, `${declared.replaceAll('&#39;', "'")}; frame-ancestors 'none'`);
});

test('AC-25 every page with its styles and scripts stays under 1 MiB', async () => {
  for (const { file, html } of await everyFile()) {
    // main.js imports the other scripts and the melody is fetched later,
    // so the page is weighed together with everything in assets/.
    let total = Buffer.byteLength(html);
    for (const asset of await readdir(path.join(out, 'assets'), { recursive: true })) {
      const info = await stat(path.join(out, 'assets', asset));
      if (info.isFile()) total += info.size;
    }
    assert.ok(total < 1024 * 1024, `${file} weighs ${total} bytes`);
  }
});

test('AC-17 the chart carries the ratings and a Play button that waits for the script', async () => {
  const rating = await readJson(path.join(contentDir, 'rating.json'));
  const ratings = rating.contests.map((contest) => contest.newRating).join(',');
  for (const lang of site.languages) {
    for (const id of ['index', 'achievements']) {
      const html = await page(lang, id);
      assert.ok(html.includes(`<figure class="score" data-ratings="${ratings}">`), `${lang}/${id}: ratings`);
      // Each note is drawn in the wide and in the phone layout, and both carry their place in the history.
      assert.equal(count(html, /<g class="tone[^"]*" data-i="\d+">/g), rating.contests.length * 2, `${lang}/${id}: notes`);
      const t = texts[lang].rating;
      assert.ok(
        html.includes(`<button type="button" class="button" data-play data-stop="${escaped(t.stop)}" hidden>${escaped(t.play)}</button>`),
        `${lang}/${id}: Play button, hidden until the script enables it`,
      );
    }
  }
});

test('AC-18 every page has the sound switch, hidden until the script runs, and nothing that plays by itself', async () => {
  for (const { lang, file, html } of await everyPage()) {
    const t = texts[lang].site;
    assert.ok(
      html.includes(`<button type="button" class="sound" data-sound data-off="${escaped(t.soundOff)}" hidden>${escaped(t.soundOn)}</button>`),
      `${file}: sound switch`,
    );
    assert.ok(!/<audio|<video|autoplay/i.test(html), `${file} has something that could play by itself`);
  }
});

test('AC-19 the melody is part of the built site', async () => {
  const built = await readJson(path.join(out, 'assets', 'data', 'melody.json'));
  const source = await readJson(path.join(contentDir, 'melody.json'));
  assert.deepEqual(built.steps, source.steps);
  assert.equal(built.steps.length, 46);
});
