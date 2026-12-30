import { defineConfig } from '@playwright/test';
import { shared } from './playwright.shared';

// Runs the public-build tests against the published game: LIVE_URL=https://.../ npm run e2e:live
const url = process.env.LIVE_URL;
if (!url) throw new Error('Set LIVE_URL to the address of the published game');

export default defineConfig({
  ...shared,
  testDir: 'tests/live',
  use: { ...shared.use, baseURL: url.endsWith('/') ? url : `${url}/` },
});
