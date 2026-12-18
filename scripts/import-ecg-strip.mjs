#!/usr/bin/env node
/**
 * License-gated ECG strip importer (`scripts/import-ecg-strip.mjs`).
 *
 * Normalizes an open-access / redistribution-licensed CSV or WFDB-exported JSON/CSV
 * sample array into a compact JSON fixture under `src/data/ecg/`.
 *
 * NEVER downloads or commits credentialed/restricted datasets automatically.
 * Refuses to proceed unless `--license` matches an explicit open-redistribution allowlist.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const defaultFixtureDir = path.join(rootDir, 'src/data/ecg');

export const ALLOWED_OPEN_LICENSES = new Set([
  'CC0-1.0',
  'CC-BY-4.0',
  'CC-BY-3.0',
  'ODC-BY-1.0',
  'ODbL-1.0',
  'MIT',
  'BSD-3-Clause',
  'Public-Domain',
]);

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

function usageAndExit(message) {
  console.error(`Error: ${message}`);
  console.error(
    [
      '',
      'Usage:',
      '  node scripts/import-ecg-strip.mjs \\',
      '    --input <path.csv|path.json> \\',
      '    --out <src/data/ecg/name.json> \\',
      '    --dataset-id <id> --record-id <id> --lead <name> \\',
      '    --fs <Hz> --license <SPDX-or-open-license> \\',
      '    [--gain 1] [--baseline 0] [--units mV|uV|adc] [--column 0|name] [--start 0] [--duration 4]',
      '',
      `Allowed open-redistribution licenses: ${Array.from(ALLOWED_OPEN_LICENSES).join(', ')}`,
    ].join('\n')
  );
  process.exit(1);
}

function parseCsvSamples(text, columnSpec) {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

  if (lines.length === 0) {
    throw new Error('CSV input contains no data rows.');
  }

  const firstCells = lines[0].split(',').map((c) => c.trim());
  const hasHeader = firstCells.some((cell) => Number.isNaN(Number(cell)));

  let colIndex = 0;
  let startRow = 0;

  if (hasHeader) {
    startRow = 1;
    // Skip optional WFDB rdsamp second header line like "(sec),(mV)"
    if (lines.length > 1 && /^\s*["'(]/.test(lines[1].split(',')[0]?.trim() ?? '')) {
      const row1Nums = lines[1].split(',').map((c) => Number(c.trim()));
      if (row1Nums.some((n) => Number.isNaN(n))) {
        startRow = 2;
      }
    }
    if (columnSpec !== undefined) {
      const asNum = Number(columnSpec);
      if (Number.isInteger(asNum) && asNum >= 0 && asNum < firstCells.length) {
        colIndex = asNum;
      } else {
        const found = firstCells.findIndex(
          (name) => name.replace(/^["']|["']$/g, '').toLowerCase() === columnSpec.toLowerCase()
        );
        if (found === -1) {
          throw new Error(`Column "${columnSpec}" not found in CSV header: ${firstCells.join(', ')}`);
        }
        colIndex = found;
      }
    } else if (firstCells.length > 1 && /^(time|sample|elapsed)/i.test(firstCells[0])) {
      colIndex = 1;
    }
  } else if (columnSpec !== undefined) {
    const asNum = Number(columnSpec);
    if (!Number.isInteger(asNum) || asNum < 0 || asNum >= firstCells.length) {
      throw new Error(`Numeric --column index "${columnSpec}" out of range (0..${firstCells.length - 1}).`);
    }
    colIndex = asNum;
  } else if (firstCells.length > 1) {
    colIndex = 1; // assume col 0 is time/sample when multi-column headerless CSV
  }

  const rawValues = [];
  for (let r = startRow; r < lines.length; r++) {
    const parts = lines[r].split(',');
    const cell = (parts[colIndex] ?? '').trim();
    const num = Number(cell);
    if (!Number.isFinite(num)) {
      throw new Error(`Non-numeric sample "${cell}" at data row ${r + 1}, column ${colIndex}.`);
    }
    rawValues.push(num);
  }
  return rawValues;
}

function parseJsonSamples(text) {
  const parsed = JSON.parse(text);
  if (Array.isArray(parsed)) {
    return parsed.map((v, idx) => {
      const n = Number(v);
      if (!Number.isFinite(n)) {
        throw new Error(`Non-finite JSON sample at index ${idx}.`);
      }
      return n;
    });
  }
  if (parsed && Array.isArray(parsed.samples)) {
    return parsed.samples.map((v, idx) => {
      const n = Number(v);
      if (!Number.isFinite(n)) {
        throw new Error(`Non-finite JSON sample at index ${idx}.`);
      }
      return n;
    });
  }
  throw new Error('JSON input must be a numeric array or an object with a numeric `samples` array.');
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const inputPathRaw = args.get('input');
  const outPathRaw = args.get('out');
  const datasetId = args.get('dataset-id')?.trim();
  const recordId = args.get('record-id')?.trim();
  const lead = args.get('lead')?.trim();
  const license = args.get('license')?.trim();
  const fsHz = Number(args.get('fs'));
  const gain = args.has('gain') ? Number(args.get('gain')) : 1;
  const baseline = args.has('baseline') ? Number(args.get('baseline')) : 0;
  const units = (args.get('units') ?? 'mV').trim();
  const startSec = args.has('start') ? Number(args.get('start')) : 0;
  const durationSec = args.has('duration') ? Number(args.get('duration')) : 4.0;
  const columnSpec = args.get('column');
  const allowExternalOut = args.get('allow-external-out') === 'true';

  if (!license) {
    usageAndExit('Missing required --license flag. Restricted/unlicensed datasets are blocked.');
  }
  if (!ALLOWED_OPEN_LICENSES.has(license)) {
    usageAndExit(
      `License "${license}" is not in the open-redistribution allowlist. Credentialed or restricted PhysioNet datasets cannot be imported.`
    );
  }

  if (!inputPathRaw) usageAndExit('Missing --input path.');
  if (!outPathRaw) usageAndExit('Missing --out path.');
  if (!datasetId) usageAndExit('Missing --dataset-id.');
  if (!recordId) usageAndExit('Missing --record-id.');
  if (!lead) usageAndExit('Missing --lead.');
  if (!Number.isFinite(fsHz) || fsHz < 50 || fsHz > 2000) {
    usageAndExit('--fs must be a finite sampling rate between 50 and 2000 Hz.');
  }
  if (!Number.isFinite(gain) || gain === 0) {
    usageAndExit('--gain must be a non-zero finite number.');
  }
  if (!Number.isFinite(baseline)) {
    usageAndExit('--baseline must be a finite number.');
  }
  if (!['mV', 'uV', 'adc'].includes(units)) {
    usageAndExit('--units must be one of: mV, uV, adc.');
  }
  if (!Number.isFinite(startSec) || startSec < 0) {
    usageAndExit('--start must be >= 0.');
  }
  if (!Number.isFinite(durationSec) || durationSec <= 0) {
    usageAndExit('--duration must be > 0.');
  }

  const inputPath = path.resolve(rootDir, inputPathRaw);
  const outPath = path.resolve(rootDir, outPathRaw);
  if (!allowExternalOut) {
    const relToFixtureDir = path.relative(defaultFixtureDir, outPath);
    if (relToFixtureDir.startsWith('..') || path.isAbsolute(relToFixtureDir)) {
      usageAndExit(
        `Output path must stay inside src/data/ecg/ (got ${outPathRaw}). Pass --allow-external-out only for local scratch verification.`
      );
    }
  }

  if (!fs.existsSync(inputPath)) {
    usageAndExit(`Input file does not exist: ${inputPath}`);
  }

  const rawText = fs.readFileSync(inputPath, 'utf8');
  const ext = path.extname(inputPath).toLowerCase();
  const rawSamples = ext === '.json' ? parseJsonSamples(rawText) : parseCsvSamples(rawText, columnSpec);

  const startIdx = Math.floor(startSec * fsHz);
  const targetCount = Math.round(durationSec * fsHz);
  const window = rawSamples.slice(startIdx, startIdx + targetCount);
  if (window.length < 10) {
    throw new Error(
      `Extracted slice from start=${startSec}s has only ${window.length} sample(s); need at least 10.`
    );
  }

  const unitFactor = units === 'uV' ? 0.001 : 1;
  const samplesMv = window.map((raw) => {
    const mv = ((raw - baseline) / gain) * unitFactor;
    if (!Number.isFinite(mv)) {
      throw new Error('Normalized mV value became non-finite.');
    }
    return Math.round(mv * 10000) / 10000;
  });

  const minMv = Math.min(...samplesMv);
  const maxMv = Math.max(...samplesMv);

  const fixture = {
    schemaVersion: 1,
    provenance: 'licensed-real-strip',
    datasetId,
    recordId,
    lead,
    samplingRateHz: fsHz,
    gain,
    units: 'mV',
    sourceUnits: units,
    license,
    durationSec: Math.round((samplesMv.length / fsHz) * 1000) / 1000,
    sampleCount: samplesMv.length,
    minMv,
    maxMv,
    samplesMv,
  };

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, `${JSON.stringify(fixture, null, 2)}\n`, 'utf8');
  console.log(
    `Imported ${fixture.sampleCount} samples (${fixture.durationSec}s @ ${fsHz} Hz, license=${license}) -> ${path.relative(rootDir, outPath)}`
  );
}

if (path.resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  main();
}
