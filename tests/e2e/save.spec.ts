import { expect, test } from '@playwright/test';

test('the zoo is still there after closing the game, and a damaged save falls back', async ({ page, context }) => {
  await page.goto('./');
  await page.evaluate(async () => {
    const file = window.__game!.save.open();
    const { state } = await file.load();
    state.coins = 3;
    await file.save(state);
    state.coins = 4;
    if (!(await file.save(state))) throw new Error('not saved');
  });
  await page.close();

  const again = await context.newPage();
  await again.goto('./');
  const read = () =>
    again.evaluate(async () => {
      const { state, from } = await window.__game!.save.open().load();
      return [state.coins, from];
    });
  expect(await read()).toEqual([4, 'main']);

  await again.evaluate(
    () =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('dino-park');
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const change = open.result.transaction('saves', 'readwrite');
          change.objectStore('saves').put('broken', 'main');
          change.oncomplete = () => (open.result.close(), resolve());
        };
      }),
  );
  await again.reload();
  expect(await read()).toEqual([3, 'backup']);
  expect(typeof (await again.evaluate(() => window.__game!.save.keep()))).toBe('boolean');
});
