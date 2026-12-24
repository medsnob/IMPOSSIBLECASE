#!/usr/bin/env node
/**
 * Layer 1 local development watcher:
 * Runs alongside `astro dev` via `npm run dev` (opt out with `npm run dev:no-watch`).
 * Debounces rapid saves, prevents overlapping test processes, queues the latest
 * change while a run is active, and ignores generated reports/build outputs.
 */
import { watch } from 'node:fs';
import { spawn } from 'node:child_process';
import { join, resolve } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..');
const WATCH_DIRS = ['src', 'public', 'ic-seo', 'tests/e2e'].map((d) => join(ROOT, d));
const IGNORE_PATTERN = /(?:^|\/)(?:dist|\.astro|test-results|playwright-report|blob-report|\.tic-review|node_modules|\.git)(?:\/|$)|\.(?:png|jpg|jpeg|webp|avif|pdf|log|tmp)$/i;

const DEBOUNCE_MS = 1200;
let timer = null;
let running = false;
let queued = false;
let lastChanged = '';

function timestamp() {
  return new Date().toISOString().slice(11, 19);
}

function runSmokeTest(reason) {
  if (running) {
    queued = true;
    lastChanged = reason;
    return;
  }
  running = true;
  queued = false;
  console.log(`\n[qa-watch ${timestamp()}] Change detected (${reason}) — running bilingual smoke test...`);

  const child = spawn(
    'npx',
    ['playwright', 'test', '--project=desktop-chromium', '--project=mobile-chrome', '--grep=@smoke'],
    {
      cwd: ROOT,
      stdio: 'inherit',
      env: { ...process.env, PLAYWRIGHT_NO_OPEN: '1' },
    }
  );

  child.on('exit', (code) => {
    running = false;
    if (code === 0) {
      console.log(`[qa-watch ${timestamp()}] PASS — bilingual smoke test green.`);
    } else {
      console.error(`[qa-watch ${timestamp()}] FAIL (exit ${code}) — inspect output above.`);
    }
    if (queued) {
      const next = lastChanged;
      queued = false;
      runSmokeTest(next);
    }
  });
}

function schedule(file) {
  if (!file || IGNORE_PATTERN.test(file)) return;
  lastChanged = file;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    runSmokeTest(lastChanged);
  }, DEBOUNCE_MS);
}

console.log('[qa-watch] Watching src/, public/, ic-seo/, tests/e2e/ for bilingual smoke tests.');
console.log('[qa-watch] Tip: use `npm run dev:no-watch` to run Astro dev without the watcher.');

const watchers = [];
for (const dir of WATCH_DIRS) {
  try {
    const w = watch(dir, { recursive: true }, (_event, filename) => {
      if (filename) schedule(`${dir.slice(ROOT.length + 1)}/${filename}`);
    });
    watchers.push(w);
  } catch (err) {
    console.warn(`[qa-watch] Could not watch ${dir}: ${err.message}`);
  }
}

// Start Astro dev server in the same lifecycle when invoked via `npm run dev`
const withDev = process.argv.includes('--with-dev');
let devServer = null;
if (withDev) {
  devServer = spawn('npx', ['astro', 'dev'], { cwd: ROOT, stdio: 'inherit' });
  devServer.on('exit', (code) => {
    for (const w of watchers) w.close();
    process.exit(code ?? 0);
  });
}

function shutdown() {
  if (timer) clearTimeout(timer);
  for (const w of watchers) w.close();
  if (devServer) devServer.kill('SIGTERM');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
