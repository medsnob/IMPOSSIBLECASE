import { test, expect } from '@playwright/test';
import { attachErrorMonitors } from './helpers/routes.ts';

test.describe('Editorial & scientific regressions @editorial', () => {
  // WA-05: withdrawn unsupported frequency-band & misleading alarm wording must never return
  for (const cfg of [
    { lang: 'en' as const, route: '/wide-awake/', tag: '@en' },
    { lang: 'fr' as const, route: '/fr/wide-awake/', tag: '@fr' },
  ]) {
    test(`WA-05 withdrawn wording absent from Issue 001 [${cfg.lang.toUpperCase()}] ${cfg.tag}`, async ({ page }) => {
      const monitor = await attachErrorMonitors(page);
      await page.goto(cfg.route, { waitUntil: 'domcontentloaded' });
      const content = await page.content();

      expect(content).not.toMatch(/5[–-]15\s*Hz/i);
      expect(content).not.toContain('ALARM CH');
      expect(content).not.toContain('VOIE ALARME');
      expect(content).not.toContain('Why the monitor was fooled');
      expect(content).not.toContain('Pourquoi le moniteur s’est trompé');

      // SP-02: JSON-LD must remain spoiler-free
      const jsonLd = await page.locator('script[type="application/ld+json"]').first().textContent();
      expect(jsonLd ?? '').not.toMatch(/shivering artifact|artéfact de tremblement|heterotopic heart transplant|transplantation cardiaque hétérotopique/i);

      // V-10: JSON-LD citation count matches 6 references
      const parsed = JSON.parse(jsonLd ?? '{}');
      const graph = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
      const article = graph.find((n: { '@type'?: string }) => n['@type'] === 'Article');
      expect(article?.citation?.length).toBe(6);

      monitor.assertClean();
    });
  }

  // V-04: unpublished False Signals changelog must stay off public Errata pages
  for (const cfg of [
    { lang: 'en' as const, route: '/errata/', tag: '@en' },
    { lang: 'fr' as const, route: '/fr/errata/', tag: '@fr' },
  ]) {
    test(`V-04 & V-08 errata privacy and author meta [${cfg.lang.toUpperCase()}] ${cfg.tag}`, async ({ page }) => {
      const monitor = await attachErrorMonitors(page);
      await page.goto(cfg.route, { waitUntil: 'domcontentloaded' });

      await expect(page.locator('meta[name="author"]')).toHaveAttribute('content', 'Mohamed Hamadi');
      const text = await page.locator('body').innerText();
      expect(text).not.toMatch(/False Signals 01|Faux Signaux 01|Mir et al\./i);

      monitor.assertClean();
    });
  }

  // V-06: RSS feed includes False Signals EN Entry 01 with spoiler-free description
  test('V-06 RSS includes False Signals 01 without spoilers @en', async ({ request }) => {
    const res = await request.get('/rss.xml');
    expect(res.status()).toBe(200);
    const xml = await res.text();
    expect(xml).toContain('<link>https://www.readimpossiblecase.com/false-signals/the-85-percent-ceiling/</link>');
    expect(xml).not.toMatch(/methemoglobin|méthémoglobin/i);
  });
});
