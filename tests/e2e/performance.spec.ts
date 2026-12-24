import { test, expect } from '@playwright/test';
import { attachErrorMonitors } from './helpers/routes.ts';

/**
 * Repeatable laboratory performance checks (NOT real-user Core Web Vitals field data).
 * Budgets are generous enough to avoid CI flakiness while catching real regressions.
 */
test.describe('Laboratory performance budgets @perf', () => {
  test('homepage and issues load with low CLS and bounded JS payload', async ({ page }) => {
    const monitor = await attachErrorMonitors(page);
    for (const path of ['/', '/fr/', '/wide-awake/', '/bullet-with-no-exit/', '/false-signals/the-85-percent-ceiling/']) {
      let jsBytes = 0;
      const listener = (res: { request: () => { resourceType: () => string }; headers: () => Record<string, string> }) => {
        if (res.request().resourceType() === 'script') {
          const len = Number(res.headers()['content-length'] || 0);
          if (Number.isFinite(len)) jsBytes += len;
        }
      };
      page.on('response', listener);

      await page.goto(path, { waitUntil: 'load' });
      const cls = await page.evaluate(
        () =>
          new Promise<number>((resolve) => {
            let value = 0;
            try {
              const obs = new PerformanceObserver((list) => {
                for (const entry of list.getEntries() as Array<{ hadRecentInput?: boolean; value?: number }>) {
                  if (!entry.hadRecentInput) value += entry.value ?? 0;
                }
              });
              obs.observe({ type: 'layout-shift', buffered: true });
              setTimeout(() => {
                obs.disconnect();
                resolve(value);
              }, 200);
            } catch {
              resolve(0);
            }
          })
      );
      page.off('response', listener);

      expect(cls, `CLS on ${path}`).toBeLessThanOrEqual(0.05);
      expect(jsBytes, `JS content-length bytes on ${path}`).toBeLessThanOrEqual(250_000);
    }
    monitor.assertClean();
  });

  test('Issue 001 scroll pacing and False Signals slider stay responsive under rapid updates', async ({ page }) => {
    const monitor = await attachErrorMonitors(page);

    // Issue 001 scroll frame pacing
    await page.goto('/wide-awake/', { waitUntil: 'domcontentloaded' });
    const scrollStats = await page.evaluate(
      () =>
        new Promise<{ avgMs: number; maxMs: number }>((resolve) => {
          const dts: number[] = [];
          let last = performance.now();
          let step = 0;
          function tick(now: number) {
            dts.push(now - last);
            last = now;
            step += 1;
            window.scrollTo(0, step * 180);
            if (step < 10) requestAnimationFrame(tick);
            else {
              const samples = dts.slice(1);
              resolve({
                avgMs: samples.reduce((a, b) => a + b, 0) / samples.length,
                maxMs: Math.max(...samples),
              });
            }
          }
          requestAnimationFrame(tick);
        })
    );
    expect(scrollStats.avgMs).toBeLessThan(80);

    // False Signals rapid slider updates
    await page.goto('/false-signals/the-85-percent-ceiling/', { waitUntil: 'domcontentloaded' });
    const sliderAvgMs = await page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const m = document.getElementById('m') as HTMLInputElement;
          const values = [0, 10, 20, 38, 50, 70, 30, 1];
          const dts: number[] = [];
          let i = 0;
          function next() {
            const t0 = performance.now();
            m.value = String(values[i]);
            m.dispatchEvent(new Event('input', { bubbles: true }));
            requestAnimationFrame(() => {
              dts.push(performance.now() - t0);
              i += 1;
              if (i < values.length) next();
              else resolve(dts.reduce((a, b) => a + b, 0) / dts.length);
            });
          }
          next();
        })
    );
    expect(sliderAvgMs).toBeLessThan(80);

    monitor.assertClean();
  });

  test('reduced-motion preference pauses False Signals animation cleanly', async ({ page }) => {
    const monitor = await attachErrorMonitors(page);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/false-signals/the-85-percent-ceiling/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#motion')).toHaveClass(/stopped/);
    monitor.assertClean();
  });
});
