# The Impossible Case — QA Guide

Permanent automated testing and quality assurance system for **The Impossible Case** (`https://www.readimpossiblecase.com/`, EN & FR).

## Everyday Commands

| Command | What it runs |
|---|---|
| `npm run dev` | Starts Astro dev server **plus** the debounced bilingual smoke-test watcher |
| `npm run dev:no-watch` | Opt-out Astro dev server without the watcher |
| `npm run test:smoke` | Fast EN & FR critical-journey smoke suite (Desktop Chrome + Mobile Chrome) |
| `npm run test:e2e` | Full Playwright suite across all configured browsers/devices (excluding visual snapshots) |
| `npm run test:en` | All English Playwright tests |
| `npm run test:fr` | All French Playwright tests |
| `npm run test:mobile` | Mobile Chrome, Mobile Safari, small 375px mobile, and tablet emulation |
| `npm run test:visual` | Deterministic visual regression comparison against approved baselines |
| `npm run test:performance` | Repeatable laboratory performance checks (CLS, JS bytes, scroll/slider pacing, reduced motion) |
| `npm run test:report` | Opens the latest HTML Playwright report |
| `npm run test:all` | Runs `npm run check:all` (types, build, SEO, call-flow, pulse-ox math) **plus** `npm run test:e2e` |

## How Automatic Testing Works (3 Layers)

1. **Local Watcher (`scripts/dev-watch.mjs`)**: Watches `src/`, `public/`, `ic-seo/`, and `tests/e2e/`. Debounces rapid saves (1.2s), prevents overlapping runs, queues the latest change if a test is running, and ignores `dist/`, `.astro/`, reports, screenshots, and `.tic-review/`.
2. **Permanent Antigravity Rule (`.agents/rules/quality-assurance.md`)**: Loaded automatically (`always_on: true`) in every future Antigravity session so agents inspect code first, consult Context7 when needed, preserve EN/FR parity, run smoke/full tests, add regression tests for fixed bugs, and never auto-approve visual diffs.
3. **GitHub Actions (`.github/workflows/qa-e2e.yml`)**: Runs on every push, PR, and manual dispatch across desktop Chromium/Firefox/WebKit, mobile Chrome/Safari emulation, 375px mobile, and tablet. Uses minimal permissions (`contents: read`), cancels superseded runs, caches npm & Playwright browsers, and uploads HTML reports, screenshots, traces, and videos on failure. Works completely independently of Antigravity and MCP servers.

## Reading Failures & Visual Diffs

- Run `npm run test:report` to inspect step-by-step traces, console errors, failed requests, and screenshots.
- For visual differences, inspect the side-by-side diff in the report. **Never** run `--update-snapshots` blindly. Update baselines only after intentional visual review:
  ```bash
  npx playwright test tests/e2e/visual.spec.ts --update-snapshots
  ```

## Adding a New Issue or False Signals Entry

- Add published issue metadata to `src/data/issues.ts` (and its EN/FR HTML files) — `tests/e2e/helpers/routes.ts` discovers it **automatically** so global health, overflow, broken links, keyboard focus, `hreflang`, and bilingual checks run with zero test rewrites.
- Add a dedicated flow spec (modeled on `tests/e2e/issue-001.spec.ts` or `tests/e2e/false-signals.spec.ts`) for unique commit-before-reveal steps or simulation math.
- Add regression guards for any withdrawn clinical wording to `tests/e2e/editorial-regressions.spec.ts` (following the `WA-05` pattern).

## Troubleshooting MCP Connections

Global MCP config lives in `~/.gemini/config/mcp_config.json` (zero secrets stored in git):
- **Playwright MCP**: Runs locally via `npx -y @playwright/mcp@latest --isolated`. If tools do not appear, restart Antigravity and check **Additional Options (...) > MCP Servers**.
- **GitHub MCP**: Uses the official read-only hosted endpoint `https://api.githubcopilot.com/mcp/readonly` (`X-MCP-Readonly: true`). Requires authentication in Antigravity's MCP UI or a personal OAuth/PAT flow — never paste tokens into chat or commit them.
- **Context7 MCP**: Uses `https://mcp.context7.com/mcp`. Works without an API key at base rate limits; optional key can be added locally outside version control.

## What Requires Manual Clinical Review

Automated tests verify behavior, links, math, metadata, spoiler guards, and withdrawn phrases (`WA-05`). **They cannot certify medical accuracy.** Always require a human clinician to verify primary source wording, clinical uncertainty, bedside safety guidance, and rights before publishing.
