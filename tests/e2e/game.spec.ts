import { expect, test, type Page } from '@playwright/test';
import type { GameHook } from '../../src/testHook';

const look = <T>(page: Page, read: (g: GameHook) => T) =>
  page.evaluate(`(${read.toString()})(window.__game)`) as Promise<T>;

const errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors.length = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('./');
  await expect(page.locator('body')).toHaveAttribute('data-scene', 'title');
});

test.afterEach(() => expect(errors).toEqual([]));

async function start(page: Page) {
  const button = (await look(page, (g) => g.targets())).find((t) => t.name === 'play')!;
  await page.touchscreen.tap(button.x, button.y);
  await expect(page.locator('body')).toHaveAttribute('data-scene', 'play');
}

test('tap to play leads to the egg', async ({ page }) => {
  expect(await look(page, (g) => g.handVisible())).toBe(true);
  await start(page);
  expect(await look(page, (g) => g.scenes())).toContain('Play');
  expect((await look(page, (g) => g.targets())).map((t) => t.name)).toEqual(['egg', 'practice']);
});

test('sound wakes on the first tap and the egg really makes a noise', async ({ page }) => {
  expect(await look(page, (g) => g.sound().peak)).toBe(0);
  await start(page);
  await expect.poll(() => look(page, (g) => g.sound().state)).toBe('running');

  const before = await look(page, (g) => g.sound().played);
  const egg = (await look(page, (g) => g.targets()))[0]!;
  await page.touchscreen.tap(egg.x, egg.y);
  expect(await look(page, (g) => g.sound().played)).toBe(before + 1);
  await expect.poll(() => look(page, (g) => g.sound().peak)).toBeGreaterThan(0.05);
});

test('everything tappable is at least 2 cm', async ({ page }) => {
  const seen = await look(page, (g) => g.targets());
  await start(page);
  seen.push(...(await look(page, (g) => g.targets())));
  expect(seen.map((t) => t.name).sort()).toEqual(['egg', 'play', 'practice']);
  for (const t of seen) {
    expect(t.width, `${t.name} width`).toBeGreaterThanOrEqual(126);
    expect(t.height, `${t.name} height`).toBeGreaterThanOrEqual(126);
  }
});

test('the hand steps aside while she plays and returns when she stops', async ({ page }) => {
  await start(page);
  expect(await look(page, (g) => g.handVisible())).toBe(true);
  const egg = (await look(page, (g) => g.targets()))[0]!;
  await page.touchscreen.tap(egg.x, egg.y);
  await expect.poll(() => look(page, (g) => g.handVisible())).toBe(false);
  // Real seconds, even on a tablet too slow to draw smoothly. Phaser stretches time by default.
  const from = Date.now();
  await expect.poll(() => look(page, (g) => g.handVisible()), { timeout: 20_000, intervals: [100] }).toBe(true);
  expect(Date.now() - from).toBeGreaterThan(6000);
  expect(Date.now() - from).toBeLessThan(9000);
});

test('held upright it asks to be turned, and taps do nothing', async ({ page }) => {
  const size = page.viewportSize()!;
  await expect(page.locator('#turn-me')).toBeHidden();

  await page.setViewportSize({ width: size.height, height: size.width });
  await expect(page.locator('#turn-me')).toBeVisible();
  await page.touchscreen.tap(size.height / 2, size.width / 2);
  await expect(page.locator('body')).toHaveAttribute('data-scene', 'title');

  await page.setViewportSize(size);
  await expect(page.locator('#turn-me')).toBeHidden();
  await start(page);
});

test('five taps in the corner show the speed, one does not', async ({ page }) => {
  await start(page);
  await page.touchscreen.tap(40, 40);
  expect(await look(page, (g) => g.badge())).toBe('');
  for (let i = 0; i < 4; i++) await page.touchscreen.tap(40, 40);
  await expect.poll(() => look(page, (g) => g.badge())).toMatch(/^speed \d+  slowest \d+\noffline ready  v\d/);
});

test('the speed shown is the real speed', async ({ page }) => {
  await start(page);
  for (let i = 0; i < 5; i++) await page.touchscreen.tap(40, 40);
  // Slow the game down on purpose, to about 12 frames a second.
  await page.evaluate(() => {
    const drag = () => {
      const until = performance.now() + 80;
      while (performance.now() < until);
      requestAnimationFrame(drag);
    };
    drag();
  });
  await expect
    .poll(async () => Number(/slowest (\d+)/.exec(await look(page, (g) => g.badge()))?.[1] ?? 99), { timeout: 10_000 })
    .toBeLessThan(15);
});
