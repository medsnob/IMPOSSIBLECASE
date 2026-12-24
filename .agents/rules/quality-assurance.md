---
description: Permanent quality assurance rules for The Impossible Case (EN/FR bilingual medical education platform).
always_on: true
---

# The Impossible Case — Quality Assurance Rules

These rules apply to every future coding session in this repository:

1. **Inspect before editing**: Read the relevant existing source files, routes, and tests before making changes. Check `git status` and preserve all existing work. Never assume architecture or duplicate existing helpers.
2. **Consult Context7 when needed**: Before using unfamiliar APIs, upgrading dependencies, or changing Astro/React/Tailwind/Playwright configuration, consult version-appropriate official documentation via Context7 MCP (prefer primary official docs when sources conflict).
3. **Preserve EN ↔ FR parity**: Every user-facing feature, label, clinical caveat, error message, metadata field, and accessible description must maintain functional and factual parity between English and French. Keep natural medical French typography (NBSP before `;:?!%`, decimal commas, accents).
4. **Run relevant automated tests after each meaningful change**: Use targeted Playwright tests (`npm run test:en`, `npm run test:fr`, `npm run test:mobile`, or `npm run test:smoke`) and existing checks (`npm run verify`, `npm run test:call`, `npm run test:ox`).
5. **Always run BOTH EN and FR smoke tests**: Even when modifying only one language, run `npm run test:smoke` to verify both English and French critical journeys remain intact.
6. **Full suite + production build before finishing substantial work**: Run `npm run check:all` and `npm run test:e2e` before declaring substantial work complete.
7. **Investigate failures and fix introduced regressions**: Never weaken assertions, disable failing tests, silence errors, or auto-approve changed visual regression baselines to get a green run.
8. **Add permanent regression tests**: Every reproducible bug fix must include a targeted regression test so it cannot silently return (for example, keeping `WA-05` withdrawn phrasing guarded in `tests/e2e/editorial-regressions.spec.ts`).
9. **Use Playwright MCP for interactive debugging**: When diagnosing layout, spoiler, simulation, or accessibility issues, inspect the live local preview interactively using Playwright MCP in an isolated profile. Never submit fake votes or forms to production.
10. **Report actual results honestly**: State exactly what commands ran, what passed, what failed, and what remains unverified. Never fabricate test results, claim medical accuracy certification from automated tests, or commit/push/deploy without explicit authorization.
