import { expect, test, type Page } from '@playwright/test';
import balance from '../../src/content/balance.json' with { type: 'json' };
import { miniGames } from '../../src/games/list';
import { look, mini, open, tap, targets } from './help';

// Every mini-game must pass all of these. Adding one to src/games/list.ts is enough.

const errors: string[] = [];
test.beforeEach(({ page }) => {
  errors.length = 0;
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
});
test.afterEach(async ({ page }) => {
  expect((await look(page, (g) => g.voice())).most, 'voices at once').toBeLessThanOrEqual(1);
  expect(errors).toEqual([]);
});

const role = async (page: Page, wanted: string) => (await targets(page)).filter((t) => t.role === wanted);

for (const game of miniGames) {
  const levels = balance.difficulty.levels[game.id];

  test.describe(game.id, () => {
    for (let level = 1; level <= levels; level += 1) {
      test(`plays through at level ${level}, with big targets, and pays once`, async ({ page }) => {
        await open(page, 'Toolkit', 'toolkit');
        await look(page, (g, [id, l]) => g.setLevel(id as string, l as number), [game.id, level]);
        await look(page, (g, s) => g.open(s), game.scene);
        await expect(page.locator('body')).toHaveAttribute('data-scene', game.id);

        const { turns } = await mini(page);
        expect(turns).toBeGreaterThanOrEqual(3);
        expect(turns).toBeLessThanOrEqual(5);
        const checkSizes = async () => {
          const seen = await targets(page);
          expect(seen.filter((t) => t.role === 'home')).toHaveLength(1);
          const { width, height } = page.viewportSize()!;
          for (const t of seen) {
            expect(t.width, `${t.name} width`).toBeGreaterThanOrEqual(126 - 0.01);
            expect(t.height, `${t.name} height`).toBeGreaterThanOrEqual(126 - 0.01);
            expect(t.x - t.width / 2, `${t.name} on screen`).toBeGreaterThanOrEqual(0);
            expect(t.x + t.width / 2, `${t.name} on screen`).toBeLessThanOrEqual(width);
            expect(t.y - t.height / 2, `${t.name} on screen`).toBeGreaterThanOrEqual(0);
            expect(t.y + t.height / 2, `${t.name} on screen`).toBeLessThanOrEqual(height);
          }
          const apart = (a: (typeof seen)[0], b: (typeof seen)[0]) =>
            Math.abs(a.x - b.x) * 2 >= a.width + b.width || Math.abs(a.y - b.y) * 2 >= a.height + b.height;
          seen.forEach((a, i) => seen.slice(i + 1).forEach((b) => expect(apart(a, b), `${a.name} and ${b.name} overlap`).toBe(true)));
        };

        for (let turn = 1; turn <= turns; turn += 1) {
          await expect.poll(async () => (await mini(page)).turn).toBe(turn);
          await checkSizes();
          expect(await look(page, (g) => g.coins())).toBe(0);
          await look(page, (g) => g.autoSolve());
          // Asking twice must not count twice.
          await look(page, (g) => g.autoSolve());
        }
        await expect.poll(async () => (await mini(page)).phase).toBe('done');
        await checkSizes();
        expect(await look(page, (g) => g.coins())).toBe(balance.economy.roundPays);
        await expect.poll(async () => (await look(page, (g) => g.voice())).said.at(-1), 'the word is sounded out').toMatch(/^[a-z]{3,}$/);

        // Another go works, and pays again only when it is finished.
        const replay = (await targets(page)).find((t) => t.name === 'replay')!;
        await tap(page, replay);
        await expect.poll(async () => (await mini(page)).turn).toBe(1);
        expect(await look(page, (g) => g.coins())).toBe(balance.economy.roundPays);
      });
    }

    test('helps at 7, 14 and 21 seconds, starts over at a touch, and goes calm at 50', async ({ page }) => {
      await page.clock.install();
      await open(page, game.scene, game.id);
      // From here time moves only when told to.
      await page.clock.pauseAt(await page.evaluate(() => Date.now() + 200));
      const wrong = (await role(page, 'wrong')).length;
      // Moves the fake clock in half-second steps until something changes, and says how long that took.
      const until = async (done: (m: Awaited<ReturnType<typeof mini>>) => boolean, limit: number) => {
        for (let s = 0.5; s <= limit; s += 0.5) {
          await page.clock.fastForward(500);
          if (done(await mini(page))) return s;
        }
        throw new Error('never happened');
      };
      const background = { x: 20, y: page.viewportSize()!.height - 20 };
      await tap(page, background);
      const near = (seconds: number, expected: number) => {
        expect(seconds).toBeGreaterThanOrEqual(expected - 0.5);
        expect(seconds).toBeLessThanOrEqual(expected + 1);
      };

      const first = await until((m) => m.hint === 1, 12);
      near(first, 7);
      expect(await mini(page)).toMatchObject({ hand: false, faded: 0 });
      const second = first + (await until((m) => m.hint === 2, 12));
      near(second, 14);
      expect(await mini(page)).toMatchObject({ hand: true, faded: 0, fullHelps: 0 });
      const third = second + (await until((m) => m.hint === 3, 12));
      near(third, 21);
      expect(await mini(page)).toMatchObject({ hand: true, faded: wrong, fullHelps: 1 });

      await tap(page, background);
      expect(await mini(page)).toMatchObject({ hint: 0, hand: false, faded: 0 });
      near(await until((m) => m.hint === 1, 12), 7);

      near(7 + (await until((m) => m.calm, 60)), 50);
      const said = (await look(page, (g) => g.voice())).said.length;
      for (let i = 0; i < 20; i += 1) await page.clock.fastForward(1000);
      expect((await look(page, (g) => g.voice())).said.length).toBe(said);
      expect((await mini(page)).hand).toBe(false);
      // She comes back: the question is asked again.
      await tap(page, background);
      expect((await look(page, (g) => g.voice())).said.length).toBe(said + 1);
    });

    test('five wrong answers never end the round or cost a coin', async ({ page }) => {
      await open(page, game.scene, game.id);
      await look(page, (g, id) => g.setLevel(id, 2), game.id);
      let taps = 0;
      const height = page.viewportSize()!.height;
      while (taps < 5) {
        const before = await mini(page);
        expect(before.phase).toBe('asking');
        const wrong = await role(page, 'wrong');
        const pick = wrong[Math.floor(Math.random() * wrong.length)];
        // When help has put the wrong ones away, miss everything instead.
        await tap(page, pick ?? { x: 20, y: height - 20 });
        taps += 1;
        await page.waitForTimeout(150);
        expect(await mini(page)).toMatchObject({ phase: 'asking', turn: before.turn });
        expect(await look(page, (g) => g.coins())).toBe(0);
      }
      // The answer is still there, and still works.
      expect(await role(page, 'right')).toHaveLength(1);
      const { turn } = await mini(page);
      await look(page, (g) => g.autoSolve());
      await expect.poll(async () => (await mini(page)).turn).toBe(turn + 1);
    });

    test('home always works, and leaves in silence', async ({ page }) => {
      await open(page, game.scene, game.id);
      const moments: (() => Promise<unknown>)[] = [
        async () => undefined,
        () => look(page, (g) => g.autoSolve()),
        async () => {
          for (;;) {
            const { phase } = await mini(page);
            if (phase === 'done') return;
            if (phase === 'asking') await look(page, (g) => g.autoSolve());
            await page.waitForTimeout(100);
          }
        },
      ];
      for (const reach of moments) {
        await look(page, (g) => g.open('Play'));
        await expect(page.locator('body')).toHaveAttribute('data-scene', 'play');
        await look(page, (g, s) => g.open(s), game.scene);
        await expect(page.locator('body')).toHaveAttribute('data-scene', game.id);
        await reach();
        await tap(page, (await role(page, 'home'))[0]!);
        await expect(page.locator('body')).toHaveAttribute('data-scene', 'play');
        const { now, said } = await look(page, (g) => g.voice());
        expect(now).toBe(0);
        await page.waitForTimeout(1500);
        expect((await look(page, (g) => g.voice())).said.length).toBe(said.length);
      }
    });

    test('20 opens and closes leave nothing behind', async ({ page }) => {
      await open(page, game.scene, game.id);
      const devtools = await page.context().newCDPSession(page);
      const visit = async () => {
        await look(page, (g, s) => g.open(s), game.scene);
        await expect(page.locator('body')).toHaveAttribute('data-scene', game.id);
        await look(page, (g) => g.autoSolve());
        await page.waitForTimeout(60);
        await look(page, (g) => g.open('Play'));
        await expect(page.locator('body')).toHaveAttribute('data-scene', 'play');
      };
      const measure = async () => {
        await page.waitForTimeout(300);
        await devtools.send('HeapProfiler.collectGarbage');
        const { usedSize } = await devtools.send('Runtime.getHeapUsage');
        return { left: await look(page, (g) => g.leftovers()), megabytes: usedSize / 1e6 };
      };
      for (let i = 0; i < 3; i += 1) await visit();
      const before = await measure();
      for (let i = 0; i < 20; i += 1) await visit();
      const after = await measure();
      expect(after.left).toEqual(before.left);
      expect(after.megabytes - before.megabytes).toBeLessThan(1);
    });
  });
}
