// Clair de Lune while browsing: only after the visitor switches sound on.

import { test, expect } from '@playwright/test';
import { site, texts, melody, recordSound, soundOf, hertz, scrollToBottom } from './helpers.js';
import { STEP_PX } from '../../src/assets/js/scroll-points.js'; // the distance between two set points

const soundSwitch = (page) => page.locator('button[data-sound]');
const sendButton = (page) => page.getByRole('button', { name: texts.en.contact.send });

// Checks that what sounded is the melody, step after step, starting at the given step.
// Returns how many steps sounded.
async function stepsHeard(page, from = 0) {
  const sound = await soundOf(page);
  let position = 0;
  let steps = 0;
  while (position < sound.length) {
    const expected = melody.steps[(from + steps) % melody.steps.length].notes.map(hertz);
    expect(sound.slice(position, position + expected.length), `step ${from + steps + 1} of the melody`).toEqual(expected);
    position += expected.length;
    steps += 1;
  }
  return steps;
}

test.beforeEach(async ({ page }) => {
  await recordSound(page);
});

test('AC-18 without switching sound on, loading, pressing and scrolling make no sound', async ({ page }) => {
  for (const address of ['/en/index.html', '/en/achievements.html', '/en/contact.html']) {
    await page.goto(address);
    await expect(soundSwitch(page)).toHaveText(texts.en.site.soundOn);
    await scrollToBottom(page);
    for (const folded of await page.locator('details summary').all()) await folded.click();
    if (address.includes('contact')) await sendButton(page).click();
    expect(await soundOf(page), address).toEqual([]);
    expect(await page.evaluate(() => window.__engines), `${address}: no sound engine was even created`).toBe(0);
  }
});

test('AC-19 switching sound on plays the first notes, and each press of a button the next ones', async ({ page }) => {
  await page.goto('/en/contact.html');
  await soundSwitch(page).click();
  await expect(soundSwitch(page)).toHaveText(texts.en.site.soundOff);
  await expect.poll(() => stepsHeard(page)).toBe(1);

  // Go to the end of the page first, so that the presses below cause no scrolling.
  await scrollToBottom(page);
  await sendButton(page).scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const before = await stepsHeard(page);

  await sendButton(page).click();
  await expect.poll(() => stepsHeard(page)).toBe(before + 1);
  await sendButton(page).click();
  await expect.poll(() => stepsHeard(page)).toBe(before + 2);
});

test('AC-19 with sound on, scrolling past the set points plays the melody in order', async ({ page }) => {
  await page.goto('/en/education.html');
  await soundSwitch(page).click();
  await expect.poll(() => stepsHeard(page)).toBe(1);
  await scrollToBottom(page);
  await expect.poll(() => stepsHeard(page)).toBeGreaterThanOrEqual(4);
});

test('AC-19 a set point is a distance scrolled, not an element: each one plays once, also on the way back', async ({ page }) => {
  const scrollTo = async (y) => {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(150);
  };
  await page.goto('/en/achievements.html');
  await soundSwitch(page).click();
  await expect.poll(() => stepsHeard(page)).toBe(1);

  await scrollTo(STEP_PX - 10); // not yet at the first set point
  expect(await stepsHeard(page)).toBe(1);
  await scrollTo(STEP_PX);
  await expect.poll(() => stepsHeard(page)).toBe(2);
  await scrollTo(2 * STEP_PX + 5);
  await expect.poll(() => stepsHeard(page)).toBe(3);

  await scrollTo(0); // back to the top and down again: these points have already played
  await scrollTo(2 * STEP_PX + 5);
  expect(await stepsHeard(page)).toBe(3);
});

test('AC-19 the choice and the place in the melody are kept on the next page, and nothing plays by itself', async ({ page }) => {
  await page.goto('/en/education.html');
  await soundSwitch(page).click();
  await scrollToBottom(page);
  await page.waitForTimeout(300);
  const onFirstPage = await stepsHeard(page);
  expect(onFirstPage).toBeGreaterThanOrEqual(2);

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.locator('nav.keys a', { hasText: texts.en.nav.contact }).click();
  await expect(page).toHaveURL(/contact\.html/);
  await expect(soundSwitch(page)).toHaveText(texts.en.site.soundOff); // still on
  await page.waitForTimeout(500);
  expect(await soundOf(page), 'a new page must stay silent until something is pressed or scrolled').toEqual([]);

  await scrollToBottom(page);
  await sendButton(page).click();
  await expect.poll(async () => (await soundOf(page)).length).toBeGreaterThan(0);
  expect(await stepsHeard(page, onFirstPage)).toBeGreaterThanOrEqual(1); // the melody goes on where it stopped
});

test('AC-19 on a page opened with sound already on, scrolling before the first press plays nothing and loses no notes', async ({ page }) => {
  await recordSound(page, { waitsForPress: true }); // the browser lets no sound through before a press
  await page.addInitScript(() => localStorage.setItem('sound', 'on')); // chosen on an earlier visit
  await page.goto('/en/achievements.html');
  await expect(soundSwitch(page)).toHaveText(texts.en.site.soundOff); // still on

  await scrollToBottom(page);
  await page.waitForTimeout(300);
  expect(await soundOf(page)).toEqual([]);
  expect(await page.evaluate(() => sessionStorage.getItem('melodyStep')), 'the melody has not moved on').toBeNull();

  // The first press is heard, and what is heard is the melody from its first step, in order:
  // nothing was skipped while the page was silent and nothing had piled up. (Opening the table
  // brings new scroll points into view, so more than one step may follow.)
  await page.locator('#rating summary').click();
  await expect.poll(async () => (await soundOf(page)).length).toBeGreaterThan(0);
  await page.waitForTimeout(300);
  expect(await stepsHeard(page)).toBeGreaterThanOrEqual(1);
});

test('AC-19 switching sound off silences the site at once, and the choice is remembered', async ({ page }) => {
  await page.goto('/en/contact.html');
  await soundSwitch(page).click();
  await expect.poll(() => stepsHeard(page)).toBe(1);

  await soundSwitch(page).click();
  await expect(soundSwitch(page)).toHaveText(texts.en.site.soundOn);
  expect(await page.evaluate(() => window.__silenced)).toBeGreaterThanOrEqual(1);

  await scrollToBottom(page);
  await sendButton(page).click();
  await page.waitForTimeout(300);
  expect(await stepsHeard(page)).toBe(1);

  await page.reload();
  await expect(soundSwitch(page)).toHaveText(texts.en.site.soundOn);
});

test('AC-19 while the rating melody plays, the browsing melody waits', async ({ page }) => {
  await page.goto('/en/achievements.html');
  await soundSwitch(page).click();
  await expect.poll(() => stepsHeard(page)).toBe(1);

  // Bring the Play button on screen first: scrolling to it passes scroll points, which sound.
  const play = page.locator('#rating button[data-play]');
  await play.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const stepsBefore = await stepsHeard(page);
  const notesBefore = (await soundOf(page)).length;

  await play.click(); // starts the rating melody; this press plays no browsing notes
  await scrollToBottom(page); // scroll points pass while the rating plays
  await play.click(); // Stop
  const afterRating = (await soundOf(page)).length;
  expect(afterRating).toBeGreaterThan(notesBefore + 2);

  // The next press continues Clair de Lune exactly where it was: it did not move on during the rating.
  await page.locator('#rating summary').click();
  const next = melody.steps[stepsBefore].notes.map(hertz);
  await expect.poll(async () => (await soundOf(page)).slice(afterRating, afterRating + next.length)).toEqual(next);
});

test('AC-19 switching sound off also stops the rating melody', async ({ page }) => {
  await page.goto('/en/achievements.html');
  await soundSwitch(page).click();
  const play = page.locator('#rating button[data-play]');
  await play.click();
  await expect(play).toHaveText(texts.en.rating.stop);
  await soundSwitch(page).click();
  await expect(play).toHaveText(texts.en.rating.play);
  const heard = (await soundOf(page)).length;
  await page.waitForTimeout(500);
  expect((await soundOf(page)).length).toBe(heard);
});

for (const lang of site.languages) {
  test(`AC-19 ${lang}: the sound switch is labelled in the page language`, async ({ page }) => {
    await page.goto(`/${lang}/index.html`);
    await expect(soundSwitch(page)).toHaveText(texts[lang].site.soundOn);
    await soundSwitch(page).click();
    await expect(soundSwitch(page)).toHaveText(texts[lang].site.soundOff);
  });
}
