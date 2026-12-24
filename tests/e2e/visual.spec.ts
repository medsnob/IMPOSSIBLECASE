import { test, expect } from '@playwright/test';
import { attachErrorMonitors } from './helpers/routes.ts';

/**
 * Deterministic visual regression suite.
 * Never auto-approve changed baselines. Run `npm run test:visual` to compare;
 * explicitly run `npx playwright test tests/e2e/visual.spec.ts --update-snapshots`
 * only after human visual review.
 */
const VISUAL_TARGETS = [
  { name: 'home-en', path: '/' },
  { name: 'home-fr', path: '/fr/' },
  { name: 'issue-001-open-en', path: '/wide-awake/' },
  { name: 'issue-001-open-fr', path: '/fr/wide-awake/' },
  { name: 'issue-002-open-en', path: '/bullet-with-no-exit/' },
  { name: 'issue-002-open-fr', path: '/fr/la-balle-sans-sortie/' },
  { name: 'false-signals-01-en', path: '/false-signals/the-85-percent-ceiling/' },
  { name: 'false-signals-01-fr', path: '/fr/faux-signaux/le-plafond-85/' },
  { name: 'errata-en', path: '/errata/' },
  { name: 'errata-fr', path: '/fr/errata/' },
];

test.describe('Visual regression baselines @visual', () => {
  for (const target of VISUAL_TARGETS) {
    test(`${target.name} matches baseline`, async ({ page }) => {
      await attachErrorMonitors(page);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(target.path, { waitUntil: 'networkidle' });
      await expect(page).toHaveScreenshot(`${target.name}.png`, {
        fullPage: false,
        maxDiffPixelRatio: 0.02,
      });
    });
  }
});
