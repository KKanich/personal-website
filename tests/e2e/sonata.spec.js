// The rating history played as a melody.

import { test, expect } from '@playwright/test';
import { site, texts, rating, recordSound, soundOf } from './helpers.js';

const ratings = rating.contests.map((contest) => contest.newRating);
const playButton = (page) => page.locator('#rating button[data-play]');

test.beforeEach(async ({ page }) => {
  await recordSound(page);
  await page.goto('/en/achievements.html');
});

test('AC-17 Play sounds one note per contest in time order, and a higher rating never sounds lower', async ({ page }) => {
  await playButton(page).click();
  await expect.poll(async () => (await soundOf(page)).length, { timeout: 20_000 }).toBe(ratings.length);

  const sound = await soundOf(page);
  for (let a = 0; a < ratings.length; a += 1) {
    for (let b = 0; b < ratings.length; b += 1) {
      if (ratings[a] > ratings[b]) expect(sound[a], `${ratings[a]} against ${ratings[b]}`).toBeGreaterThanOrEqual(sound[b]);
    }
  }
  expect(sound[ratings.indexOf(Math.min(...ratings))]).toBe(Math.min(...sound));
  expect(sound[ratings.indexOf(Math.max(...ratings))]).toBe(Math.max(...sound));

  // After the last note Play is offered again and nothing stays highlighted.
  await expect(playButton(page)).toHaveText(texts.en.rating.play);
  await expect(page.locator('.tone.is-on')).toHaveCount(0);
});

test('AC-17 the note being played is highlighted and named', async ({ page }) => {
  await playButton(page).click();
  const current = page.locator('.tone.is-on:visible');
  await expect(current).toHaveCount(1);
  await expect.poll(async () => Number(await current.getAttribute('data-i'))).toBeGreaterThan(5);
  await expect(page.locator('#rating [data-now]')).toHaveText(/^\d{4}-\d{2}-\d{2}: \d+$/);
});

test('AC-27 when the visitor asked for reduced motion, the note being played is named but not highlighted', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await playButton(page).click();
  await expect(page.locator('#rating [data-now]')).toHaveText(/^\d{4}-\d{2}-\d{2}: \d+$/);

  // The highlight is a thick outline that runs along the chart. With reduced motion (rule S-07)
  // the note being played has the same outline as a note that is not being played.
  const outline = (selector) =>
    page.locator(selector).first().evaluate((note) => {
      const style = getComputedStyle(note);
      return `${style.stroke} ${style.strokeWidth}`;
    });
  expect(await outline('.tone.is-on:visible .note')).toBe(await outline('.tone:not(.is-on):visible .note'));
});

test('AC-17 Stop silences the melody at once and offers Play again', async ({ page }) => {
  const button = playButton(page);
  await button.click();
  await expect(button).toHaveText(texts.en.rating.stop);
  await expect.poll(async () => (await soundOf(page)).length).toBeGreaterThanOrEqual(3);

  await button.click();
  const heard = (await soundOf(page)).length;
  expect(await page.evaluate(() => window.__silenced)).toBeGreaterThanOrEqual(1);
  await expect(button).toHaveText(texts.en.rating.play);
  await expect(page.locator('.tone.is-on')).toHaveCount(0);

  await page.waitForTimeout(700);
  expect((await soundOf(page)).length).toBe(heard);
  expect(heard).toBeLessThan(ratings.length);
});

for (const lang of site.languages) {
  test(`AC-17 ${lang}: the home page offers the melody in the page language`, async ({ page }) => {
    await page.goto(`/${lang}/index.html`);
    const button = page.locator('button[data-play]');
    await expect(button).toHaveText(texts[lang].rating.play);
    await button.click();
    await expect(button).toHaveText(texts[lang].rating.stop);
    await expect.poll(async () => (await soundOf(page)).length).toBeGreaterThanOrEqual(2);
  });
}
