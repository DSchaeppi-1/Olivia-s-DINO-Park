import { expect, test } from '@playwright/test';
import { look, mini, open, tap, targets } from './help';

const named = async (page: Parameters<typeof targets>[0], name: string) => (await targets(page)).find((t) => t.name === name)!;

test('finds the right egg by tapping, and is told what a wrong one is', async ({ page }) => {
  await open(page, 'Practice', 'practice');
  const wrong = (await targets(page)).find((t) => t.role === 'wrong')!;
  await tap(page, wrong);
  await expect.poll(async () => (await look(page, (g) => g.voice())).said.at(-1)).toBe(wrong.name.replace('egg-', 'is-'));
  // Twice puts it away, a third time shows the answer.
  await tap(page, wrong);
  await expect.poll(async () => (await targets(page)).some((t) => t.name === wrong.name)).toBe(false);

  await tap(page, (await targets(page)).find((t) => t.role === 'right')!);
  await expect.poll(async () => (await mini(page)).turn).toBe(2);
});

async function toNest(page: Parameters<typeof targets>[0]) {
  await open(page, 'Practice', 'practice');
  for (const turn of [2, 3]) {
    await look(page, (g) => g.autoSolve());
    await expect.poll(async () => (await mini(page)).turn).toBe(turn);
  }
}

test('drags an egg to the nest, and one dropped elsewhere stays put', async ({ page }) => {
  await toNest(page);
  const devtools = await page.context().newCDPSession(page);
  const drag = async (from: { x: number; y: number }, to: { x: number; y: number }) => {
    const at = (x: number, y: number) => [{ x, y }];
    await devtools.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: at(from.x, from.y) });
    for (let i = 1; i <= 8; i += 1) {
      const touchPoints = at(from.x + ((to.x - from.x) * i) / 8, from.y + ((to.y - from.y) * i) / 8);
      await devtools.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints });
      await page.waitForTimeout(30);
    }
    await devtools.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(150);
  };

  const egg = await named(page, 'egg-plain');
  const dropped = { x: egg.x + 60, y: egg.y - egg.height * 0.4 };
  await drag(egg, dropped);
  const now = await named(page, 'egg-plain');
  expect(Math.hypot(now.x - dropped.x, now.y - dropped.y)).toBeLessThan(12);
  expect((await mini(page)).phase).toBe('asking');

  await drag(now, await named(page, 'nest'));
  await expect.poll(async () => (await mini(page)).phase).toBe('done');
});

test('moves an egg with two taps instead of a drag', async ({ page }) => {
  await toNest(page);
  await tap(page, await named(page, 'nest'));
  await page.waitForTimeout(200);
  expect((await mini(page)).phase).toBe('asking');
  await tap(page, await named(page, 'egg-plain'));
  await page.waitForTimeout(200);
  await tap(page, await named(page, 'nest'));
  await expect.poll(async () => (await mini(page)).phase).not.toBe('asking');
});

test('counts coins aloud into the slot, and pays once at the end', async ({ page }) => {
  await open(page, 'Toolkit', 'toolkit');
  await look(page, (g) => g.try('coinSlot', 3));
  const coin = await named(page, 'coin');
  expect(Math.min(coin.width, coin.height)).toBeGreaterThanOrEqual(126);
  for (let n = 1; n <= 3; n += 1) {
    expect((await look(page, (g) => g.toolkit())).paid).toBe(0);
    await tap(page, coin);
    await expect.poll(async () => (await look(page, (g) => g.voice())).said.at(-1)).toBe(String(n));
    expect((await look(page, (g) => g.toolkit())).filled).toBe(n);
  }
  await tap(page, coin);
  await expect.poll(async () => (await look(page, (g) => g.toolkit())).paid).toBe(1);
  await tap(page, coin);
  await page.waitForTimeout(800);
  expect(await look(page, (g) => g.toolkit())).toMatchObject({ paid: 1, filled: 3 });
  expect((await look(page, (g) => g.voice())).most).toBe(1);
});

test('bounces each letter exactly while its sound plays', async ({ page }) => {
  await open(page, 'Toolkit', 'toolkit');
  await look(page, (g) => g.try('wordBuilder', 'dig'));
  await expect.poll(async () => (await look(page, (g) => g.toolkit())).litLog.length).toBe(4);
  expect((await look(page, (g) => g.toolkit())).litLog).toEqual([[0, 'd'], [1, 'i'], [2, 'g'], [-1, 'dig']]);
});

test('the grown-up question opens for the right answer and closes for a wrong one', async ({ page }) => {
  for (const [digits, allowed] of [['49', true], ['48', false]] as const) {
    await open(page, 'Toolkit', 'toolkit');
    await look(page, (g) => g.try('parentGate'));
    expect((await look(page, (g) => g.toolkit())).gate).toBe('7 × 7 = ?');
    const keys = await targets(page);
    expect(keys).toHaveLength(11);
    const { width, height } = page.viewportSize()!;
    for (const k of keys) {
      expect(Math.min(k.width, k.height), k.name).toBeGreaterThanOrEqual(126 - 0.01);
      expect(k.x - k.width / 2 >= 0 && k.x + k.width / 2 <= width && k.y + k.height / 2 <= height, k.name).toBe(true);
    }
    for (const digit of digits) await tap(page, keys.find((k) => k.name === `key-${digit}`)!);
    await expect.poll(async () => (await look(page, (g) => g.toolkit())).allowed).toBe(allowed);
    expect(await targets(page)).toEqual([]);
  }
});
