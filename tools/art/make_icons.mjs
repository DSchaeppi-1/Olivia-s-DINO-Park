// Draws the app icons from the egg picture. Run with: npm run assets
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { chromium } from '@playwright/test';

const egg = `data:image/svg+xml;base64,${readFileSync('src/assets/art/egg.svg').toString('base64')}`;
const local = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(existsSync(local) ? { executablePath: local } : {});
mkdirSync('public/icons', { recursive: true });

// Android crops "maskable" icons to a circle or squircle, so that egg is smaller and the colour runs to the edge.
for (const [name, size, eggHeight, radius] of [
  ['icon-192', 192, 0.82, 0.22],
  ['icon-512', 512, 0.82, 0.22],
  ['maskable-512', 512, 0.62, 0],
]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0;background:transparent"><div style="width:${size}px;height:${size}px;
    border-radius:${size * radius}px;display:grid;place-items:center;
    background:radial-gradient(circle at 50% 35%,#fffbd0,#8fdc5c 55%,#2f8f43)">
    <img src="${egg}" style="height:${size * eggHeight}px"></div>`);
  await page.locator('img').evaluate((img) => img.decode());
  await page.screenshot({ path: `public/icons/${name}.png`, omitBackground: true });
  await page.close();
}
await browser.close();
console.log('icons drawn');
