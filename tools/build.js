// Builds the site: content files + templates -> ready-to-upload files in dist/.
//
// Usage: node tools/build.js

import { existsSync } from 'node:fs';
import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { loadContent, missingKeys } from './lib/content.js';
import { renderPage, renderBare } from '../src/templates/layout.js';
import { pages, startPage, notFound } from '../src/templates/pages.js';

export async function build({ contentDir = 'content', srcDir = 'src', outDir = 'dist' } = {}) {
  const { site, rating, texts } = await loadContent(contentDir);

  // A text that exists in one language must exist in all three.
  const missing = missingKeys(texts);
  if (missing.length > 0) {
    throw new Error(`Texts missing or empty:\n  ${missing.join('\n  ')}`);
  }

  // Start from an empty output folder, and never empty the project folder by mistake.
  if (path.resolve(outDir) === path.resolve('.')) {
    throw new Error('The output folder cannot be the project folder.');
  }
  await rm(outDir, { recursive: true, force: true });

  // My photo is not kept in the repository. The home page shows it only when its file is there.
  const photo = existsSync(path.join(srcDir, site.photo));

  for (const lang of site.languages) {
    await mkdir(path.join(outDir, lang), { recursive: true });
    for (const pageId of site.pages) {
      const body = pages[pageId](texts[lang], { lang, site, rating, photo });
      const html = renderPage({ lang, pageId, texts, site, body });
      await writeFile(path.join(outDir, lang, `${pageId}.html`), html);
    }
  }

  const fallback = texts[site.fallbackLanguage];
  await writeFile(
    path.join(outDir, 'index.html'),
    renderBare({
      lang: site.fallbackLanguage,
      title: fallback.index.title,
      description: fallback.index.description,
      body: startPage(texts, site),
      start: true,
    }),
  );
  await writeFile(
    path.join(outDir, '404.html'),
    renderBare({
      lang: site.fallbackLanguage,
      title: fallback.notFound.title,
      description: fallback.notFound.text,
      body: notFound(texts, site),
    }),
  );

  // Styles and scripts go to assets/; files in static/ (such as .htaccess) go to the site root.
  await cp(path.join(srcDir, 'assets'), path.join(outDir, 'assets'), { recursive: true });
  await cp(path.join(srcDir, 'static'), outDir, { recursive: true });

  // The melody is data that a script fetches after the visitor switches sound on.
  await mkdir(path.join(outDir, 'assets', 'data'), { recursive: true });
  await cp(path.join(contentDir, 'melody.json'), path.join(outDir, 'assets', 'data', 'melody.json'));

  return { pages: site.languages.length * site.pages.length + 2 };
}

// Runs only when this file is started directly, not when a test imports it.
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const result = await build();
  console.log(`Built ${result.pages} pages into dist/`);
}
