import type { Page } from '@playwright/test';
import { getPublishedIssues } from '../../../src/data/issues.ts';
import { paths as fsPaths } from '../../../src/lib/falseSignalsEdition.ts';

export type Lang = 'en' | 'fr';

export interface RoutePair {
  id: string;
  kind: 'home' | 'issue' | 'series-index' | 'series-entry' | 'editorial' | 'methodology' | 'errata' | 'author';
  en: string;
  fr: string;
  label: string;
}

/**
 * Dynamically discovers every published bilingual route from the project's
 * authoritative manifests so future issues and False Signals entries inherit
 * shared global and bilingual tests automatically.
 */
export function discoverRoutePairs(): RoutePair[] {
  const issues = getPublishedIssues();

  const issuePairs: RoutePair[] = issues.map((issue) => ({
    id: `issue-${issue.number}`,
    kind: 'issue',
    en: issue.url,
    fr: issue.frUrl ?? issue.url,
    label: `Issue ${issue.number} (${issue.en.title})`,
  }));

  return [
    { id: 'home', kind: 'home', en: '/', fr: '/fr/', label: 'Homepage' },
    ...issuePairs,
    {
      id: 'false-signals-index',
      kind: 'series-index',
      en: fsPaths.en.index,
      fr: fsPaths.fr.index,
      label: 'False Signals Index',
    },
    {
      id: 'false-signals-01',
      kind: 'series-entry',
      en: fsPaths.en.entry,
      fr: fsPaths.fr.entry,
      label: 'False Signals 01 (The 85% Ceiling)',
    },
    { id: 'author', kind: 'author', en: '/mohamed-hamadi/', fr: '/fr/mohamed-hamadi/', label: 'Author Profile' },
    { id: 'editorial', kind: 'editorial', en: '/editorial/', fr: '/fr/editorial/', label: 'Editorial Standards' },
    { id: 'methodology', kind: 'methodology', en: '/methodology/', fr: '/fr/methodologie/', label: 'Methodology' },
    { id: 'errata', kind: 'errata', en: '/errata/', fr: '/fr/errata/', label: 'Errata & Corrections' },
  ];
}

export const ROUTE_PAIRS = discoverRoutePairs();

export const EN_ROUTES = ROUTE_PAIRS.map((pair) => ({
  id: pair.id,
  kind: pair.kind,
  lang: 'en' as const,
  path: pair.en,
  counterpart: pair.fr,
  label: `${pair.label} [EN]`,
}));

export const FR_ROUTES = ROUTE_PAIRS.map((pair) => ({
  id: pair.id,
  kind: pair.kind,
  lang: 'fr' as const,
  path: pair.fr,
  counterpart: pair.en,
  label: `${pair.label} [FR]`,
}));

export const ALL_ROUTES = [...EN_ROUTES, ...FR_ROUTES];

const BLOCKED_EXTERNAL_PATTERNS = [
  /buttondown\.com/i,
  /cloudflareinsights\.com/i,
  /sentry\.io/i,
  /sentry-cdn\.com/i,
  /\/_vercel\/insights/i,
];

export interface ErrorMonitor {
  pageErrors: string[];
  consoleErrors: string[];
  failedRequests: string[];
  assertClean: () => void;
}

/**
 * Intercepts third-party analytics/forms so tests never send real network writes,
 * and collects unexpected JS exceptions, console errors, and essential request failures.
 * Callers can mock `/api/votes` or `/api/submissions` explicitly after calling this helper.
 */
export async function attachErrorMonitors(
  page: Page,
  options: { blockApi?: boolean } = { blockApi: true }
): Promise<ErrorMonitor> {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  const failedRequests: string[] = [];

  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (BLOCKED_EXTERNAL_PATTERNS.some((rx) => rx.test(url))) {
      return route.abort();
    }
    if (options.blockApi && /\/api\/(votes|submissions)\b/i.test(url)) {
      return route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'blocked-in-test' }),
      });
    }
    return route.continue();
  });

  page.on('pageerror', (err) => pageErrors.push(err.message));

  page.on('console', (msg) => {
    if (msg.type() !== 'error') return;
    const text = msg.text();
    // Ignore intentionally aborted third-party analytics/test stubs
    if (/ERR_FAILED|ERR_ABORTED|503 \(Service Unavailable\)|blocked-in-test/i.test(text)) return;
    consoleErrors.push(text);
  });

  page.on('requestfailed', (req) => {
    const url = req.url();
    if (BLOCKED_EXTERNAL_PATTERNS.some((rx) => rx.test(url))) return;
    if (/\/api\/(votes|submissions)\b/i.test(url)) return;
    if (url.startsWith('http://127.0.0.1:') || url.startsWith('http://localhost:')) {
      const reason = req.failure()?.errorText ?? 'unknown';
      if (reason === 'net::ERR_ABORTED') return;
      failedRequests.push(`${req.method()} ${url} (${reason})`);
    }
  });

  return {
    pageErrors,
    consoleErrors,
    failedRequests,
    assertClean() {
      const problems = [
        ...pageErrors.map((e) => `pageerror: ${e}`),
        ...consoleErrors.map((e) => `console.error: ${e}`),
        ...failedRequests.map((e) => `requestfailed: ${e}`),
      ];
      if (problems.length > 0) {
        throw new Error(`Unexpected runtime issues:\n  - ${problems.join('\n  - ')}`);
      }
    },
  };
}
