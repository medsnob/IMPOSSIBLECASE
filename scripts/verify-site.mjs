import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const publicDir = path.join(rootDir, 'public');
const SITE_ORIGIN = 'https://www.readimpossiblecase.com';
const SITE_PREFIX = `${SITE_ORIGIN}/`;

const TEXT_EXTENSIONS = new Set([
  '.html',
  '.xml',
  '.txt',
  '.js',
  '.mjs',
  '.css',
  '.json',
]);

const VALID_PROVENANCE_TYPES = new Set(['reported', 'derived', 'discrepancy']);

async function loadIssuesManifest() {
  try {
    return await import('../src/data/issues.ts');
  } catch {
    const ts = await import('typescript');
    const source = fs.readFileSync(
      path.join(rootDir, 'src/data/issues.ts'),
      'utf8'
    );
    const transpiled = ts.default.transpileModule(source, {
      compilerOptions: {
        module: ts.default.ModuleKind.ESNext,
        target: ts.default.ScriptTarget.ES2022,
      },
    });
    const encoded = Buffer.from(transpiled.outputText, 'utf8').toString('base64');
    return await import(`data:text/javascript;base64,${encoded}`);
  }
}

function walkFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

function isTextFile(filePath) {
  const base = path.basename(filePath);
  if (base === '_headers') return true;
  return TEXT_EXTENSIONS.has(path.extname(filePath).toLowerCase());
}

function assertNonEmptyString(value, label) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`${label} must be a non-empty string.`);
  }
}

function assertOptionalNonEmptyString(value, label) {
  if (value !== undefined) {
    assertNonEmptyString(value, label);
  }
}

function verifyVercelConfig() {
  const vercelPath = path.join(rootDir, 'vercel.json');
  if (!fs.existsSync(vercelPath)) {
    throw new Error('vercel.json is missing.');
  }
  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(vercelPath, 'utf8'));
  } catch (err) {
    throw new Error(`vercel.json is not valid JSON: ${err.message}`);
  }

  if (!Array.isArray(parsed.headers)) {
    throw new Error('vercel.json must define a headers array.');
  }

  const findRule = (source) =>
    parsed.headers.find((rule) => rule && rule.source === source && Array.isArray(rule.headers));

  const rootRule = findRule('/(.*)');
  if (!rootRule) {
    throw new Error('vercel.json is missing "/(.*)" security headers rule.');
  }

  const headerMap = new Map(
    rootRule.headers.map((h) => [String(h.key).toLowerCase(), String(h.value)])
  );
  const requiredSecurityHeaders = [
    ['x-content-type-options', 'nosniff'],
    ['referrer-policy', 'strict-origin-when-cross-origin'],
    ['x-frame-options', 'DENY'],
    ['permissions-policy', 'camera=(), microphone=(), geolocation=()'],
  ];
  for (const [key, expectedVal] of requiredSecurityHeaders) {
    if (headerMap.get(key) !== expectedVal) {
      throw new Error(
        `vercel.json "${key}" header mismatch: expected "${expectedVal}", found "${headerMap.get(key)}".`
      );
    }
  }

  for (const cacheSource of ['/fonts/(.*)', '/images/(.*)']) {
    const rule = findRule(cacheSource);
    const cacheCtrl = rule?.headers.find(
      (h) => String(h.key).toLowerCase() === 'cache-control'
    )?.value;
    if (cacheCtrl !== 'public, max-age=31536000, immutable') {
      throw new Error(
        `vercel.json "${cacheSource}" must set Cache-Control: public, max-age=31536000, immutable.`
      );
    }
  }

  return parsed.headers.length;
}

function verifyCloudflareHeaders() {
  const headersPath = path.join(distDir, '_headers');
  if (!fs.existsSync(headersPath)) {
    throw new Error('dist/_headers is missing (expected copy of public/_headers).');
  }
  const content = fs.readFileSync(headersPath, 'utf8');
  for (const required of [
    'Strict-Transport-Security:',
    'X-Content-Type-Options: nosniff',
    'X-Frame-Options: DENY',
    'Referrer-Policy: strict-origin-when-cross-origin',
    'Permissions-Policy: camera=(), microphone=(), geolocation=()',
    'Content-Security-Policy:',
    'Cache-Control: public, max-age=31536000, immutable',
    'Cache-Control: public, max-age=0, must-revalidate',
  ]) {
    if (!content.includes(required)) {
      throw new Error(`dist/_headers is missing required directive "${required}".`);
    }
  }
}

function verifyBilingualAndProvenanceParity(publishedIssues) {
  for (const issue of publishedIssues) {
    const prefix = `Issue ${issue.number} (${issue.slug})`;

    for (const lang of ['en', 'fr']) {
      const meta = issue[lang];
      if (!meta || typeof meta !== 'object') {
        throw new Error(`${prefix} is missing "${lang}" metadata.`);
      }
      assertNonEmptyString(meta.title, `${prefix}.${lang}.title`);
      assertNonEmptyString(meta.subtitle, `${prefix}.${lang}.subtitle`);
      assertNonEmptyString(meta.summary, `${prefix}.${lang}.summary`);

      if (!Array.isArray(meta.primarySources) || meta.primarySources.length === 0) {
        throw new Error(`${prefix}.${lang}.primarySources must contain at least one source.`);
      }
      meta.primarySources.forEach((src, index) => {
        assertNonEmptyString(src.citation, `${prefix}.${lang}.primarySources[${index}].citation`);
        assertOptionalNonEmptyString(
          src.citationText,
          `${prefix}.${lang}.primarySources[${index}].citationText`
        );
        assertOptionalNonEmptyString(src.doi, `${prefix}.${lang}.primarySources[${index}].doi`);
        assertOptionalNonEmptyString(src.pmid, `${prefix}.${lang}.primarySources[${index}].pmid`);
        assertNonEmptyString(src.journal, `${prefix}.${lang}.primarySources[${index}].journal`);
        assertNonEmptyString(src.url, `${prefix}.${lang}.primarySources[${index}].url`);
        if (!Number.isInteger(src.year)) {
          throw new Error(`${prefix}.${lang}.primarySources[${index}].year must be an integer.`);
        }
      });
    }

    if (!Array.isArray(issue.provenanceNotes) || issue.provenanceNotes.length === 0) {
      throw new Error(`${prefix}.provenanceNotes must contain at least one entry.`);
    }
    issue.provenanceNotes.forEach((note, index) => {
      assertOptionalNonEmptyString(note.id, `${prefix}.provenanceNotes[${index}].id`);
      assertOptionalNonEmptyString(note.section, `${prefix}.provenanceNotes[${index}].section`);
      assertOptionalNonEmptyString(note.notesEn, `${prefix}.provenanceNotes[${index}].notesEn`);
      assertOptionalNonEmptyString(note.notesFr, `${prefix}.provenanceNotes[${index}].notesFr`);
      assertNonEmptyString(note.claim, `${prefix}.provenanceNotes[${index}].claim`);
      assertNonEmptyString(note.sourceRef, `${prefix}.provenanceNotes[${index}].sourceRef`);
      if (!VALID_PROVENANCE_TYPES.has(note.type)) {
        throw new Error(
          `${prefix}.provenanceNotes[${index}].type "${note.type}" is invalid.`
        );
      }
    });
  }
}

function resolveInternalTarget(cleanPath) {
  if (cleanPath === '/') {
    return [path.join(distDir, 'index.html')];
  }
  const rel = cleanPath.replace(/^\//, '');
  if (cleanPath.endsWith('/')) {
    return [path.join(distDir, rel, 'index.html')];
  }
  return [
    path.join(distDir, rel),
    path.join(distDir, rel, 'index.html'),
    path.join(publicDir, rel),
  ];
}

function parseTagAttributes(tag) {
  const attrs = {};
  const attrPattern = /([a-zA-Z0-9:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let match;
  while ((match = attrPattern.exec(tag)) !== null) {
    attrs[match[1].toLowerCase()] = match[2] ?? match[3] ?? '';
  }
  return attrs;
}

function expectedCanonicalForDistHtml(htmlFile) {
  const rel = path.relative(distDir, htmlFile).replaceAll(path.sep, '/');
  if (rel === 'index.html') return `${SITE_ORIGIN}/`;
  if (rel.endsWith('/index.html')) {
    return `${SITE_ORIGIN}/${rel.slice(0, -'index.html'.length)}`;
  }
  if (rel.endsWith('.html')) {
    return `${SITE_ORIGIN}/${rel.slice(0, -'.html'.length)}/`;
  }
  return `${SITE_ORIGIN}/${rel}`;
}

function verifyAllHtmlMetadataAndLandmarks(htmlFiles) {
  for (const htmlFile of htmlFiles) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    const relSource = path.relative(rootDir, htmlFile);

    const titleMatch = html.match(/<title\b[^>]*>([^<]+)<\/title>/i);
    if (!titleMatch || !titleMatch[1].trim()) {
      throw new Error(`${relSource} is missing a non-empty <title>.`);
    }

    let description = '';
    const metaTagPattern = /<meta\b[^>]*>/gi;
    let mMatch;
    while ((mMatch = metaTagPattern.exec(html)) !== null) {
      const attrs = parseTagAttributes(mMatch[0]);
      if (attrs.name?.toLowerCase() === 'description') {
        description = attrs.content ?? '';
        break;
      }
    }
    if (!description.trim()) {
      throw new Error(`${relSource} is missing a non-empty <meta name="description">.`);
    }

    const expectedCanonical = expectedCanonicalForDistHtml(htmlFile);
    const normalizedRelForCanonical = relSource.replaceAll(path.sep, '/');
    let canonicalHref = '';
    const linkTagPattern = /<link\b[^>]*>/gi;
    let lMatch;
    while ((lMatch = linkTagPattern.exec(html)) !== null) {
      const attrs = parseTagAttributes(lMatch[0]);
      if (attrs.rel?.toLowerCase() === 'canonical') {
        canonicalHref = attrs.href ?? '';
        break;
      }
    }
    if (normalizedRelForCanonical === 'dist/404.html') {
      if (canonicalHref) {
        throw new Error(`${relSource} must not emit a self-canonical link (found "${canonicalHref}").`);
      }
    } else if (canonicalHref !== expectedCanonical) {
      throw new Error(
        `${relSource} canonical mismatch: expected "${expectedCanonical}", found "${canonicalHref}".`
      );
    }

    for (const landmark of ['<header', '<main', '<footer']) {
      if (!html.includes(landmark)) {
        throw new Error(`${relSource} is missing semantic landmark ${landmark}>.`);
      }
    }

    const normalizedRel = relSource.replaceAll(path.sep, '/');
    const expectedLang = normalizedRel.startsWith('dist/fr/') ? 'fr' : 'en';
    const htmlLangMatch = html.match(/<html\b[^>]*\blang=["']([^"']+)["']/i);
    if (!htmlLangMatch || htmlLangMatch[1].toLowerCase() !== expectedLang) {
      throw new Error(
        `${relSource} <html lang> mismatch: expected "${expectedLang}", found "${htmlLangMatch?.[1]}".`
      );
    }

    if (!/<link\b[^>]*rel=["']alternate["'][^>]*type=["']application\/rss\+xml["']/i.test(html)) {
      throw new Error(`${relSource} is missing RSS autodiscovery <link rel="alternate" type="application/rss+xml">.`);
    }
  }

  return htmlFiles.length;
}

function verifyCanonicalAndAssets() {
  const routeExpectations = [
    { file: 'dist/index.html', canonical: `${SITE_ORIGIN}/` },
    { file: 'dist/fr/index.html', canonical: `${SITE_ORIGIN}/fr/` },
    { file: 'dist/errata/index.html', canonical: `${SITE_ORIGIN}/errata/` },
    { file: 'dist/fr/errata/index.html', canonical: `${SITE_ORIGIN}/fr/errata/` },
    { file: 'dist/editorial/index.html', canonical: `${SITE_ORIGIN}/editorial/` },
    { file: 'dist/fr/editorial/index.html', canonical: `${SITE_ORIGIN}/fr/editorial/` },
    { file: 'dist/methodology/index.html', canonical: `${SITE_ORIGIN}/methodology/` },
    { file: 'dist/fr/methodologie/index.html', canonical: `${SITE_ORIGIN}/fr/methodologie/` },
    { file: 'dist/mohamed-hamadi/index.html', canonical: `${SITE_ORIGIN}/mohamed-hamadi/` },
    { file: 'dist/fr/mohamed-hamadi/index.html', canonical: `${SITE_ORIGIN}/fr/mohamed-hamadi/` },
    { file: 'dist/wide-awake/index.html', canonical: `${SITE_ORIGIN}/wide-awake/` },
    { file: 'dist/fr/wide-awake/index.html', canonical: `${SITE_ORIGIN}/fr/wide-awake/` },
    { file: 'dist/bullet-with-no-exit/index.html', canonical: `${SITE_ORIGIN}/bullet-with-no-exit/` },
    { file: 'dist/fr/la-balle-sans-sortie/index.html', canonical: `${SITE_ORIGIN}/fr/la-balle-sans-sortie/` },
    { file: 'dist/false-signals/index.html', canonical: `${SITE_ORIGIN}/false-signals/` },
    { file: 'dist/fr/faux-signaux/index.html', canonical: `${SITE_ORIGIN}/fr/faux-signaux/` },
    {
      file: 'dist/false-signals/the-85-percent-ceiling/index.html',
      canonical: `${SITE_ORIGIN}/false-signals/the-85-percent-ceiling/`,
    },
    {
      file: 'dist/fr/faux-signaux/le-plafond-85/index.html',
      canonical: `${SITE_ORIGIN}/fr/faux-signaux/le-plafond-85/`,
    },
  ];

  const assetRefPattern = /\/(?:images\/[A-Za-z0-9._-]+|fonts\/[A-Za-z0-9._-]+|IC_Obsidian\.png)/g;
  const checkedAssets = new Set();

  for (const { file, canonical } of routeExpectations) {
    const absFile = path.join(rootDir, file);
    if (!fs.existsSync(absFile)) {
      throw new Error(`Expected built route file missing: ${file}`);
    }
    const html = fs.readFileSync(absFile, 'utf8');
    const canonicalMatch = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["']/i);
    if (!canonicalMatch || canonicalMatch[1] !== canonical) {
      throw new Error(
        `${file} canonical mismatch: expected "${canonical}", found "${canonicalMatch?.[1]}".`
      );
    }

    const sourcesToScan = [html];
    const cssPattern = /href=["'](\/_astro\/[^"']+\.css)["']/g;
    let cssMatch;
    while ((cssMatch = cssPattern.exec(html)) !== null) {
      const cssAbs = path.join(distDir, cssMatch[1].replace(/^\//, ''));
      if (!fs.existsSync(cssAbs)) {
        throw new Error(`${file} references missing stylesheet ${cssMatch[1]}.`);
      }
      sourcesToScan.push(fs.readFileSync(cssAbs, 'utf8'));
    }

    for (const content of sourcesToScan) {
      const matches = content.match(assetRefPattern) || [];
      for (const assetPath of matches) {
        const cleanRel = assetPath.replace(/^\//, '');
        checkedAssets.add(cleanRel);
        const inDist = fs.existsSync(path.join(distDir, cleanRel));
        const inPublic = fs.existsSync(path.join(publicDir, cleanRel));
        if (!inDist || !inPublic) {
          throw new Error(
            `${file} references missing local asset "${assetPath}" (inDist=${inDist}, inPublic=${inPublic}).`
          );
        }
      }
    }
  }

  // Verify scholarly citation_* meta tags on EN and FR Issue 001 & Issue 002
  for (const issueFile of [
    'dist/wide-awake/index.html',
    'dist/fr/wide-awake/index.html',
    'dist/bullet-with-no-exit/index.html',
    'dist/fr/la-balle-sans-sortie/index.html',
  ]) {
    const wideAwakeHtml = fs.readFileSync(path.join(rootDir, issueFile), 'utf8');
    for (const citationMeta of [
      'citation_title',
      'citation_author',
      'citation_publication_date',
      'citation_language',
      'citation_public_url',
      'citation_journal_title',
    ]) {
      if (!wideAwakeHtml.includes(`name="${citationMeta}"`)) {
        throw new Error(`${issueFile} is missing <meta name="${citationMeta}">.`);
      }
    }
  }

  return { assetCount: checkedAssets.size, routeCount: routeExpectations.length };
}

function verifyInternalLinks(htmlFiles) {
  const attrPattern = /\b(?:href|src)=["'](\/[^"']*)["']/gi;
  const checkedTargets = new Set();
  const broken = [];

  for (const htmlFile of htmlFiles) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    const relSource = path.relative(rootDir, htmlFile);
    let match;
    attrPattern.lastIndex = 0;

    while ((match = attrPattern.exec(html)) !== null) {
      const rawUrl = match[1];
      if (rawUrl.startsWith('//') || rawUrl.startsWith('/_vercel/')) {
        continue;
      }

      const cleanPath = rawUrl.split('#')[0].split('?')[0];
      if (!cleanPath.startsWith('/')) continue;

      checkedTargets.add(cleanPath);
      const candidates = resolveInternalTarget(cleanPath);
      const exists = candidates.some((candidate) => fs.existsSync(candidate));
      if (!exists) {
        broken.push(
          `${relSource} -> ${rawUrl} (expected ${path.relative(rootDir, candidates[0])})`
        );
      }
    }
  }

  if (broken.length > 0) {
    throw new Error(
      `Broken internal link(s) or missing local asset(s) detected:\n  - ${broken.join('\n  - ')}`
    );
  }

  return checkedTargets.size;
}

function extractHreflangMap(html) {
  const map = new Map();
  const linkTagPattern = /<link\b[^>]*>/gi;
  let match;
  while ((match = linkTagPattern.exec(html)) !== null) {
    const attrs = parseTagAttributes(match[0]);
    if (attrs.rel === 'alternate' && 'hreflang' in attrs) {
      map.set(attrs.hreflang.trim(), attrs.href?.trim() ?? '');
    }
  }
  return map;
}

function verifyHreflangLinks(htmlFiles) {
  const linkTagPattern = /<link\b[^>]*>/gi;
  const brokenHreflangs = [];
  let checkedCount = 0;

  for (const htmlFile of htmlFiles) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    const relSource = path.relative(rootDir, htmlFile);
    let match;
    linkTagPattern.lastIndex = 0;

    while ((match = linkTagPattern.exec(html)) !== null) {
      const attrs = parseTagAttributes(match[0]);
      if (attrs.rel !== 'alternate' || !('hreflang' in attrs)) {
        continue;
      }

      checkedCount += 1;
      const hreflang = attrs.hreflang?.trim();
      const rawHref = attrs.href?.trim();

      if (!hreflang || !rawHref) {
        brokenHreflangs.push(`${relSource} has incomplete hreflang link: ${match[0]}`);
        continue;
      }

      let routePath;
      if (rawHref.startsWith(SITE_ORIGIN)) {
        routePath = rawHref.slice(SITE_ORIGIN.length) || '/';
      } else if (rawHref.startsWith('/')) {
        routePath = rawHref;
      } else {
        brokenHreflangs.push(
          `${relSource} [hreflang="${hreflang}"] uses unexpected origin: ${rawHref}`
        );
        continue;
      }

      const cleanPath = routePath.split('#')[0].split('?')[0];
      const candidates = resolveInternalTarget(cleanPath);
      const exists = candidates.some((candidate) => fs.existsSync(candidate));
      if (!exists) {
        brokenHreflangs.push(
          `${relSource} [hreflang="${hreflang}"] -> ${rawHref} (expected ${path.relative(rootDir, candidates[0])})`
        );
      }
    }
  }

  if (checkedCount === 0) {
    throw new Error('No <link rel="alternate" hreflang="..."> tags found in dist/**/*.html.');
  }
  if (brokenHreflangs.length > 0) {
    throw new Error(
      `Invalid hreflang link(s) detected:\n  - ${brokenHreflangs.join('\n  - ')}`
    );
  }

  // Enforce reciprocal hreflang symmetry for / <-> /fr/ and /wide-awake/ <-> /fr/wide-awake/
  const reciprocalPairs = [
    {
      files: ['dist/index.html', 'dist/fr/index.html'],
      expected: [
        ['en', `${SITE_ORIGIN}/`],
        ['fr', `${SITE_ORIGIN}/fr/`],
        ['x-default', `${SITE_ORIGIN}/`],
      ],
    },
    {
      files: ['dist/wide-awake/index.html', 'dist/fr/wide-awake/index.html'],
      expected: [
        ['en', `${SITE_ORIGIN}/wide-awake/`],
        ['fr', `${SITE_ORIGIN}/fr/wide-awake/`],
        ['x-default', `${SITE_ORIGIN}/wide-awake/`],
      ],
    },
    {
      files: ['dist/bullet-with-no-exit/index.html', 'dist/fr/la-balle-sans-sortie/index.html'],
      expected: [
        ['en', `${SITE_ORIGIN}/bullet-with-no-exit/`],
        ['fr', `${SITE_ORIGIN}/fr/la-balle-sans-sortie/`],
        ['x-default', `${SITE_ORIGIN}/bullet-with-no-exit/`],
      ],
    },
    {
      files: ['dist/editorial/index.html', 'dist/fr/editorial/index.html'],
      expected: [
        ['en', `${SITE_ORIGIN}/editorial/`],
        ['fr', `${SITE_ORIGIN}/fr/editorial/`],
        ['x-default', `${SITE_ORIGIN}/editorial/`],
      ],
    },
    {
      files: ['dist/methodology/index.html', 'dist/fr/methodologie/index.html'],
      expected: [
        ['en', `${SITE_ORIGIN}/methodology/`],
        ['fr', `${SITE_ORIGIN}/fr/methodologie/`],
        ['x-default', `${SITE_ORIGIN}/methodology/`],
      ],
    },
    {
      files: ['dist/errata/index.html', 'dist/fr/errata/index.html'],
      expected: [
        ['en', `${SITE_ORIGIN}/errata/`],
        ['fr', `${SITE_ORIGIN}/fr/errata/`],
        ['x-default', `${SITE_ORIGIN}/errata/`],
      ],
    },
    {
      files: ['dist/mohamed-hamadi/index.html', 'dist/fr/mohamed-hamadi/index.html'],
      expected: [
        ['en', `${SITE_ORIGIN}/mohamed-hamadi/`],
        ['fr', `${SITE_ORIGIN}/fr/mohamed-hamadi/`],
        ['x-default', `${SITE_ORIGIN}/mohamed-hamadi/`],
      ],
    },
    {
      files: ['dist/false-signals/index.html', 'dist/fr/faux-signaux/index.html'],
      expected: [
        ['en', `${SITE_ORIGIN}/false-signals/`],
        ['fr', `${SITE_ORIGIN}/fr/faux-signaux/`],
        ['x-default', `${SITE_ORIGIN}/false-signals/`],
      ],
    },
    {
      files: [
        'dist/false-signals/the-85-percent-ceiling/index.html',
        'dist/fr/faux-signaux/le-plafond-85/index.html',
      ],
      expected: [
        ['en', `${SITE_ORIGIN}/false-signals/the-85-percent-ceiling/`],
        ['fr', `${SITE_ORIGIN}/fr/faux-signaux/le-plafond-85/`],
        ['x-default', `${SITE_ORIGIN}/false-signals/the-85-percent-ceiling/`],
      ],
    },
  ];

  for (const pair of reciprocalPairs) {
    for (const relFile of pair.files) {
      const html = fs.readFileSync(path.join(rootDir, relFile), 'utf8');
      const map = extractHreflangMap(html);
      for (const [lang, expectedHref] of pair.expected) {
        if (map.get(lang) !== expectedHref) {
          throw new Error(
            `Reciprocal hreflang check failed on ${relFile} for "${lang}": expected "${expectedHref}", found "${map.get(lang)}".`
          );
        }
      }
    }
  }

  return checkedCount;
}

function verifyHostConsistency(htmlFiles, sitemapXml) {
  const linkTagPattern = /<link\b[^>]*>/gi;
  const metaTagPattern = /<meta\b[^>]*>/gi;
  const sitemapLocPattern = /<loc>([^<]+)<\/loc>/gi;
  let checkedUrls = 0;

  for (const htmlFile of htmlFiles) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    const relSource = path.relative(rootDir, htmlFile);

    let match;
    linkTagPattern.lastIndex = 0;
    while ((match = linkTagPattern.exec(html)) !== null) {
      const attrs = parseTagAttributes(match[0]);
      if (attrs.rel === 'canonical') {
        checkedUrls += 1;
        if (!attrs.href || !attrs.href.startsWith(SITE_PREFIX)) {
          throw new Error(
            `${relSource} canonical href must start with "${SITE_PREFIX}", found "${attrs.href}".`
          );
        }
      }
    }

    metaTagPattern.lastIndex = 0;
    while ((match = metaTagPattern.exec(html)) !== null) {
      const attrs = parseTagAttributes(match[0]);
      if (attrs.property === 'og:url') {
        checkedUrls += 1;
        if (!attrs.content || !attrs.content.startsWith(SITE_PREFIX)) {
          throw new Error(
            `${relSource} og:url must start with "${SITE_PREFIX}", found "${attrs.content}".`
          );
        }
      }
    }
  }

  let locMatch;
  sitemapLocPattern.lastIndex = 0;
  while ((locMatch = sitemapLocPattern.exec(sitemapXml)) !== null) {
    checkedUrls += 1;
    const loc = locMatch[1].trim();
    if (!loc.startsWith(SITE_PREFIX)) {
      throw new Error(
        `dist/sitemap-0.xml <loc> must start with "${SITE_PREFIX}", found "${loc}".`
      );
    }
  }

  return checkedUrls;
}

function verifyNoStrayConsoleLogs(htmlFiles) {
  const scriptPattern = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  const hits = [];

  for (const htmlFile of htmlFiles) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    const relSource = path.relative(rootDir, htmlFile);
    let match;
    scriptPattern.lastIndex = 0;

    while ((match = scriptPattern.exec(html)) !== null) {
      const attrs = parseTagAttributes(`<script ${match[1]}>`);
      if ('src' in attrs || attrs.type === 'application/ld+json') {
        continue;
      }
      const sanitized = match[2].replace(
        /console\.log\s*\(\s*`\[Vercel Web Analytics\][^`]*`\s*\)/g,
        ''
      );
      if (/\bconsole\.log\s*\(/.test(sanitized)) {
        hits.push(relSource);
      }
    }
  }

  if (hits.length > 0) {
    throw new Error(
      `Stray console.log() detected inside inline <script> in:\n  - ${hits.join('\n  - ')}`
    );
  }
}

function verifyFragmentAnchors(htmlFiles) {
  const hrefHashPattern = /\bhref=["']([^"']*#[^"']+)["']/gi;
  const deadAnchors = [];
  let checkedAnchors = 0;

  for (const htmlFile of htmlFiles) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    const relSource = path.relative(rootDir, htmlFile);
    let match;
    hrefHashPattern.lastIndex = 0;

    while ((match = hrefHashPattern.exec(html)) !== null) {
      const raw = match[1].trim();
      if (/^https?:/i.test(raw) || raw.startsWith('//')) continue;

      const [routePart, hashPart] = raw.split('#');
      if (!hashPart) continue;

      checkedAnchors += 1;
      let targetFile = htmlFile;
      if (routePart) {
        const cleanRoute = routePart.split('?')[0];
        const candidates = resolveInternalTarget(cleanRoute);
        targetFile = candidates.find((candidate) => fs.existsSync(candidate)) ?? '';
        if (!targetFile) {
          deadAnchors.push(`${relSource} -> ${raw} (target route missing)`);
          continue;
        }
      }

      const targetHtml = fs.readFileSync(targetFile, 'utf8');
      const escapedHash = hashPart.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const idPattern = new RegExp(`\\bid=["']${escapedHash}["']`);
      if (!idPattern.test(targetHtml)) {
        deadAnchors.push(
          `${relSource} -> ${raw} (#${hashPart} missing in ${path.relative(rootDir, targetFile)})`
        );
      }
    }
  }

  if (deadAnchors.length > 0) {
    throw new Error(`Dead fragment anchor(s) found:\n  - ${deadAnchors.join('\n  - ')}`);
  }

  return checkedAnchors;
}

function findPlainFrenchPunctuation(text) {
  const cleaned = text
    .replace(/https?:\/\/[^\s'"<>\\]+/g, ' ')
    .replace(/mailto:[^\s'"<>\\]+/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\\u00a0/gi, '\u00A0')
    .replace(/\\u202f/gi, '\u202F')
    .replace(/&nbsp;/gi, '\u00A0');
  return cleaned.match(/[A-Za-z0-9À-ÿ’»)] +[;:?!]/g) || [];
}

function verifyFrenchNbsp(publishedIssues) {
  let checkedBlocks = 0;
  const violations = [];

  for (const issue of publishedIssues) {
    checkedBlocks += 1;
    for (const val of [issue.fr.title, issue.fr.subtitle, issue.fr.summary]) {
      for (const hit of findPlainFrenchPunctuation(val)) {
        violations.push(`src/data/issues.ts (${issue.slug}.fr): "${hit}"`);
      }
    }
    for (const src of issue.fr.primarySources) {
      for (const hit of findPlainFrenchPunctuation(src.citationText || '')) {
        violations.push(`src/data/issues.ts (${issue.slug}.fr citationText): "${hit}"`);
      }
      for (const hit of findPlainFrenchPunctuation(src.citation)) {
        violations.push(`src/data/issues.ts (${issue.slug}.fr citation): "${hit}"`);
      }
    }
    for (const note of issue.provenanceNotes) {
      if (note.notesFr) {
        for (const hit of findPlainFrenchPunctuation(note.notesFr)) {
          violations.push(`src/data/issues.ts (${note.id} notesFr): "${hit}"`);
        }
      }
    }
  }

  for (const frRel of [
    'dist/fr/index.html',
    'dist/fr/wide-awake/index.html',
    'dist/fr/la-balle-sans-sortie/index.html',
    'dist/fr/editorial/index.html',
    'dist/fr/methodologie/index.html',
    'dist/fr/errata/index.html',
    'dist/fr/faux-signaux/index.html',
    'dist/fr/faux-signaux/le-plafond-85/index.html',
  ]) {
    const frHtml = fs.readFileSync(path.join(rootDir, frRel), 'utf8')
      .replace(/<head[\s\S]*?<\/head>/i, ' ')
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ');
    checkedBlocks += 1;
    for (const hit of findPlainFrenchPunctuation(frHtml)) {
      violations.push(`${frRel}: "${hit}"`);
    }
  }

  for (const [label, relPath] of [
    ['dist/wide-awake/index.html (COPY.fr)', 'wide-awake/index.html'],
    ['dist/bullet-with-no-exit/index.html (DATA.fr)', 'bullet-with-no-exit/index.html'],
  ]) {
    const issueHtml = fs.readFileSync(path.join(distDir, relPath), 'utf8');
    const frCopyMatch = issueHtml.match(/\n\s*fr:\s*\{([\s\S]*?)\n\s*\}\s*\n\};/);
    if (!frCopyMatch) {
      throw new Error(`Could not locate fr: block inside dist/${relPath}.`);
    }
    checkedBlocks += 1;
    const frLiterals = [...frCopyMatch[1].matchAll(/'((?:\\.|[^'])*)'/g)].map((m) => m[1]);
    for (const lit of frLiterals) {
      for (const hit of findPlainFrenchPunctuation(lit)) {
        violations.push(`${label}: "${hit}"`);
      }
    }
  }

  if (violations.length > 0) {
    throw new Error(
      `French NBSP missing before [:;?!] in:\n  - ${violations.join('\n  - ')}`
    );
  }

  return checkedBlocks;
}

function verifyIssue002NoEarlySpoilers() {
  const spoilerTerms = [
    'right atrium',
    'oreillette droite',
    'inside his heart',
    'dans son cœur',
    'traversed the heart',
    'monday',
    'lundi',
    'pulmonary embolism',
    'embolie pulmonaire',
    'piggyback',
    'pelvis',
    'bassin',
    'lung',
    'poumon',
    'iliac',
    'iliaque',
  ];

  const checkRegion = (label, text) => {
    const lower = text.toLowerCase();
    for (const term of spoilerTerms) {
      if (lower.includes(term)) {
        throw new Error(`Issue 002 early spoiler "${term}" leaked in ${label}.`);
      }
    }
  };

  for (const rel of [
    'dist/bullet-with-no-exit/index.html',
    'dist/fr/la-balle-sans-sortie/index.html',
  ]) {
    const html = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    const headMatch = html.match(/<head>([\s\S]*?)<\/head>/i);
    if (headMatch) checkRegion(`${rel} <head>`, headMatch[1]);
    const mainMatch = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
    if (mainMatch) checkRegion(`${rel} cover <main>`, mainMatch[1]);
  }

  for (const homeRel of ['dist/index.html', 'dist/fr/index.html']) {
    const html = fs.readFileSync(path.join(rootDir, homeRel), 'utf8');
    const cardMatch = html.match(
      /<a\s+class=["']issue-card["'][^>]*href=["']\/(?:fr\/la-balle-sans-sortie|bullet-with-no-exit)\/["'][\s\S]*?<\/a>/i
    );
    if (!cardMatch) {
      throw new Error(`${homeRel} is missing the Issue 002 homepage card.`);
    }
    checkRegion(`${homeRel} Issue 002 card`, cardMatch[0]);
  }
}

function verifyIssue001EcgSchematic() {
  const bands = [
    { id: 'ecg-path-a', yMin: 30, yMax: 82 },
    { id: 'ecg-path-v1', yMin: 140, yMax: 194 },
    { id: 'ecg-path-v5', yMin: 208, yMax: 266 },
  ];

  for (const rel of ['dist/wide-awake/index.html', 'dist/fr/wide-awake/index.html']) {
    const html = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    for (const band of bands) {
      const tagMatch = html.match(
        new RegExp(`<path\\b[^>]*id=["']${band.id}["'][^>]*>`, 'i')
      );
      if (!tagMatch) {
        throw new Error(`${rel} is missing dynamical ECG <path id="${band.id}">.`);
      }
      const attrs = parseTagAttributes(tagMatch[0]);
      const d = attrs.d ?? '';
      if (!d || /NaN|Infinity/i.test(d)) {
        throw new Error(`${rel} #${band.id} has empty or non-finite SVG path data.`);
      }
      const coordPairs = [...d.matchAll(/[ML]\s*(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g)];
      if (coordPairs.length < 100) {
        throw new Error(`${rel} #${band.id} has too few SVG points (${coordPairs.length}).`);
      }
      for (const pair of coordPairs) {
        const x = Number(pair[1]);
        const y = Number(pair[2]);
        if (!Number.isFinite(x) || !Number.isFinite(y)) {
          throw new Error(`${rel} #${band.id} contains non-finite coordinate.`);
        }
        if (x < 224 || x > 660) {
          throw new Error(`${rel} #${band.id} x=${x} out of bounds [224, 660].`);
        }
        if (y < band.yMin || y > band.yMax) {
          throw new Error(
            `${rel} #${band.id} y=${y} out of bounds [${band.yMin}, ${band.yMax}].`
          );
        }
      }
    }
  }
}

function verifySocialMetadata() {
  const socialPages = [
    'dist/index.html',
    'dist/fr/index.html',
    'dist/errata/index.html',
    'dist/fr/errata/index.html',
    'dist/editorial/index.html',
    'dist/fr/editorial/index.html',
    'dist/methodology/index.html',
    'dist/fr/methodologie/index.html',
    'dist/mohamed-hamadi/index.html',
    'dist/fr/mohamed-hamadi/index.html',
    'dist/wide-awake/index.html',
    'dist/fr/wide-awake/index.html',
    'dist/bullet-with-no-exit/index.html',
    'dist/fr/la-balle-sans-sortie/index.html',
    'dist/false-signals/index.html',
    'dist/fr/faux-signaux/index.html',
    'dist/false-signals/the-85-percent-ceiling/index.html',
    'dist/fr/faux-signaux/le-plafond-85/index.html',
  ];
  const requiredProps = ['og:title', 'og:description', 'og:image', 'og:url', 'og:locale'];
  const requiredNames = ['twitter:card', 'twitter:title', 'twitter:description', 'twitter:image'];
  const metaTagPattern = /<meta\b[^>]*>/gi;

  for (const relFile of socialPages) {
    const html = fs.readFileSync(path.join(rootDir, relFile), 'utf8');
    const byProp = new Map();
    const byName = new Map();
    let match;
    metaTagPattern.lastIndex = 0;

    while ((match = metaTagPattern.exec(html)) !== null) {
      const attrs = parseTagAttributes(match[0]);
      if (attrs.property) byProp.set(attrs.property.toLowerCase(), attrs.content?.trim() ?? '');
      if (attrs.name) byName.set(attrs.name.toLowerCase(), attrs.content?.trim() ?? '');
    }

    for (const prop of requiredProps) {
      if (!byProp.get(prop)) {
        throw new Error(`${relFile} is missing non-empty <meta property="${prop}">.`);
      }
    }
    for (const name of requiredNames) {
      if (!byName.get(name)) {
        throw new Error(`${relFile} is missing non-empty <meta name="${name}">.`);
      }
    }

    for (const imgUrl of [byProp.get('og:image'), byName.get('twitter:image')]) {
      if (!imgUrl.startsWith(SITE_PREFIX)) {
        throw new Error(`${relFile} social image URL must start with ${SITE_PREFIX}: ${imgUrl}`);
      }
      const imgRel = imgUrl.slice(SITE_PREFIX.length);
      if (!fs.existsSync(path.join(distDir, imgRel))) {
        throw new Error(`${relFile} references missing social image in dist/: ${imgRel}`);
      }
    }
  }

  return socialPages.length;
}

async function verifyFalseSignals(sitemapXml, rssXml) {
  const { paths: fsPaths, editions, refs } = await import('../src/lib/falseSignalsEdition.ts');
  const { cases, model } = await import('../src/lib/pulseOxModel.ts');
  const { fmt } = await import('../src/lib/falseSignalsFormat.ts');

  for (const lang of ['en', 'fr']) {
    const other = lang === 'en' ? 'fr' : 'en';
    const expectedProfile = lang === 'fr' ? '/fr/mohamed-hamadi/' : '/mohamed-hamadi/';

    for (const kind of ['index', 'entry']) {
      const route = fsPaths[lang][kind];
      const canonical = `${SITE_ORIGIN}${route}`;
      const sitemapHits = sitemapXml.match(
        new RegExp(`<loc>${canonical.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>`, 'g')
      );
      if (!sitemapHits || sitemapHits.length !== 1) {
        throw new Error(
          `False Signals route ${canonical} must appear once in dist/sitemap-0.xml (found ${sitemapHits?.length ?? 0}).`
        );
      }
      if (lang === 'en' && kind === 'entry') {
        if (!rssXml.includes(`<link>${canonical}</link>`)) {
          throw new Error(`False Signals EN entry ${canonical} must appear in dist/rss.xml.`);
        }
        if (/methemoglobin|méthémoglobin/i.test(rssXml)) {
          throw new Error('dist/rss.xml must not spoil methemoglobinemia in False Signals description.');
        }
      } else if (rssXml.includes(`<link>${canonical}</link>`)) {
        throw new Error(`False Signals route ${canonical} must not appear in EN entry-level dist/rss.xml.`);
      }

      const relHtml = `dist${route}index.html`;
      const html = fs.readFileSync(path.join(rootDir, relHtml), 'utf8');

      const h1s = html.match(/<h1\b[^>]*>/gi) || [];
      if (h1s.length !== 1) {
        throw new Error(`${relHtml} must have exactly 1 <h1> (found ${h1s.length}).`);
      }

      const headers = html.match(/<header\b[^>]*>[\s\S]*?<\/header>/gi) || [];
      if (headers.length !== 1) {
        throw new Error(`${relHtml} must have exactly 1 <header> (found ${headers.length}).`);
      }
      if (headers[0].includes('Mohamed Hamadi')) {
        throw new Error(`${relHtml} must not place author credit in <header>.`);
      }

      const footerMatch = html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/i);
      if (!footerMatch) {
        throw new Error(`${relHtml} is missing <footer>.`);
      }
      const authorLinks = [...html.matchAll(/<a\b[^>]*\brel=["']author["'][^>]*>([\s\S]*?)<\/a>/gi)];
      if (authorLinks.length !== 1 || !footerMatch[1].includes(authorLinks[0][0])) {
        throw new Error(`${relHtml} must have exactly one rel="author" link inside <footer>.`);
      }
      const authorAttrs = parseTagAttributes(authorLinks[0][0]);
      if (authorAttrs.href !== expectedProfile || authorLinks[0][1].trim() !== 'Mohamed Hamadi') {
        throw new Error(
          `${relHtml} footer author link mismatch: href=${authorAttrs.href}, text=${authorLinks[0][1].trim()}.`
        );
      }

      const switchMatch = html.match(/<a\b[^>]*\bid=["']fs-switch["'][^>]*>/i);
      if (!switchMatch || parseTagAttributes(switchMatch[0]).href !== fsPaths[other][kind]) {
        throw new Error(`${relHtml} #fs-switch must point to ${fsPaths[other][kind]}.`);
      }

      const ids = [...html.matchAll(/\bid=["']([^"']+)["']/gi)].map((m) => m[1]);
      if (ids.length !== new Set(ids).size) {
        throw new Error(`${relHtml} contains duplicate id attributes.`);
      }

      if (kind === 'index') {
        const features = [...html.matchAll(/<a\b[^>]*\bclass=["'][^"']*\bfeature\b[^"']*["'][^>]*>/gi)];
        if (features.length !== 1 || parseTagAttributes(features[0][0]).href !== fsPaths[lang].entry) {
          throw new Error(`${relHtml} must have exactly 1 .feature link to ${fsPaths[lang].entry}.`);
        }
        if (/<script\b[^>]*\btype=["']module["']/i.test(html)) {
          throw new Error(`${relHtml} index page must not emit <script type="module">.`);
        }
      } else {
        if (!/<noscript\b/i.test(html)) {
          throw new Error(`${relHtml} is missing <noscript> fallback introduction.`);
        }
        if (!/<section\b[^>]*\bclass=["'][^"']*\bmachine\b[^"']*["'][^>]*\bhidden\b/i.test(html)) {
          throw new Error(`${relHtml} .machine section must start hidden for no-JS fallback.`);
        }
        const fallbackMatch = html.match(/<div\b[^>]*\bclass=["'][^"']*\bfallback\b[^"']*["'][^>]*>([\s\S]*?)<\/div>/i);
        if (!fallbackMatch || /\bhidden\b/i.test(fallbackMatch[0].split('>')[0])) {
          throw new Error(`${relHtml} .fallback must be visible by default.`);
        }
        const tbodyMatch = fallbackMatch[1].match(/<tbody\b[^>]*>([\s\S]*?)<\/tbody>/i);
        const rows = tbodyMatch ? [...tbodyMatch[1].matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)] : [];
        if (rows.length !== 3) {
          throw new Error(`${relHtml} .fallback tbody must have 3 rows (found ${rows.length}).`);
        }
        const { n, prettyPct } = fmt(lang);
        rows.forEach((row, i) => {
          const cells = [...row[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((m) =>
            m[1].replace(/<[^>]+>/g, '').trim()
          );
          const v = model(...cases[i]);
          const expectedCells = [
            String(cases[i][0]),
            String(cases[i][1]),
            n(v.spo2, 1),
            prettyPct(v.fO2Hb * 100).replace(/[\s\u00A0]*%$/, ''),
          ];
          if (JSON.stringify(cells) !== JSON.stringify(expectedCells)) {
            throw new Error(
              `${relHtml} .fallback row ${i} mismatch: got ${JSON.stringify(cells)}, expected ${JSON.stringify(expectedCells)}.`
            );
          }
        });

        const caseButtons = html.match(/<button\b[^>]*\bdata-case=/gi) || [];
        if (caseButtons.length !== 3) {
          throw new Error(`${relHtml} must have 3 preset buttons (found ${caseButtons.length}).`);
        }
        const ranges = html.match(/<input\b[^>]*\btype=["']range["']/gi) || [];
        if (ranges.length !== 2) {
          throw new Error(`${relHtml} must have 2 range sliders (found ${ranges.length}).`);
        }
        const sourcesMatch = html.match(/<details\b[^>]*\bid=["']sources["'][^>]*>([\s\S]*?)<\/details>/i);
        const sourceItems = sourcesMatch ? sourcesMatch[1].match(/<li\b[^>]*>/gi) || [] : [];
        if (sourceItems.length !== refs.length) {
          throw new Error(`${relHtml} #sources must list ${refs.length} references (found ${sourceItems.length}).`);
        }
        const words = [...editions[lang].paragraphs, ...editions[lang].bedside]
          .map(([p]) => p)
          .join(' ')
          .split(/\s+/).length;
        if (words < 250 || words > 400) {
          throw new Error(`${relHtml} prose word count ${words} out of [250, 400].`);
        }
      }
    }
  }

  const luminance = (hex) => {
    const a = hex
      .match(/../g)
      .map((x) => parseInt(x, 16) / 255)
      .map((v) => (v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  };
  for (const [fg, bg, minimum] of [
    ['f5f2e9', '101114', 4.5],
    ['b6b6b9', '15161a', 4.5],
    ['aeafb3', '101114', 4.5],
    ['ff9139', '15161a', 4.5],
    ['d65a5a', '2a2c31', 3],
    ['7fa6c9', '2a2c31', 3],
    ['707278', '101114', 3],
  ]) {
    const contrast = (luminance(fg) + 0.05) / (luminance(bg) + 0.05);
    if (contrast < minimum) {
      throw new Error(`False Signals contrast failure: #${fg} on #${bg} = ${contrast.toFixed(2)} < ${minimum}`);
    }
  }

  return 4;
}

function verifyMethodologyPages(htmlFiles, sitemapXml) {
  for (const htmlFile of htmlFiles) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    const relSource = path.relative(rootDir, htmlFile);
    const headerMatch = html.match(/<header\b[^>]*>[\s\S]*?<\/header>/i);
    if (headerMatch) {
      const headerWithoutLangSwitch = headerMatch[0].replace(
        /<a\b[^>]*\bhreflang=["'](?:en|fr)["'][^>]*>[\s\S]*?<\/a>/gi,
        ''
      );
      if (
        /\/(?:methodology|fr\/methodologie)\//i.test(headerWithoutLangSwitch) ||
        /\b(?:methodology|méthodologie)\b/i.test(headerWithoutLangSwitch)
      ) {
        throw new Error(`${relSource} must not place Methodology in the top <header> navigation.`);
      }
    }
  }

  for (const cfg of [
    {
      rel: 'dist/methodology/index.html',
      route: '/methodology/',
      errata: '/errata/',
      profile: '/mohamed-hamadi/',
    },
    {
      rel: 'dist/fr/methodologie/index.html',
      route: '/fr/methodologie/',
      errata: '/fr/errata/',
      profile: '/fr/mohamed-hamadi/',
    },
  ]) {
    const canonical = `${SITE_ORIGIN}${cfg.route}`;
    const sitemapHits = sitemapXml.match(
      new RegExp(`<loc>${canonical.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</loc>`, 'g')
    );
    if (!sitemapHits || sitemapHits.length !== 1) {
      throw new Error(
        `Methodology route ${canonical} must appear once in dist/sitemap-0.xml (found ${sitemapHits?.length ?? 0}).`
      );
    }

    const html = fs.readFileSync(path.join(rootDir, cfg.rel), 'utf8');
    for (const num of ['01', '02', '03', '04', '05']) {
      if (!html.includes(`>${num}<`)) {
        throw new Error(`${cfg.rel} is missing numbered standard section ${num}.`);
      }
    }
    if (!html.includes(`href="${cfg.errata}"`) || !html.includes(`href="${cfg.errata}#report-form"`)) {
      throw new Error(`${cfg.rel} must link to ${cfg.errata} and ${cfg.errata}#report-form.`);
    }
    if (!html.includes(`rel="author" href="${cfg.profile}"`)) {
      throw new Error(`${cfg.rel} is missing footer rel="author" credit to ${cfg.profile}.`);
    }
  }

  const luminance = (hex) => {
    const a = hex
      .match(/../g)
      .map((x) => parseInt(x, 16) / 255)
      .map((v) => (v < 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  };
  for (const [fg, bg, min] of [
    ['f5f2e9', '101114', 4.5],
    ['d4d1c8', '101114', 4.5],
    ['b6b6b9', '101114', 4.5],
    ['ff9139', '101114', 4.5],
  ]) {
    const ratio = (luminance(fg) + 0.05) / (luminance(bg) + 0.05);
    if (ratio < min) {
      throw new Error(`Methodology contrast failure: #${fg} on #${bg} = ${ratio.toFixed(2)} < ${min}`);
    }
  }

  return 2;
}

async function main() {
  if (!fs.existsSync(distDir)) {
    throw new Error('dist/ directory does not exist. Run `npm run build` first.');
  }

  const vercelRuleCount = verifyVercelConfig();
  verifyCloudflareHeaders();

  const { getPublishedIssues } = await loadIssuesManifest();
  const publishedIssues = getPublishedIssues();

  if (!Array.isArray(publishedIssues) || publishedIssues.length === 0) {
    throw new Error('No published issues found in src/data/issues.ts.');
  }

  verifyBilingualAndProvenanceParity(publishedIssues);

  const allFiles = walkFiles(distDir);
  const forbiddenTokens = ['001-placeholder', 'impossiblecase.vercel.app'];
  const forbiddenHits = [];

  for (const filePath of allFiles) {
    if (!isTextFile(filePath)) continue;
    const content = fs.readFileSync(filePath, 'utf8');
    for (const token of forbiddenTokens) {
      if (content.includes(token)) {
        forbiddenHits.push(`${path.relative(rootDir, filePath)} contains "${token}"`);
      }
    }
  }

  if (forbiddenHits.length > 0) {
    throw new Error(
      `Forbidden strings found in dist/:\n  - ${forbiddenHits.join('\n  - ')}`
    );
  }

  const sitemapPath = path.join(distDir, 'sitemap-0.xml');
  const rssPath = path.join(distDir, 'rss.xml');
  if (!fs.existsSync(sitemapPath)) {
    throw new Error('dist/sitemap-0.xml is missing.');
  }
  if (!fs.existsSync(rssPath)) {
    throw new Error('dist/rss.xml is missing.');
  }

  const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
  const rssXml = fs.readFileSync(rssPath, 'utf8');

  for (const issue of publishedIssues) {
    const expectedUrl = `${SITE_ORIGIN}${issue.url}`;
    if (!sitemapXml.includes(`<loc>${expectedUrl}</loc>`)) {
      throw new Error(
        `dist/sitemap-0.xml is missing published issue ${issue.number} URL: ${expectedUrl}`
      );
    }
    if (issue.frUrl) {
      const expectedFrUrl = `${SITE_ORIGIN}${issue.frUrl}`;
      if (!sitemapXml.includes(`<loc>${expectedFrUrl}</loc>`)) {
        throw new Error(
          `dist/sitemap-0.xml is missing published issue ${issue.number} FR URL: ${expectedFrUrl}`
        );
      }
    }
    if (!rssXml.includes(`<link>${expectedUrl}</link>`)) {
      throw new Error(
        `dist/rss.xml is missing published issue ${issue.number} link: ${expectedUrl}`
      );
    }
  }

  if (!rssXml.includes(`<link>${SITE_ORIGIN}/</link>`)) {
    throw new Error(`dist/rss.xml channel <link> must equal ${SITE_ORIGIN}/.`);
  }
  if (!rssXml.includes('xmlns:atom="http://www.w3.org/2005/Atom"')) {
    throw new Error('dist/rss.xml is missing xmlns:atom namespace.');
  }
  if (
    !rssXml.includes(
      `<atom:link href="${SITE_ORIGIN}/rss.xml" rel="self" type="application/rss+xml"`
    )
  ) {
    throw new Error('dist/rss.xml is missing atom:link rel="self" pointing to /rss.xml.');
  }

  const securityTxtPath = path.join(distDir, '.well-known', 'security.txt');
  if (!fs.existsSync(securityTxtPath)) {
    throw new Error('dist/.well-known/security.txt is missing.');
  }
  const securityTxt = fs.readFileSync(securityTxtPath, 'utf8');
  if (!securityTxt.includes('Contact:') || !securityTxt.includes('Expires: 2027-')) {
    throw new Error('dist/.well-known/security.txt must include Contact: and 2027 Expires:.');
  }

  const { assetCount, routeCount } = verifyCanonicalAndAssets();
  const htmlFiles = allFiles.filter((filePath) => filePath.endsWith('.html'));
  const htmlMetaCount = verifyAllHtmlMetadataAndLandmarks(htmlFiles);
  const internalLinkCount = verifyInternalLinks(htmlFiles);
  const hreflangCount = verifyHreflangLinks(htmlFiles);
  const hostUrlCount = verifyHostConsistency(htmlFiles, sitemapXml);
  const anchorCount = verifyFragmentAnchors(htmlFiles);
  const socialPageCount = verifySocialMetadata();
  const frNbspBlocks = verifyFrenchNbsp(publishedIssues);
  verifyIssue002NoEarlySpoilers();
  verifyIssue001EcgSchematic();
  const falseSignalsRouteCount = await verifyFalseSignals(sitemapXml, rssXml);
  const methodologyRouteCount = verifyMethodologyPages(htmlFiles, sitemapXml);
  verifyNoStrayConsoleLogs(htmlFiles);

  const jsonLdPattern = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  const breadcrumbRequired = new Set([
    'dist/wide-awake/index.html',
    'dist/fr/wide-awake/index.html',
    'dist/bullet-with-no-exit/index.html',
    'dist/fr/la-balle-sans-sortie/index.html',
    'dist/errata/index.html',
    'dist/fr/errata/index.html',
    'dist/editorial/index.html',
    'dist/fr/editorial/index.html',
    'dist/methodology/index.html',
    'dist/fr/methodologie/index.html',
    'dist/mohamed-hamadi/index.html',
    'dist/fr/mohamed-hamadi/index.html',
    'dist/false-signals/index.html',
    'dist/fr/faux-signaux/index.html',
    'dist/false-signals/the-85-percent-ceiling/index.html',
    'dist/fr/faux-signaux/le-plafond-85/index.html',
  ]);
  const profileRequired = new Set([
    'dist/mohamed-hamadi/index.html',
    'dist/fr/mohamed-hamadi/index.html',
  ]);
  const articleRequired = new Set([
    'dist/wide-awake/index.html',
    'dist/fr/wide-awake/index.html',
    'dist/bullet-with-no-exit/index.html',
    'dist/fr/la-balle-sans-sortie/index.html',
  ]);
  let jsonLdCount = 0;

  for (const htmlFile of htmlFiles) {
    const html = fs.readFileSync(htmlFile, 'utf8');
    const relSource = path.relative(rootDir, htmlFile).replaceAll(path.sep, '/');
    const nodes = [];
    let match;
    jsonLdPattern.lastIndex = 0;
    while ((match = jsonLdPattern.exec(html)) !== null) {
      jsonLdCount += 1;
      let parsed;
      try {
        parsed = JSON.parse(match[1]);
      } catch (err) {
        throw new Error(
          `Invalid JSON-LD in ${relSource}: ${err.message}`
        );
      }
      if (parsed['@context'] !== 'https://schema.org') {
        throw new Error(
          `Unexpected JSON-LD @context in ${relSource}: ${parsed['@context']}`
        );
      }
      if (Array.isArray(parsed['@graph'])) {
        nodes.push(...parsed['@graph']);
      } else {
        nodes.push(parsed);
      }
    }

    if (breadcrumbRequired.has(relSource)) {
      const hasBreadcrumb = nodes.some((n) => n && n['@type'] === 'BreadcrumbList');
      if (!hasBreadcrumb) {
        throw new Error(`${relSource} JSON-LD is missing a BreadcrumbList schema.`);
      }
    }
    if (profileRequired.has(relSource)) {
      const profileNode = nodes.find((n) => n && n['@type'] === 'ProfilePage');
      const entity = profileNode?.mainEntity;
      if (
        !profileNode ||
        entity?.['@type'] !== 'Person' ||
        entity?.name !== 'Mohamed Hamadi' ||
        !entity?.sameAs?.includes('https://www.linkedin.com/in/mhamadi0/')
      ) {
        throw new Error(`${relSource} ProfilePage JSON-LD is missing valid Person / LinkedIn sameAs.`);
      }
    }
    if (articleRequired.has(relSource)) {
      const articleNode = nodes.find(
        (n) => n && (n['@type'] === 'Article' || n['@type'] === 'MedicalScholarlyArticle')
      );
      if (
        !articleNode ||
        articleNode.author?.name !== 'Mohamed Hamadi' ||
        !articleNode.author?.sameAs?.includes('https://www.linkedin.com/in/mhamadi0/')
      ) {
        throw new Error(`${relSource} Article JSON-LD is missing Mohamed Hamadi author / LinkedIn sameAs.`);
      }
    }
  }

  if (jsonLdCount === 0) {
    throw new Error('No <script type="application/ld+json"> blocks found in dist/**/*.html.');
  }

  console.log(
    `VERIFY PASSED: vercel.json valid (${vercelRuleCount} header rule(s)), ${allFiles.length} dist files scanned (0 forbidden hits, 0 stray inline console.log), ${publishedIssues.length} published issue(s) passed bilingual/provenance & citation_* checks, ${falseSignalsRouteCount} False Signals route(s) and ${methodologyRouteCount} Methodology route(s) passed structure/contrast checks, ${frNbspBlocks} French NBSP block(s) clean, ${htmlMetaCount} HTML page(s) passed title/description/canonical/landmark checks, ${socialPageCount} social card page(s) verified, ${assetCount} local asset(s), ${routeCount} route canonicals, ${hostUrlCount} canonical/og:url/sitemap host URL(s), ${internalLinkCount} unique internal link(s), ${anchorCount} fragment anchor(s), and ${hreflangCount} hreflang tag(s) (with reciprocal / <-> /fr/) verified, ${jsonLdCount} JSON-LD block(s) parsed cleanly, security.txt & RSS atom:link valid.`
  );
}

main().catch((err) => {
  console.error(`VERIFY FAILED: ${err.message}`);
  process.exit(1);
});
