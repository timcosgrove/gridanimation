import { expect, test } from '@playwright/test';

const PANES = 104;

// Collects uncaught page errors and console errors, so each test can assert none happened.
function trackErrors(page) {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

const countPaths = (page) => page.locator('svg path').count();

test.describe('with the animation running', () => {
  test('loads the window and starts animating without errors', async ({ page }) => {
    const errors = trackErrors(page);
    await page.clock.install();
    await page.goto('/');
    await expect(page.locator('svg path[id^="shape"]')).toHaveCount(PANES);

    // Waves animate temporary copies of panes, so more paths appear.
    await page.clock.runFor(500);
    expect(await countPaths(page)).toBeGreaterThan(PANES);
    expect(errors).toEqual([]);
  });
});

test.describe('driven by the test hook (?test)', () => {
  test.beforeEach(async ({ page }) => {
    // A controllable clock makes animation timing exact instead of waiting in real time.
    await page.clock.install();
    await page.goto('/?test');
    await page.waitForFunction(() => window.grid);
  });

  test('starts idle, with every pane hidden', async ({ page }) => {
    await page.clock.runFor(2000);
    expect(await countPaths(page)).toBe(PANES);
    const opacities = await page.$$eval('svg path', (paths) =>
      paths.map((p) => p.getAttribute('opacity')),
    );
    expect(new Set(opacities)).toEqual(new Set(['0']));
  });

  test('a wave adds temporary copies and removes them all when done', async ({ page }) => {
    const errors = trackErrors(page);
    await page.evaluate(() => {
      const { Seq, Patterns } = window.grid;
      Seq.wave(Patterns.blueFade, 50, false, 'xWave');
    });
    await page.clock.runFor(200);
    expect(await countPaths(page)).toBeGreaterThan(PANES);

    // 13 steps × 50 ms, then 300 ms + 1000 ms of animation per copy.
    await page.clock.runFor(3000);
    expect(await countPaths(page)).toBe(PANES);
    expect(errors).toEqual([]);
  });

  test('every pattern runs without errors and leaves no copies behind', async ({ page }) => {
    const errors = trackErrors(page);
    const { stepLists, direct } = await page.evaluate(() => {
      const { Patterns } = window.grid;
      const names = Object.keys(Patterns);
      return {
        stepLists: names.filter((name) => Array.isArray(Patterns[name])),
        direct: names.filter((name) => typeof Patterns[name] === 'function'),
      };
    });
    expect(stepLists).toHaveLength(6);
    expect(direct).toEqual(['basic', 'basicRed', 'throb']);

    // One step-list pattern per column, plus a direct pattern on row 8.
    await page.evaluate(
      ({ stepLists, direct }) => {
        const { Shapes, Patterns } = window.grid;
        stepLists.forEach((name, i) => {
          const shape = Shapes[`shape${i + 1}_1`];
          shape.activatePattern(shape.setPattern(Patterns[name]));
        });
        direct.forEach((name, i) => {
          Shapes[`shape${i + 1}_8`].activatePattern(Patterns[name]);
        });
      },
      { stepLists, direct },
    );
    await page.clock.runFor(200);
    expect(await countPaths(page)).toBe(PANES + stepLists.length);
    for (let i = 1; i <= direct.length; i += 1) {
      expect(await page.locator(`#shape${i}_8`).getAttribute('opacity')).toBe('1');
    }

    await page.clock.runFor(2000);
    expect(await countPaths(page)).toBe(PANES);
    expect(errors).toEqual([]);
  });

  test('image fills reuse one <pattern> per image', async ({ page }) => {
    await page.evaluate(() => {
      const { Seq, Patterns } = window.grid;
      Seq.all(Patterns.pinktileFade);
      Seq.all(Patterns.pinktileFade);
    });
    expect(await page.locator('svg defs pattern').count()).toBe(1);
  });

  test('throb keeps changing colour until another pattern replaces it', async ({ page }) => {
    const fillOf = () => page.locator('#shape13_8').getAttribute('fill');
    await page.evaluate(() => {
      const { Shapes, Patterns } = window.grid;
      Shapes.shape13_8.activatePattern(Patterns.throb);
    });

    const fills = new Set();
    for (let i = 0; i < 20; i += 1) {
      await page.clock.runFor(500);
      fills.add(await fillOf());
    }
    expect(fills.size).toBeGreaterThan(5);
    expect(await page.locator('#shape13_8').getAttribute('opacity')).toBe('1');

    // Replacing it with a cloned-copy pattern stops the loop and hides the pane itself.
    await page.evaluate(() => {
      const { Shapes, Patterns } = window.grid;
      const shape = Shapes.shape13_8;
      shape.activatePattern(shape.setPattern(Patterns.redFade));
    });
    const stoppedAt = await fillOf();
    await page.clock.runFor(5000);
    expect(await fillOf()).toBe(stoppedAt);
    expect(await page.locator('#shape13_8').getAttribute('opacity')).toBe('0');
    expect(await countPaths(page)).toBe(PANES);
  });

  test('throb stops when replaced by another pattern that animates the pane', async ({ page }) => {
    await page.evaluate(() => {
      const { Shapes, Patterns } = window.grid;
      Shapes.shape13_8.activatePattern(Patterns.throb);
    });
    await page.clock.runFor(3000);

    // Pin basic's random timing: it fades to black over 3998 ms, holds black,
    // and starts its next cycle at 4997 ms.
    await page.evaluate(() => {
      const { Shapes, Patterns } = window.grid;
      Math.random = () => 0.999;
      Shapes.shape13_8.activatePattern(Patterns.basic);
    });
    await page.clock.runFor(4500);
    // If throb's loop had resumed, it would still be changing the colour.
    expect(await page.locator('#shape13_8').getAttribute('fill')).toBe('#000000');
  });
});
