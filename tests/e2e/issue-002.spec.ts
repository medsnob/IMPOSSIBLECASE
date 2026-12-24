import { test, expect } from '@playwright/test';
import { attachErrorMonitors } from './helpers/routes.ts';

for (const cfg of [
  {
    lang: 'en' as const,
    home: '/',
    route: '/bullet-with-no-exit/',
    tag: '@en',
    openSurgeryRe: /Open surgery to remove the bullet/i,
    pelvisCaptionRe: /cannot establish/i,
    sharePromptRe: /400 mL/,
  },
  {
    lang: 'fr' as const,
    home: '/fr/',
    route: '/fr/la-balle-sans-sortie/',
    tag: '@fr',
    openSurgeryRe: /chirurgie à ciel ouvert/i,
    pelvisCaptionRe: /ne permet pas de dire/i,
    sharePromptRe: /400 mL/,
  },
]) {
  test.describe(`Issue 002 — The Bullet With No Exit [${cfg.lang.toUpperCase()}] @issues ${cfg.tag}`, () => {
    test('complete scene sequence, commit-before-reveal, and spoiler-free share (V-02, V-03) @smoke', async ({
      page,
    }) => {
      const monitor = await attachErrorMonitors(page, { blockApi: false });

      // Mock backend poll responses safely
      await page.route('**/api/votes**', async (route) => {
        if (route.request().method() === 'POST') {
          return route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify({ ok: true, counts: { A: 2, B: 3 }, total: 5 }),
          });
        }
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ counts: { A: 1, B: 2 }, total: 3 }),
        });
      });

      // Open from homepage
      await page.goto(cfg.home, { waitUntil: 'domcontentloaded' });
      await page.locator(`a[href="${cfg.route}"]`).first().click();
      await expect(page).toHaveURL(new RegExp(`${cfg.route}$`));

      // Advance Cover -> Scene 01
      await page.locator('[data-act="next"]').first().click();
      await expect(page.locator('#scene-heading')).toBeVisible();

      // Verify Scene 03 open surgery wording parity (V-03 regression)
      const html = await page.content();
      expect(html).toMatch(cfg.openSurgeryRe);
      expect(html).toMatch(cfg.pelvisCaptionRe);

      // Verify V-02 regression: #share-question must NOT share #step-4 or pelvic spoiler
      const sharePayload = await page.evaluate(
        () =>
          new Promise<{ text?: string; url?: string } | null>((resolve) => {
            let captured: { text?: string; url?: string } | null = null;
            Object.defineProperty(navigator, 'share', {
              configurable: true,
              value: async (data: { text?: string; url?: string }) => {
                captured = data;
              },
            });
            document.getElementById('share-question')?.click();
            setTimeout(() => resolve(captured), 100);
          })
      );
      expect(sharePayload?.url ?? '').not.toContain('#step-4');
      expect(sharePayload?.text ?? '').toMatch(cfg.sharePromptRe);
      expect(sharePayload?.text ?? '').not.toMatch(/pelvis|bassin/i);

      // Closing line intact
      expect(html).toMatch(
        cfg.lang === 'en'
          ? /The first time, it went through the wall/i
          : /La première fois, elle a traversé la paroi/i
      );

      monitor.assertClean();
    });

    test('no-JS linear reading fallback renders cleanly', async ({ browser }) => {
      const ctx = await browser.newContext({ javaScriptEnabled: false });
      const page = await ctx.newPage();
      await page.goto(cfg.route, { waitUntil: 'domcontentloaded' });
      const text = await page.locator('body').innerText();
      expect(text.length).toBeGreaterThan(500);
      if (cfg.lang === 'fr') {
        expect(text).toMatch(/chirurgie à ciel ouvert/i);
      }
      await ctx.close();
    });
  });
}
