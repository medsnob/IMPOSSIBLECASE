import { test, expect } from '@playwright/test';
import { attachErrorMonitors } from './helpers/routes.ts';

for (const cfg of [
  {
    lang: 'en' as const,
    route: '/false-signals/the-85-percent-ceiling/',
    tag: '@en',
    decimalSep: '.',
    spoilerRe: /methemoglobinemia/i,
  },
  {
    lang: 'fr' as const,
    route: '/fr/faux-signaux/le-plafond-85/',
    tag: '@fr',
    decimalSep: ',',
    spoilerRe: /méthémoglobinémie/i,
  },
]) {
  test.describe(`False Signals 01 — The 85% Ceiling [${cfg.lang.toUpperCase()}] @simulation ${cfg.tag}`, () => {
    test('initial state, presets, extremes, 85% experiment, caution edge, and keyboard control @smoke', async ({
      page,
    }) => {
      const monitor = await attachErrorMonitors(page);
      await page.goto(cfg.route, { waitUntil: 'domcontentloaded' });

      // Spoiler-free meta description
      const metaDesc = await page.locator('meta[name="description"]').getAttribute('content');
      expect(metaDesc ?? '').not.toMatch(cfg.spoilerRe);

      // Instrument hydrated and initial state (M=1, S=98 -> SpO2=97%)
      const mSlider = page.locator('#m');
      const sSlider = page.locator('#s');
      await expect(mSlider).toHaveValue('1');
      await expect(sSlider).toHaveValue('98');
      await expect(page.locator('#read')).toHaveText('97');

      // Toggle co-oximetry panel
      const labToggle = page.locator('#labToggle');
      await labToggle.click();
      await expect(page.locator('#lab')).toBeVisible();

      // 85% experiment: M=0 vs M=50 at S=85 keeps SpO2=85 while FO2Hb halves 85% -> 42.5%
      await mSlider.fill('0');
      await sSlider.fill('85');
      await expect(page.locator('#read')).toHaveText('85');
      await expect(page.locator('#fo')).toContainText('85');

      await mSlider.fill('50');
      await expect(page.locator('#read')).toHaveText('85');
      await expect(page.locator('#fo')).toContainText(cfg.lang === 'fr' ? '42,5' : '42.5');

      // Rounding edge: M=70, S=86 -> integer 85 / 1-dec 85.1 (or 85,1 in FR)
      await mSlider.fill('70');
      await sSlider.fill('86');
      await expect(page.locator('#read')).toHaveText('85');
      await expect(page.locator('#precise')).toContainText(cfg.lang === 'fr' ? '85,1' : '85.1');

      // Caution threshold strictly follows S < 70
      await sSlider.fill('69');
      await expect(page.locator('#caution')).toBeVisible();
      await sSlider.fill('70');
      await expect(page.locator('#caution')).toBeHidden();

      // Presets (3 buttons) and pause/play toggle
      const presets = page.locator('[data-case]');
      await expect(presets).toHaveCount(3);
      await presets.nth(1).click(); // Test mixture: M=38, S=100 -> 88%, FO2Hb 62%
      await expect(page.locator('#read')).toHaveText('88');
      await expect(page.locator('#fo')).toContainText('62');

      await presets.nth(2).click(); // Low sO2: M=50, S=60 -> 81%, FO2Hb 30%
      await expect(page.locator('#read')).toHaveText('81');
      await expect(page.locator('#fo')).toContainText('30');

      const motionBtn = page.locator('#motion');
      await motionBtn.click();
      await motionBtn.click();

      // Keyboard arrow responsiveness
      await sSlider.focus();
      await page.keyboard.press('ArrowRight');
      await expect(sSlider).toHaveValue('61');

      monitor.assertClean();
    });

    test('print preview renders white background and visible 3-row fallback table (V-14)', async ({ page }) => {
      const monitor = await attachErrorMonitors(page);
      await page.goto(cfg.route, { waitUntil: 'domcontentloaded' });
      await page.emulateMedia({ media: 'print' });

      const styles = await page.evaluate(() => {
        const fb = document.querySelector('fs-oximeter .fallback');
        const mach = document.querySelector('fs-oximeter .machine');
        const header = document.querySelector('.fs header');
        return {
          bg: getComputedStyle(document.body).backgroundColor,
          fg: getComputedStyle(document.body).color,
          fallbackDisplay: fb ? getComputedStyle(fb).display : null,
          fallbackRows: fb ? fb.querySelectorAll('tbody tr').length : 0,
          machineDisplay: mach ? getComputedStyle(mach).display : null,
          headerDisplay: header ? getComputedStyle(header).display : null,
        };
      });

      expect(styles.bg).toBe('rgb(255, 255, 255)');
      expect(styles.fg).toBe('rgb(17, 17, 17)');
      expect(styles.fallbackDisplay).toBe('block');
      expect(styles.fallbackRows).toBe(3);
      expect(styles.machineDisplay).toBe('none');
      expect(styles.headerDisplay).toBe('none');

      monitor.assertClean();
    });

    test('no-JS fallback table matches prettyPct formatting (V-16)', async ({ browser }) => {
      const ctx = await browser.newContext({ javaScriptEnabled: false });
      const page = await ctx.newPage();
      await page.goto(cfg.route, { waitUntil: 'domcontentloaded' });
      const rows = await page.locator('.fallback tbody tr').allInnerTexts();
      expect(rows).toHaveLength(3);
      expect(rows[0]).toContain(cfg.lang === 'fr' ? '97,02' : '97.02');
      expect(rows[1]).toContain('62');
      expect(rows[1]).not.toContain('62.00');
      expect(rows[1]).not.toContain('62,00');
      expect(rows[2]).toContain('30');
      await ctx.close();
    });
  });
}
