import { test, expect } from '@playwright/test';
import { ALL_ROUTES, attachErrorMonitors } from './helpers/routes.ts';

test.describe('Global website health @global', () => {
  for (const route of ALL_ROUTES) {
    const langTag = route.lang === 'en' ? '@en' : '@fr';
    const isSmoke = ['home', 'issue-001', 'issue-002', 'false-signals-01'].includes(route.id);
    const titleSuffix = `${isSmoke ? ' @smoke' : ''} ${langTag}`;

    test(`${route.label} loads cleanly without overflow or broken assets${titleSuffix}`, async ({ page }) => {
      const monitor = await attachErrorMonitors(page);
      const response = await page.goto(route.path, { waitUntil: 'domcontentloaded' });

      expect(response?.status(), `HTTP status for ${route.path}`).toBe(200);
      await expect(page.locator('h1').first()).toBeVisible();

      // Verify images load (complete & naturalWidth > 0 when visible)
      const brokenImages = await page.evaluate(() =>
        Array.from(document.querySelectorAll('img'))
          .filter((img) => {
            const style = window.getComputedStyle(img);
            return style.display !== 'none' && style.visibility !== 'hidden' && img.loading !== 'lazy';
          })
          .filter((img) => !img.complete || img.naturalWidth === 0)
          .map((img) => img.getAttribute('src') || '(no src)')
      );
      expect(brokenImages, `Broken images on ${route.path}`).toEqual([]);

      // Verify no horizontal overflow at current viewport
      const overflow = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
      }));
      expect(
        overflow.scrollWidth,
        `Horizontal overflow on ${route.path} (${overflow.scrollWidth}px > ${overflow.innerWidth}px)`
      ).toBeLessThanOrEqual(overflow.innerWidth + 1);

      // Verify internal relative links resolve cleanly (same-origin href starting with /)
      const hrefs = await page.evaluate(() =>
        Array.from(document.querySelectorAll('a[href^="/"]'))
          .map((a) => a.getAttribute('href') || '')
          .filter((h) => h && !h.startsWith('//') && !h.startsWith('/_vercel/'))
          .map((h) => h.split('#')[0].split('?')[0])
      );
      const uniqueHrefs = Array.from(new Set(hrefs)).slice(0, 20);
      for (const href of uniqueHrefs) {
        const res = await page.request.get(href);
        expect(res.status(), `Internal link ${href} from ${route.path}`).toBe(200);
      }

      // Keyboard first-Tab focus check
      await page.keyboard.press('Tab');
      const activeTag = await page.evaluate(() => document.activeElement?.tagName ?? '');
      expect(['A', 'BUTTON', 'INPUT', 'SUMMARY'], `Keyboard focus target on ${route.path}`).toContain(activeTag);

      // Reload & history stability
      await page.reload({ waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1').first()).toBeVisible();

      monitor.assertClean();
    });
  }

  test('unknown EN and FR routes return HTTP 404 without self-canonical @en @fr', async ({ page }) => {
    for (const badPath of ['/nonexistent-qa-check/', '/fr/page-introuvable-qa/']) {
      const res = await page.goto(badPath, { waitUntil: 'domcontentloaded' });
      expect(res?.status(), `404 status for ${badPath}`).toBe(404);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/i);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    }
  });
});
