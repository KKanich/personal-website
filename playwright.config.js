// Browser tests. They run against the built site in dist/, served on localhost,
// or against the public site when BASE_URL is set:
//   BASE_URL=https://24b032134.42web.io npx playwright test --project=edge-laptop

import { defineConfig } from '@playwright/test';

const publicSite = process.env.BASE_URL;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: true,
  // The free host takes many quick requests for an attack and then refuses this computer for an
  // hour. Against the public site the tests therefore run one at a time and stop at the third failure.
  workers: publicSite ? 1 : undefined,
  maxFailures: publicSite ? 3 : 0,
  reporter: [['list'], ['json', { outputFile: 'reports/e2e.json' }]],
  use: { baseURL: publicSite ?? 'http://localhost:4173' },
  // The browsers already installed on this computer are used; nothing is downloaded.
  projects: [
    { name: 'edge-laptop', use: { channel: 'msedge', viewport: { width: 1280, height: 720 } } },
    { name: 'edge-phone', use: { channel: 'msedge', viewport: { width: 375, height: 667 }, hasTouch: true } },
    { name: 'chrome-laptop', use: { channel: 'chrome', viewport: { width: 1280, height: 720 } } },
  ],
  webServer: publicSite
    ? undefined
    : { command: 'node tools/serve.js dist 4173', url: 'http://localhost:4173', reuseExistingServer: true },
});
