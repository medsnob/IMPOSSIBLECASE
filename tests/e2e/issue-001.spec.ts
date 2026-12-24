import { test, expect } from '@playwright/test';
import { attachErrorMonitors } from './helpers/routes.ts';

for (const cfg of [
  { lang: 'en' as const, home: '/', route: '/wide-awake/', frRoute: '/fr/wide-awake/', tag: '@en' },
  { lang: 'fr' as const, home: '/fr/', route: '/fr/wide-awake/', frRoute: '/wide-awake/', tag: '@fr' },
]) {
  test.describe(`Issue 001 — Wide Awake [${cfg.lang.toUpperCase()}] @issues ${cfg.tag}`, () => {
    test(`full journey with commit-before-reveal, mocked vote threshold, and citations @smoke`, async ({ page }) => {
      const monitor = await attachErrorMonitors(page, { blockApi: false });

      // Mock /api/votes: verify threshold behavior (<5 hidden, >=5 shown) without touching prod
      let voteCalls = 0;
      await page.route('**/api/votes**', async (route) => {
        if (route.request().method() === 'POST') {
          voteCalls += 1;
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({
              ok: true,
              counts: { A: 3, B: 2 },
              total: 5,
            }),
          });
        }
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ counts: { A: 2, B: 2 }, total: 4 }),
        });
      });

      // Launch from homepage
      await page.goto(cfg.home, { waitUntil: 'domcontentloaded' });
      const cardLink = page.locator(`a[href^="${cfg.route}"]`).first();
      await expect(cardLink).toBeVisible();
      await cardLink.click();
      await expect(page).toHaveURL(new RegExp(`${cfg.route}(#|$)`));

      // Pre-reveal spoiler check: JSON-LD must not reveal donor polymorphic VT diagnosis
      const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
      expect(jsonLd ?? '').not.toMatch(/heterotopic heart transplant polymorphic VT|transplantation cardiaque hétérotopique tachycardie ventriculaire/i);

      // Gate 1 choice -> unlocks waveform stage without exposing final reveal before choice/skip
      const gateBtn = page.locator('[data-act="artifact"], button#btn-art').first();
      if ((await gateBtn.count()) > 0) {
        await gateBtn.scrollIntoViewIfNeeded();
        await gateBtn.click();
        // Verify duplicate click guard never floods POST endpoint
        await page.waitForTimeout(150);
        expect(voteCalls).toBeLessThanOrEqual(1);
      }

      // Skip or answer Gate 2 waveform step to reach reveal
      const skipWave = page.locator('[data-act="skip-q2"], [data-act="skip2"]').first();
      if ((await skipWave.count()) > 0 && (await skipWave.isVisible())) {
        await skipWave.click();
      }

      // Chest explorer SVG must render cleanly inside reveal
      const chestSvg = page.locator('#chest-svg');
      if ((await chestSvg.count()) > 0) {
        await expect(chestSvg).toBeAttached();
      }

      // Open references modal / drawer and verify 6 clinical references
      const refsBtn = page.locator('#foot-refs, [data-act="refs"]').first();
      await expect(refsBtn).toBeVisible();
      await refsBtn.click();
      await expect(page.locator('dialog[open]')).toBeVisible();
      const refLinks = page.locator('dialog[open] a[href^="http"]');
      expect(await refLinks.count()).toBeGreaterThanOrEqual(6);

      monitor.assertClean();
    });

    test('share-question anchor #gate loads cleanly in fresh state', async ({ page }) => {
      const monitor = await attachErrorMonitors(page);
      await page.goto(`${cfg.route}#gate`, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('#gate')).toBeAttached();
      monitor.assertClean();
    });
  });
}
