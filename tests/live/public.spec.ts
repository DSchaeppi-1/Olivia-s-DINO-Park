import { expect, test } from '@playwright/test';

// These use only what any visitor can see, so they also run against the published game.

test('starts, and never talks to anyone else', async ({ page, baseURL }) => {
  const home = new URL(baseURL!).origin;
  const elsewhere: string[] = [];
  const errors: string[] = [];
  page.on('request', (r) => {
    const url = new URL(r.url());
    if (!['data:', 'blob:'].includes(url.protocol) && url.origin !== home) elsewhere.push(r.url());
  });
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('./');
  await expect(page.locator('body')).toHaveAttribute('data-scene', 'title');
  const { width, height } = page.viewportSize()!;
  await page.touchscreen.tap(width / 2, height * 0.73);
  await expect(page.locator('body')).toHaveAttribute('data-scene', 'play');

  expect(elsewhere).toEqual([]);
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => typeof (window as unknown as Record<string, unknown>).__game)).toBe('undefined');
});

test('works with no internet once it has been opened', async ({ page, context }) => {
  await page.goto('./');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });

  await context.setOffline(true);
  // Prove the network is really gone, or this test would pass for the wrong reason.
  expect(await page.evaluate(() => fetch('./not-saved?' + Date.now()).then(() => 'online', () => 'offline'))).toBe('offline');

  await page.reload();
  await expect(page.locator('body')).toHaveAttribute('data-scene', 'title');
  const { width, height } = page.viewportSize()!;
  await page.touchscreen.tap(width / 2, height * 0.73);
  await expect(page.locator('body')).toHaveAttribute('data-scene', 'play');
});

test('can be installed full screen and sideways', async ({ page, request }) => {
  await page.goto('./');
  const link = await page.locator('link[rel="manifest"]').evaluate((l: HTMLLinkElement) => l.href);
  const app = await (await request.get(link)).json();
  expect(app).toMatchObject({ name: "Olivia's DINO Park", display: 'fullscreen', orientation: 'landscape' });

  const sizes: string[] = [];
  for (const icon of app.icons) {
    const reply = await request.get(new URL(icon.src, link).href);
    expect(reply.status(), icon.src).toBe(200);
    const png = await reply.body();
    const real = `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
    expect(real, icon.src).toBe(icon.sizes);
    sizes.push(`${icon.purpose ?? 'any'} ${real}`);
  }
  expect(sizes).toEqual(['any 192x192', 'any 512x512', 'maskable 512x512']);
});
