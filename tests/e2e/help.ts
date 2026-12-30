import { expect, type Page } from '@playwright/test';
import type { GameHook } from '../../src/testHook';

export const look = <T, A = undefined>(page: Page, read: (g: GameHook, arg: A) => T, arg?: A) =>
  page.evaluate(`(${read.toString()})(window.__game, ${JSON.stringify(arg)})`) as Promise<T>;

export type Target = ReturnType<GameHook['targets']>[number];

export const targets = (page: Page) => look(page, (g) => g.targets());
export const mini = async (page: Page) => (await look(page, (g) => g.mini()))!;
export const tap = (page: Page, t: { x: number; y: number }) => page.touchscreen.tap(t.x, t.y);

/** Past the title, with sound allowed, straight to one screen. */
export async function open(page: Page, scene: string, announced: string) {
  await page.goto('./');
  await expect(page.locator('body')).toHaveAttribute('data-scene', 'title');
  await tap(page, { x: 300, y: 300 });
  await expect(page.locator('body')).toHaveAttribute('data-scene', 'play');
  await look(page, (g, s) => g.open(s), scene);
  await expect(page.locator('body')).toHaveAttribute('data-scene', announced);
}
