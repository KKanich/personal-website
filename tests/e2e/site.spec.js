// Pages, navigation, languages, the form and the error page, checked in a real browser.

import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { site, texts, rating, allPages } from './helpers.js';

const isPhone = (viewport) => viewport.width < 500;

for (const lang of site.languages) {
  test(`AC-01 ${lang}: name, introduction and language selector are visible without scrolling`, async ({ page }) => {
    await page.goto(`/${lang}/index.html`);
    await expect(page.locator('h1')).toHaveText(texts[lang].index.name);
    for (const part of ['h1', '.lead', 'nav.langs']) {
      await expect(page.locator(part)).toBeInViewport({ ratio: 1 });
    }
  });

  test(`AC-02 ${lang}: every main page is one click away`, async ({ page }) => {
    for (const target of site.pages) {
      await page.goto(`/${lang}/index.html`);
      await page.locator('nav.keys a', { hasText: texts[lang].nav[target] }).click();
      await expect(page).toHaveURL(new RegExp(`/${lang}/${target}\\.html`));
      await expect(page.locator('nav.keys a[aria-current="page"]')).toHaveText(texts[lang].nav[target]);
    }
  });
}

for (const id of site.pages) {
  test(`AC-03 ${id}: choosing another language opens the same page in that language`, async ({ page }) => {
    await page.goto(`/en/${id}.html`);
    for (const lang of ['kk', 'ru', 'en']) {
      await page.locator(`nav.langs a[data-lang="${lang}"]`).click();
      await expect(page).toHaveURL(new RegExp(`/${lang}/${id}\\.html`));
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page).toHaveTitle(texts[lang][id].title);
    }
  });
}

test('AC-04 the site opens in the language chosen before', async ({ page }) => {
  await page.goto('/en/education.html');
  await page.locator('nav.langs a[data-lang="kk"]').click();
  await expect(page).toHaveURL(/\/kk\/education\.html/);
  await page.goto('/');
  await expect(page).toHaveURL(/\/kk\/index\.html/);
});

// The language of the browser must not decide, so the result is the same in all four.
for (const locale of ['kk-KZ', 'ru-RU', 'en-GB', 'de-DE']) {
  test.describe(`browser language ${locale}`, () => {
    test.use({ locale });
    test('AC-05 without a saved choice the start page waits, and the language I press opens', async ({ page }) => {
      await page.goto('/');
      await page.waitForTimeout(500); // long enough for a script to have chosen for the visitor
      await expect(page).toHaveURL(/\/(\?i=1)?$/); // still the start page ("?i=1" is added by the host)
      for (const lang of site.languages) {
        await expect(page.locator(`a[data-lang="${lang}"]`)).toHaveText(texts[lang].site.langName);
      }
      await page.locator('a[data-lang="ru"]').click();
      await expect(page).toHaveURL(/\/ru\/index\.html/);
    });
  });
}

test('AC-10 no page needs horizontal scrolling', async ({ page }) => {
  for (const address of [...allPages, '/404.html']) {
    await page.goto(address);
    for (const folded of await page.locator('details').all()) await folded.locator('summary').click();
    const [content, screen] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
    expect(content, address).toBeLessThanOrEqual(screen);
  }
});

test('AC-11 on a phone every navigation target is at least 44 px high', async ({ page, viewport }) => {
  test.skip(!isPhone(viewport), 'phone layout only');
  for (const lang of site.languages) {
    await page.goto(`/${lang}/index.html`);
    const targets = page.locator('nav.keys a, nav.langs a');
    await expect(targets).toHaveCount(8);
    for (const target of await targets.all()) {
      expect((await target.boundingBox()).height).toBeGreaterThanOrEqual(44);
    }
  }
});

for (const id of ['achievements', 'contact']) {
  test(`AC-12 ${id}: the keyboard reaches everything in page order and focus is visible`, async ({ page }) => {
    await page.goto(`/en/${id}.html`);
    // Everything a keyboard user must reach, in the order of the page.
    const expected = await page.evaluate(() =>
      [...document.querySelectorAll('a[href], button, input, textarea, summary')]
        .filter((element) => element.getClientRects().length > 0)
        .map((element) => element.outerHTML.slice(0, 60)),
    );
    const reached = [];
    for (let press = 0; press < expected.length; press += 1) {
      await page.keyboard.press('Tab');
      const focused = await page.evaluate(() => {
        const element = document.activeElement;
        const style = getComputedStyle(element);
        const box = element.getBoundingClientRect();
        return {
          html: element.outerHTML.slice(0, 60),
          outlined: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2,
          onScreen: box.bottom > 0 && box.top < window.innerHeight,
        };
      });
      expect(focused.outlined, `focus is not visible on ${focused.html}`).toBe(true);
      expect(focused.onScreen, `${focused.html} is focused off screen`).toBe(true);
      reached.push(focused.html);
    }
    expect(reached).toEqual(expected);
  });
}

test('AC-12 the skip link is the first stop and jumps to the main content', async ({ page }) => {
  await page.goto('/ru/education.html');
  await page.keyboard.press('Tab');
  const skip = page.locator('a.skip');
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

for (const lang of site.languages) {
  test(`AC-13 ${lang}: the form names each mistake at its field and sends nothing`, async ({ page }) => {
    const t = texts[lang].contact;
    await page.goto(`/${lang}/contact.html`);
    const requests = [];
    page.on('request', (request) => requests.push(request.url()));
    const send = page.getByRole('button', { name: t.send });

    await send.click();
    await expect(page.locator('#e-name')).toHaveText(t.errors.nameRequired);
    await expect(page.locator('#e-email')).toHaveText(t.errors.emailRequired);
    await expect(page.locator('#e-message')).toHaveText(t.errors.messageRequired);
    await expect(page.locator('#f-name')).toBeFocused();

    await page.locator('#f-name').fill('Test Visitor');
    await page.locator('#f-message').fill('Hello');
    await page.locator('#f-email').fill('not-an-address');
    await send.click();
    await expect(page.locator('#e-name')).toHaveText('');
    await expect(page.locator('#e-message')).toHaveText('');
    await expect(page.locator('#e-email')).toHaveText(t.errors.emailInvalid);
    await expect(page.locator('#f-email')).toHaveAttribute('aria-invalid', 'true');

    expect(requests).toEqual([]);
  });
}

test('AC-14 valid input opens the mail program with a prepared message and stores nothing', async ({ page }) => {
  // Catch the mail link instead of really opening a mail program.
  await page.addInitScript(() => {
    window.open = (address) => {
      window.__opened = address;
    };
  });
  await page.goto('/en/contact.html');
  const requests = [];
  page.on('request', (request) => requests.push(request.url()));

  await page.locator('#f-name').fill('Test Visitor');
  await page.locator('#f-email').fill('visitor@example.com');
  await page.locator('#f-message').fill('Hello & welcome?\nSecond line');
  await page.getByRole('button', { name: texts.en.contact.send }).click();

  const opened = await page.evaluate(() => window.__opened);
  expect(opened.startsWith(`mailto:${site.emailUser}@${site.emailDomain}?subject=`)).toBe(true);
  expect(opened).toContain(encodeURIComponent('Hello & welcome?\nSecond line'));
  expect(opened).toContain(encodeURIComponent('visitor@example.com'));

  expect(requests).toEqual([]);
  const kept = await page.evaluate(() => ({
    local: Object.keys(localStorage),
    session: Object.keys(sessionStorage),
    cookies: document.cookie,
  }));
  expect(kept).toEqual({ local: [], session: [], cookies: '' });
});

test('AC-16 the chart shows the layout that fits the screen, and the table holds every contest', async ({ page, viewport }) => {
  await page.goto('/en/achievements.html');
  await expect(page.locator('.score__wide')).toBeVisible({ visible: !isPhone(viewport) });
  await expect(page.locator('.score__narrow')).toBeVisible({ visible: isPhone(viewport) });
  await expect(page.locator('.score [role="img"]:visible')).toHaveAttribute('aria-label', /1774/);
  await page.locator('#rating summary').click();
  await expect(page.locator('#rating tbody tr')).toHaveCount(rating.contests.length);
});

test('AC-22 no page breaks its own Content-Security-Policy or reports a script error', async ({ page }) => {
  const problems = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(message.text());
  });
  page.on('pageerror', (error) => problems.push(error.message));
  for (const address of allPages) await page.goto(address);
  expect(problems).toEqual([]);
});

test('AC-24 an unknown address shows the error page in three languages', async ({ page }) => {
  const response = await page.goto('/no-such-page');
  expect(response.status()).toBe(404);
  for (const lang of site.languages) {
    await expect(page.locator(`section[lang="${lang}"] h2`)).toHaveText(texts[lang].notFound.heading);
  }
  await page.locator('section[lang="kk"] a').click();
  await expect(page).toHaveURL(/\/kk\/index\.html/);
});

test('AC-25 every page is lighter than 1 MiB and shows its first content within 3 seconds on a slow phone connection', async ({ page }) => {
  // The numbers Lighthouse uses for a slow 4G phone: 1.6 Mbit/s down, 150 ms delay.
  const browser = await page.context().newCDPSession(page);
  await browser.send('Network.enable');
  await browser.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
  await browser.send('Network.setCacheDisabled', { cacheDisabled: true });

  for (const address of allPages) {
    const sizes = [];
    const count = (response) => sizes.push(response.body().then((body) => body.length));
    page.on('response', count);
    await page.goto(address, { waitUntil: 'networkidle' });
    page.off('response', count);
    const bytes = (await Promise.all(sizes)).reduce((sum, size) => sum + size, 0);
    const firstContent = await page.evaluate(
      () => performance.getEntriesByName('first-contentful-paint')[0]?.startTime,
    );
    expect(bytes, `${address} weighs ${bytes} bytes`).toBeLessThan(1024 * 1024);
    expect(firstContent, `${address} first content after ${firstContent} ms`).toBeLessThan(3000);
  }
});

test.describe('scripts switched off', () => {
  test.use({ javaScriptEnabled: false });

  test('AC-26 the start page, the navigation and the language links work without scripts', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/\/$/); // no redirect without scripts: the three links are shown
    await page.locator('a[lang="ru"]').click();
    await expect(page).toHaveURL(/\/ru\/index\.html/);
    await page.locator('nav.keys a', { hasText: texts.ru.nav.achievements }).click();
    await expect(page.locator('h1')).toHaveText(texts.ru.achievements.heading);
    await expect(page.locator('.score [role="img"]:visible')).toHaveCount(1);
    await page.locator('nav.langs a[data-lang="en"]').click();
    await expect(page).toHaveURL(/\/en\/achievements\.html/);
  });

  test('AC-26 without scripts the contact page says so and shows no dead form', async ({ page }) => {
    await page.goto('/en/contact.html');
    await expect(page.locator('form[data-contact]')).toBeHidden();
    await expect(page.locator('[data-no-script]')).toHaveText(texts.en.contact.noScript);
    await expect(page.locator('#links a')).toHaveAttribute('href', site.github);
  });
});

test('NFR-03 automated accessibility check finds no WCAG 2.1 A or AA problem', async ({ page }) => {
  test.slow(); // sixteen pages are analysed in full; on a busy computer that takes longer than 30 seconds
  for (const address of [...allPages, '/404.html']) {
    await page.goto(address);
    for (const folded of await page.locator('details').all()) await folded.locator('summary').click();
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const found = result.violations.map((violation) => `${violation.id}: ${violation.nodes.map((node) => node.target).join(', ')}`);
    expect(found, address).toEqual([]);
  }
});
