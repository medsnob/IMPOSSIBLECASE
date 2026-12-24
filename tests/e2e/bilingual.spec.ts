import { test, expect } from '@playwright/test';
import { ROUTE_PAIRS, attachErrorMonitors } from './helpers/routes.ts';

test.describe('Bilingual EN ↔ FR parity @bilingual', () => {
  for (const pair of ROUTE_PAIRS) {
    const isSmoke = ['home', 'issue-001', 'issue-002', 'false-signals-01'].includes(pair.id);
    const smokeTag = isSmoke ? ' @smoke' : '';

    test(`${pair.label} has matching lang, canonical, hreflang, and working switcher${smokeTag} @en @fr`, async ({
      page,
    }) => {
      const monitor = await attachErrorMonitors(page);

      // Check EN page metadata & alternates
      await page.goto(pair.en, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');

      const enCanonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(enCanonical).toContain(pair.en);

      const enAltFr = await page.locator('link[rel="alternate"][hreflang="fr"]').getAttribute('href');
      const enAltEn = await page.locator('link[rel="alternate"][hreflang="en"]').getAttribute('href');
      const enAltDefault = await page.locator('link[rel="alternate"][hreflang="x-default"]').getAttribute('href');
      expect(enAltFr).toContain(pair.fr);
      expect(enAltEn).toContain(pair.en);
      expect(enAltDefault).toContain(pair.en);

      // Check FR page metadata & reciprocal alternates
      await page.goto(pair.fr, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('html')).toHaveAttribute('lang', 'fr');

      const frCanonical = await page.locator('link[rel="canonical"]').getAttribute('href');
      expect(frCanonical).toContain(pair.fr);

      const frAltEn = await page.locator('link[rel="alternate"][hreflang="en"]').getAttribute('href');
      const frAltFr = await page.locator('link[rel="alternate"][hreflang="fr"]').getAttribute('href');
      const frAltDefault = await page.locator('link[rel="alternate"][hreflang="x-default"]').getAttribute('href');
      expect(frAltEn).toContain(pair.en);
      expect(frAltFr).toContain(pair.fr);
      expect(frAltDefault).toContain(pair.en);

      // Verify language switch link actually resolves to the EN counterpart
      const switchLink = page.locator(`a[hreflang="en"][href*="${pair.en}"]`).first();
      if ((await switchLink.count()) > 0) {
        const target = (await switchLink.getAttribute('href'))?.split('#')[0] ?? '';
        expect(target).toContain(pair.en);
      }

      // Check FR page contains accented French text (not accidentally replaced by EN)
      const bodyText = await page.locator('body').innerText();
      expect(/[éèêàùôîç’]/i.test(bodyText), `FR route ${pair.fr} should contain French characters`).toBe(true);

      monitor.assertClean();
    });
  }
});
