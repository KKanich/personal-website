// Prepares my photo for the home page. A photo from a phone is several megabytes and carries
// hidden data: where and when it was taken, and with which device. This script draws the photo
// in a browser, cuts a square out of it, scales it to 480 px and saves only the pixels.
//
// Usage: npm run photo -- <path to a photo>
// Result: the file named by "photo" in content/site.json, inside src/
//
// How: opens a blank page in an already-installed browser (Edge, else Chrome).
// Nothing is downloaded and no network request is made.

import { chromium } from '@playwright/test';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SIDE = 480; // pixels. The page shows 160, so the photo stays sharp on dense screens.

const source = process.argv[2];
if (!source) {
  console.error('Usage: npm run photo -- <path to a photo>');
  process.exit(1);
}

const site = JSON.parse(await readFile('content/site.json', 'utf8'));
const target = path.join('src', site.photo);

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

const original = (await readFile(source)).toString('base64');
const browser = await launchInstalledBrowser();
const page = await browser.newPage();

// This part runs inside the browser page. The browser turns a photo upright by itself,
// so a picture taken with the phone held sideways does not end up lying on its side.
const prepared = await page.evaluate(
  async ({ original, side }) => {
    const bytes = Uint8Array.from(atob(original), (letter) => letter.charCodeAt(0));
    const photo = await createImageBitmap(new Blob([bytes]));
    const square = Math.min(photo.width, photo.height);
    const left = (photo.width - square) / 2;
    const top = (photo.height - square) / 4; // a little above the middle, where a face usually is
    const canvas = document.createElement('canvas');
    canvas.width = side;
    canvas.height = side;
    canvas.getContext('2d').drawImage(photo, left, top, square, square, 0, 0, side, side);
    return canvas.toDataURL('image/jpeg', 0.85).split(',')[1];
  },
  { original, side: SIDE },
);
await browser.close();

const file = Buffer.from(prepared, 'base64');
await mkdir(path.dirname(target), { recursive: true });
await writeFile(target, file);
console.log(`${target}: ${SIDE} x ${SIDE} px, ${Math.round(file.length / 1024)} KiB, no hidden data`);
