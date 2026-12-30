import { defineConfig } from '@playwright/test';
import { shared } from './playwright.shared';

// Served from a folder, as GitHub Pages does, so a wrong path shows up here first.
const folder = '/dino/';
const serve = (outDir: string, port: number) => ({
  command: `npx vite preview --outDir ${outDir} --port ${port} --strictPort --bypass-lock --base ${folder}`,
  url: `http://localhost:${port}${folder}`,
  reuseExistingServer: false,
});

const on = (name: string, testDir: string, port: number) =>
  shared.projects!.map((p) => ({
    ...p,
    name: `${name} ${p.name}`,
    testDir,
    use: { ...p.use, baseURL: `http://localhost:${port}${folder}` },
  }));

export default defineConfig({
  ...shared,
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  webServer: [serve('dist-test', 4173), serve('dist', 4174)],
  projects: [...on('inside', 'tests/e2e', 4173), ...on('public', 'tests/live', 4174)],
});
