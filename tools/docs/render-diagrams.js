// Renders every Mermaid source file (*.mmd) in a folder to a PNG next to it.
//
// How: opens a blank page in an already-installed browser (Edge, else Chrome), loads the
// Mermaid library from node_modules, asks it for the SVG, and takes a screenshot of the result.
// Nothing is downloaded and no network request is made.
//
// Usage: node tools/docs/render-diagrams.js [folder]     (default folder: docs/diagrams)

import { chromium } from '@playwright/test';
import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const folder = path.resolve(process.argv[2] ?? 'docs/diagrams');
const mermaidLibrary = fileURLToPath(
  new URL('../../node_modules/mermaid/dist/mermaid.min.js', import.meta.url),
);

const PAGE = `<!doctype html>
<html><head><meta charset="utf-8"></head>
<body style="margin:0;background:#ffffff">
  <div id="out" style="width:1100px;padding:16px;box-sizing:border-box"></div>
</body></html>`;

async function launchInstalledBrowser() {
  for (const channel of ['msedge', 'chrome']) {
    try {
      return await chromium.launch({ channel });
    } catch {
      // try the next installed browser
    }
  }
  throw new Error('Neither Microsoft Edge nor Google Chrome could be started.');
}

async function listSources() {
  try {
    return (await readdir(folder)).filter((name) => name.endsWith('.mmd')).sort();
  } catch (error) {
    if (error.code === 'ENOENT') return []; // the folder does not exist yet
    throw error;
  }
}

const sources = await listSources();
if (sources.length === 0) {
  console.log(`No .mmd files in ${folder}`);
  process.exit(0);
}

const browser = await launchInstalledBrowser();
let failed = 0;
try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 900 },
    deviceScaleFactor: 2, // sharper image for print
  });
  await page.setContent(PAGE);
  await page.addScriptTag({ path: mermaidLibrary });
  await page.evaluate(() => {
    globalThis.mermaid.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'strict' });
  });

  for (const [index, name] of sources.entries()) {
    const source = await readFile(path.join(folder, name), 'utf8');
    const target = path.join(folder, name.replace(/\.mmd$/, '.png'));
    try {
      await page.evaluate(
        async ({ id, text }) => {
          const { svg } = await globalThis.mermaid.render(id, text);
          document.getElementById('out').innerHTML = svg;
        },
        { id: `diagram-${index}`, text: source },
      );
      await page.locator('#out > svg').screenshot({ path: target });
      console.log(`ok    ${name} -> ${path.basename(target)}`);
    } catch (error) {
      failed += 1;
      console.error(`FAIL  ${name}: ${String(error.message).split('\n')[0]}`);
    }
  }
} finally {
  await browser.close();
}

process.exit(failed === 0 ? 0 : 1);
