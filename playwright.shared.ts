import { existsSync } from 'node:fs';
import type { PlaywrightTestConfig } from '@playwright/test';

// The build container has its own Chromium. GitHub Actions installs Playwright's.
const local = '/opt/pw-browsers/chromium';

const tablet = (width: number, height: number) => ({
  viewport: { width, height },
  deviceScaleFactor: 1.5,
  hasTouch: true,
  isMobile: true,
});

export const shared: PlaywrightTestConfig = {
  timeout: 60_000,
  expect: { timeout: 15_000 },
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    trace: 'off',
    launchOptions: {
      ...(existsSync(local) ? { executablePath: local } : {}),
      args: ['--enable-unsafe-swiftshader'],
    },
  },
  projects: [
    { name: '10-inch', use: tablet(1280, 800) },
    { name: '8-inch', use: tablet(960, 600) },
  ],
};
