#!/usr/bin/env node
/**
 * Build-time generator for Issue 001's "Recorded separately" ECG schematic (`#rhythm-schematic`).
 *
 * Uses the clean-room McSharry-Clifford dynamical ECG engine (`src/lib/ecgDynamicalModel.ts`)
 * by default, or optionally accepts license-verified JSON fixtures created by
 * `scripts/import-ecg-strip.mjs`.
 *
 * Keeps `public/wide-awake/index.html` static, fast, and deterministic.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  generateFastPolymorphicTrace,
  generateLeadV5CompositeTrace,
  generateSingleLeadArtifactTrace,
  generateSinusEcgMcSharry,
  samplesToSvgPath,
} from '../src/lib/ecgDynamicalModel.ts';
import { ALLOWED_OPEN_LICENSES } from './import-ecg-strip.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const wideAwakePaths = [
  path.join(rootDir, 'public/wide-awake/index.html'),
  path.join(rootDir, 'public/fr/wide-awake/index.html'),
];

function parseArgs(argv) {
  const args = new Map();
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;
    const eqIdx = token.indexOf('=');
    if (eqIdx !== -1) {
      args.set(token.slice(2, eqIdx), token.slice(eqIdx + 1));
    } else {
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        args.set(token.slice(2), next);
        i += 1;
      } else {
        args.set(token.slice(2), 'true');
      }
    }
  }
  return args;
}

function loadLicensedFixture(relPath) {
  const fullPath = path.resolve(rootDir, relPath);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Fixture file not found: ${relPath}`);
  }
  const data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  if (!data || data.provenance !== 'licensed-real-strip') {
    throw new Error(`Fixture ${relPath} must have provenance="licensed-real-strip".`);
  }
  if (typeof data.license !== 'string' || !ALLOWED_OPEN_LICENSES.has(data.license)) {
    throw new Error(
      `Fixture ${relPath} rejected by license gate (license="${data.license ?? 'missing'}").`
    );
  }
  if (!Array.isArray(data.samplesMv) || data.samplesMv.length < 10) {
    throw new Error(`Fixture ${relPath} has invalid or insufficient samplesMv.`);
  }
  for (let i = 0; i < data.samplesMv.length; i++) {
    if (!Number.isFinite(data.samplesMv[i])) {
      throw new Error(`Fixture ${relPath} contains non-finite sample at index ${i}.`);
    }
  }
  return data;
}

function assertBoundedPath(label, result, bounds) {
  if (result.d.includes('NaN') || result.d.includes('Infinity')) {
    throw new Error(`${label} SVG path contains NaN or Infinity.`);
  }
  if (result.minX < bounds.xStart - 0.1 || result.maxX > bounds.xEnd + 0.1) {
    throw new Error(
      `${label} X out of bounds [${bounds.xStart}, ${bounds.xEnd}]: [${result.minX}, ${result.maxX}]`
    );
  }
  if (result.minY < bounds.yMin - 0.1 || result.maxY > bounds.yMax + 0.1) {
    throw new Error(
      `${label} Y out of bounds [${bounds.yMin}, ${bounds.yMax}]: [${result.minY}, ${result.maxY}]`
    );
  }
}

function replaceBlockOrLegacyLine(html, startMarker, endMarker, legacyRegex, replacementInner, label) {
  const blockRegex = new RegExp(
    `${startMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${endMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`
  );
  const block = `${startMarker}\n            ${replacementInner}\n            ${endMarker}`;
  if (blockRegex.test(html)) {
    return html.replace(blockRegex, block);
  }
  if (legacyRegex.test(html)) {
    return html.replace(legacyRegex, block);
  }
  throw new Error(`Could not locate target slot for ${label}`);
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const dryRun = args.get('dry-run') === 'true';

  const fixtureA = args.get('panel-a-fixture')
    ? loadLicensedFixture(args.get('panel-a-fixture'))
    : null;
  const fixtureV1 = args.get('v1-fixture')
    ? loadLicensedFixture(args.get('v1-fixture'))
    : null;
  const fixtureV5 = args.get('v5-fixture')
    ? loadLicensedFixture(args.get('v5-fixture'))
    : null;

  const waveA = fixtureA ?? generateSingleLeadArtifactTrace(500, 4.0, 2026101);
  const waveV1 = fixtureV1 ?? generateFastPolymorphicTrace(500, 4.0, 2026202);
  const sinusBase = generateSinusEcgMcSharry();
  const waveV5 = fixtureV5 ?? generateLeadV5CompositeTrace(sinusBase, waveV1, 0.085);

  const boundsA = {
    xStart: 224,
    xEnd: 660,
    yMin: 30,
    yMax: 82,
    baselineY: 56,
    buckets: 240,
    simplifyTolerancePx: 0.45,
  };
  const boundsV1 = {
    xStart: 224,
    xEnd: 660,
    yMin: 140,
    yMax: 194,
    baselineY: 167,
    buckets: 220,
    simplifyTolerancePx: 0.45,
  };
  const boundsV5 = {
    xStart: 224,
    xEnd: 660,
    yMin: 208,
    yMax: 266,
    baselineY: 252,
    pxPerMv: 31,
    buckets: 230,
    simplifyTolerancePx: 0.25,
  };

  const pathA = samplesToSvgPath(waveA.samplesMv, boundsA);
  const pathV1 = samplesToSvgPath(waveV1.samplesMv, boundsV1);
  const pathV5 = samplesToSvgPath(waveV5.samplesMv, boundsV5);

  assertBoundedPath('Panel A', pathA, boundsA);
  assertBoundedPath('Panel B Lead V1', pathV1, boundsV1);
  assertBoundedPath('Panel B Lead V5', pathV5, boundsV5);

  console.log('Generated deterministic dynamical ECG schematic paths:');
  for (const [name, p, w] of [
    ['Panel A (EMG artifact)', pathA, waveA],
    ['Panel B · V1 (fast polymorphic)', pathV1, waveV1],
    ['Panel B · V5 (McSharry P-QRS-T + mild crosstalk)', pathV5, waveV5],
  ]) {
    console.log(
      `  - ${name}: ${w.samplesMv.length} samples (${w.samplingRateHz} Hz) -> ${p.pointCount} SVG pts, x=[${p.minX}, ${p.maxX}], y=[${p.minY}, ${p.maxY}], mV=[${p.minMv.toFixed(3)}, ${p.maxMv.toFixed(3)}]`
    );
  }

  if (dryRun) return;

  // Subtle 1-second time markers inside Panel A and Panel B (4.0 s window: 224..660 -> 109 px/s)
  const ticksA = [333, 442, 551]
    .map((x) => `<line x1="${x}" y1="30" x2="${x}" y2="82" stroke="#191a20" stroke-width="1"/>`)
    .join('\n            ');
  const ticksB = [333, 442, 551]
    .map((x) => `<line x1="${x}" y1="138" x2="${x}" y2="266" stroke="#191a20" stroke-width="1"/>`)
    .join('\n            ');

  const pathElA =
    `${ticksA}\n            ` +
    `<path id="ecg-path-a" data-provenance="${waveA.provenance}" d="${pathA.d}" fill="none" stroke="#7fa6c9" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;

  const pathElV1 =
    `${ticksB}\n            ` +
    `<path id="ecg-path-v1" data-provenance="${waveV1.provenance}" d="${pathV1.d}" fill="none" stroke="#ff9139" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/>`;

  // Panel B Lead V5 replaces BOTH the stray unlabeled orange ghost path and the hand-drawn P-QRS-T path
  const pathElV5 = `<path id="ecg-path-v5" data-provenance="${waveV5.provenance}" d="${pathV5.d}" fill="none" stroke="#f5f3ee" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`;

  for (const targetFile of wideAwakePaths) {
    let html = fs.readFileSync(targetFile, 'utf8');

    html = replaceBlockOrLegacyLine(
      html,
      '<!-- ecg:panel-a:start -->',
      '<!-- ecg:panel-a:end -->',
      /<path d="M224 54 L232 32[^"]*" fill="none" stroke="#ff9d4d"[^>]*\/>/,
      pathElA,
      'Panel A'
    );

    html = replaceBlockOrLegacyLine(
      html,
      '<!-- ecg:panel-b-v1:start -->',
      '<!-- ecg:panel-b-v1:end -->',
      /<path d="M224 168 L231 143[^"]*" fill="none" stroke="#ff821f"[^>]*\/>/,
      pathElV1,
      'Panel B Lead V1'
    );

    html = replaceBlockOrLegacyLine(
      html,
      '<!-- ecg:panel-b-v5:start -->',
      '<!-- ecg:panel-b-v5:end -->',
      /<path d="M224 240 L238 238[^"]*" fill="none" stroke="#ff821f"[^>]*\/>\s*<path d="M224 240 L244 240[^"]*" fill="none" stroke="#f5f3ee"[^>]*\/>/,
      pathElV5,
      'Panel B Lead V5'
    );

    fs.writeFileSync(targetFile, html, 'utf8');
    console.log(`Updated ${path.relative(rootDir, targetFile)} cleanly.`);
  }
}

main();
