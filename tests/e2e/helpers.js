// Shared pieces of the browser tests.

import { readFileSync } from 'node:fs';

const read = (name) => JSON.parse(readFileSync(new URL(`../../content/${name}.json`, import.meta.url), 'utf8'));

export const site = read('site');
export const rating = read('rating');
export const melody = read('melody');
export const texts = Object.fromEntries(site.languages.map((lang) => [lang, read(lang)]));

// The addresses of the fifteen pages.
export const allPages = site.languages.flatMap((lang) => site.pages.map((id) => `/${lang}/${id}.html`));

// Replaces the browser's sound engine with a recorder before the page's own scripts run.
// window.__sound then lists the frequency of every note the page started, in order,
// and window.__silenced counts how often the sound was cut off.
export async function recordSound(page) {
  await page.addInitScript(() => {
    window.__sound = [];
    window.__silenced = 0;
    window.__engines = 0;
    class Setting {
      value = 0;
      setValueAtTime() {}
      exponentialRampToValueAtTime() {}
    }
    class Part {
      connect() {}
      disconnect() {
        window.__silenced += 1;
      }
    }
    class Volume extends Part {
      gain = new Setting();
    }
    class Oscillator extends Part {
      frequency = new Setting();
      start() {
        window.__sound.push(Math.round(this.frequency.value));
      }
      stop() {}
    }
    window.AudioContext = class {
      currentTime = 0;
      state = 'running';
      destination = new Part();
      constructor() {
        window.__engines += 1;
      }
      createGain() {
        return new Volume();
      }
      createOscillator() {
        return new Oscillator();
      }
      resume() {}
    };
  });
}

export const soundOf = (page) => page.evaluate(() => window.__sound);

// The frequency of a note name, rounded as the recorder rounds it. Kept separate from the
// site's own function on purpose: the test must not prove the code with the code.
export function hertz(name) {
  const [, letter, marks, octave] = /^([A-G])([#b]*)(\d)$/.exec(name);
  const fromC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[letter];
  const shift = [...marks].reduce((sum, mark) => sum + (mark === '#' ? 1 : -1), 0);
  const fromA4 = (Number(octave) - 4) * 12 + fromC + shift - 9;
  return Math.round(440 * 2 ** (fromA4 / 12));
}

// Scrolls to the bottom in small steps, the way a reader does.
export async function scrollToBottom(page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += 200) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(60);
  }
}
