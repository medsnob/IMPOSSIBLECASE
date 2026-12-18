import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const srcPath = path.join(rootDir, 'public/wide-awake/index.html');
const dataPath = path.join(rootDir, 'src/data/wide-awake-fr.json');
const destPath = path.join(rootDir, 'public/fr/wide-awake/index.html');

const CHECKSUM_PATTERN = /\n<!-- sync-checksum:([a-f0-9]{64}) -->\s*$/;

function replaceExact(source, target, replacement, label) {
  if (!source.includes(target)) {
    throw new Error(`sync-wide-awake-fr: could not find expected block for ${label}`);
  }
  return source.replace(target, replacement);
}

function sha256(content) {
  return crypto.createHash('sha256').update(content, 'utf8').digest('hex');
}

function main() {
  const force = process.argv.includes('--force');
  const frData = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  let html = fs.readFileSync(srcPath, 'utf8');

  for (const rule of frData.replacements) {
    html = replaceExact(html, rule.target, rule.replacement, rule.label);
  }

  const enJsonLdMatch = html.match(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/
  );
  if (!enJsonLdMatch) {
    throw new Error('sync-wide-awake-fr: JSON-LD script block not found');
  }
  const frJsonLd = `<script type="application/ld+json">\n${JSON.stringify(frData.jsonLd, null, 2)}\n</script>`;
  html = html.replace(enJsonLdMatch[0], frJsonLd);

  const normalizedBody = html.trimEnd() + '\n';
  const digest = sha256(normalizedBody);
  const output = `${normalizedBody}<!-- sync-checksum:${digest} -->\n`;

  if (fs.existsSync(destPath) && !force) {
    const existing = fs.readFileSync(destPath, 'utf8');
    const match = existing.match(CHECKSUM_PATTERN);
    if (!match) {
      throw new Error(
        `sync-wide-awake-fr: ${path.relative(rootDir, destPath)} has no sync-checksum footer (manual edits detected). Re-run with --force only if you intentionally want to overwrite.`
      );
    }
    const recordedHash = match[1];
    const existingBody = existing.replace(CHECKSUM_PATTERN, '') + '\n';
    const actualHash = sha256(existingBody);
    if (actualHash !== recordedHash) {
      throw new Error(
        `sync-wide-awake-fr: refusing to overwrite modified ${path.relative(rootDir, destPath)} (checksum mismatch). Preserve French edits in src/data/wide-awake-fr.json or pass --force.`
      );
    }
  }

  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, output, 'utf8');
  console.log(
    `Generated ${path.relative(rootDir, destPath)} from ${path.relative(rootDir, srcPath)} + ${path.relative(rootDir, dataPath)} (sha256:${digest.slice(0, 12)})`
  );
}

main();
