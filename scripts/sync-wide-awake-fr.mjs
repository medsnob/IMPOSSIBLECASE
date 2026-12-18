import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

const srcPath = path.join(rootDir, 'public/wide-awake/index.html');
const destPath = path.join(rootDir, 'public/fr/wide-awake/index.html');

function replaceExact(source, target, replacement, label) {
  if (!source.includes(target)) {
    throw new Error(`sync-wide-awake-fr: could not find expected block for ${label}`);
  }
  return source.replace(target, replacement);
}

function main() {
  let html = fs.readFileSync(srcPath, 'utf8');

  html = replaceExact(html, '<html lang="en">', '<html lang="fr">', 'html lang');
  html = replaceExact(
    html,
    '<title>Wide Awake — The Impossible Case</title>',
    '<title>Les yeux ouverts — The Impossible Case</title>',
    'title'
  );
  html = replaceExact(
    html,
    '<meta name="description" content="Two conscious patients, two rhythms: shivering artifact versus a heterotopic heart transplant.">',
    '<meta name="description" content="Deux patients conscients, deux rythmes\u00A0: artéfact de frissons contre greffe cardiaque hétérotopique.">',
    'meta description'
  );
  html = replaceExact(
    html,
    '<link rel="canonical" href="https://www.readimpossiblecase.com/wide-awake/">',
    '<link rel="canonical" href="https://www.readimpossiblecase.com/fr/wide-awake/">',
    'canonical'
  );

  html = replaceExact(
    html,
    `<meta property="og:title" content="Wide Awake — The Impossible Case">
<meta property="og:description" content="Two conscious patients, two rhythms: shivering artifact versus a heterotopic heart transplant.">
<meta property="og:url" content="https://www.readimpossiblecase.com/wide-awake/">
<meta property="og:image" content="https://www.readimpossiblecase.com/images/og-wide-awake.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_US">
<meta property="og:locale:alternate" content="fr_FR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Wide Awake — The Impossible Case">
<meta name="twitter:description" content="Two conscious patients, two rhythms: shivering artifact versus a heterotopic heart transplant.">
<meta name="twitter:image" content="https://www.readimpossiblecase.com/images/og-wide-awake.jpg">
<meta name="citation_title" content="Wide Awake">
<meta name="citation_publication_date" content="2026/12/17">
<meta name="citation_language" content="en">
<meta name="citation_public_url" content="https://www.readimpossiblecase.com/wide-awake/">`,
    `<meta property="og:title" content="Les yeux ouverts — The Impossible Case">
<meta property="og:description" content="Deux patients conscients, deux rythmes\u00A0: artéfact de frissons contre greffe cardiaque hétérotopique.">
<meta property="og:url" content="https://www.readimpossiblecase.com/fr/wide-awake/">
<meta property="og:image" content="https://www.readimpossiblecase.com/images/og-wide-awake-fr.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="fr_FR">
<meta property="og:locale:alternate" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Les yeux ouverts — The Impossible Case">
<meta name="twitter:description" content="Deux patients conscients, deux rythmes\u00A0: artéfact de frissons contre greffe cardiaque hétérotopique.">
<meta name="twitter:image" content="https://www.readimpossiblecase.com/images/og-wide-awake-fr.jpg">
<meta name="citation_title" content="Les yeux ouverts">
<meta name="citation_publication_date" content="2026/12/17">
<meta name="citation_language" content="fr">
<meta name="citation_public_url" content="https://www.readimpossiblecase.com/fr/wide-awake/">`,
    'social and citation metas'
  );

  const enJsonLdMatch = html.match(/<script type="application\/ld\+json">[\s\S]*?<\/script>/);
  if (!enJsonLdMatch) {
    throw new Error('sync-wide-awake-fr: JSON-LD script block not found');
  }
  const frJsonLd = `<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "MedicalScholarlyArticle",
      "@id": "https://www.readimpossiblecase.com/fr/wide-awake/#article",
      "headline": "Les yeux ouverts",
      "description": "Deux patients conscients, deux rythmes\\u00A0: artéfact de frissons contre greffe cardiaque hétérotopique.",
      "url": "https://www.readimpossiblecase.com/fr/wide-awake/",
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": "https://www.readimpossiblecase.com/fr/wide-awake/"
      },
      "isPartOf": {
        "@type": "WebSite",
        "@id": "https://www.readimpossiblecase.com/#website",
        "name": "The Impossible Case",
        "url": "https://www.readimpossiblecase.com/"
      },
      "image": "https://www.readimpossiblecase.com/images/og-wide-awake-fr.jpg",
      "inLanguage": "fr",
      "datePublished": "2026-12-17",
      "dateModified": "2026-12-17",
      "author": {
        "@type": "Organization",
        "name": "The Impossible Case Editorial Team",
        "url": "https://www.readimpossiblecase.com/editorial/"
      },
      "publisher": {
        "@type": "Organization",
        "name": "The Impossible Case",
        "url": "https://www.readimpossiblecase.com/",
        "logo": {
          "@type": "ImageObject",
          "url": "https://www.readimpossiblecase.com/IC_Obsidian.png"
        }
      },
      "about": [
        "Artéfact de frissons imitant une fibrillation ventriculaire sur ECG",
        "Électrocardiogramme à double rythme après greffe cardiaque hétérotopique"
      ],
      "citation": [
        "Abdelghani et al., Heart Views 2021, DOI: 10.4103/HEARTVIEWS.HEARTVIEWS_221_20",
        "Zernikow et al., JACC Case Reports 2026, DOI: 10.1016/j.jaccas.2026.107732"
      ]
    },
    {
      "@type": "BreadcrumbList",
      "@id": "https://www.readimpossiblecase.com/fr/wide-awake/#breadcrumb",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Accueil",
          "item": "https://www.readimpossiblecase.com/fr/"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Les yeux ouverts",
          "item": "https://www.readimpossiblecase.com/fr/wide-awake/"
        }
      ]
    }
  ]
}
</script>`;
  html = html.replace(enJsonLdMatch[0], frJsonLd);

  html = replaceExact(
    html,
    '<a class="brand" href="/">',
    '<a class="brand" href="/fr/">',
    'header brand link'
  );
  html = replaceExact(
    html,
    `<nav aria-label="Primary">
      <button type="button" id="refs" class="nav-link" data-act="refs">Sources</button>
      <a id="lang" href="/fr/wide-awake/" hreflang="fr" aria-label="Lire en français">FR</a>
    </nav>`,
    `<nav aria-label="Navigation principale">
      <button type="button" id="refs" class="nav-link" data-act="refs">Sources</button>
      <a id="lang" href="/wide-awake/" hreflang="en" aria-label="Read in English">EN</a>
    </nav>`,
    'header nav'
  );

  html = replaceExact(
    html,
    '<section class="hero" aria-label="Opening">',
    '<section class="hero" aria-label="Ouverture">',
    'hero aria-label'
  );
  html = replaceExact(
    html,
    `<div class="kicker" id="hero-kicker">Issue 001 <i></i> The Impossible Case</div>
      <h1 class="mega" id="hero-title">Wide <br>awake.</h1>
      <p class="hero-dek" id="hero-dek">The monitor showed a tracing indistinguishable from ventricular fibrillation. The patient was looking right back at them.</p>`,
    `<div class="kicker" id="hero-kicker">Numéro 001 <i></i> The Impossible Case</div>
      <h1 class="mega" id="hero-title">Les yeux <br>ouverts.</h1>
      <p class="hero-dek" id="hero-dek">Le moniteur affichait un tracé indiscernable d’une fibrillation ventriculaire. Le patient les regardait droit dans les yeux.</p>`,
    'hero static fallback'
  );

  html = replaceExact(
    html,
    `<div class="mode-switch" role="group" id="mode-group" aria-label="Reading mode">
          <button type="button" data-act="mode" data-mode="story" aria-pressed="true" id="mode-story">Story</button>
          <button type="button" data-act="mode" data-mode="clinical" aria-pressed="false" id="mode-clinical">Clinical</button>
        </div>`,
    `<div class="mode-switch" role="group" id="mode-group" aria-label="Mode de lecture">
          <button type="button" data-act="mode" data-mode="story" aria-pressed="true" id="mode-story">Récit</button>
          <button type="button" data-act="mode" data-mode="clinical" aria-pressed="false" id="mode-clinical">Clinique</button>
        </div>`,
    'hero reading mode switch'
  );

  html = replaceExact(
    html,
    '<img id="hero-eye-img" src="/images/wide-awake-eye.webp" width="1122" height="815" alt="Close-up of a wide-open human eye in dark editorial lighting illustrating Issue 001: Wide Awake">',
    '<img id="hero-eye-img" src="/images/wide-awake-eye.webp" width="1122" height="815" alt="Gros plan d’un œil humain grand ouvert sur fond sombre illustrant le numéro 001\u00A0: Les yeux ouverts">',
    'hero image alt'
  );

  html = replaceExact(
    html,
    `<span class="eyebrow" id="cite-heading">Cite this issue</span>
      <div class="cite-controls">
        <div class="cite-fmt" role="group" id="cite-fmt-group" aria-label="Citation format">
          <button type="button" data-act="cite-fmt" data-fmt="plain" aria-pressed="true" id="cite-fmt-plain">Plain text</button>
          <button type="button" data-act="cite-fmt" data-fmt="ama" aria-pressed="false" id="cite-fmt-ama">AMA</button>
          <button type="button" data-act="cite-fmt" data-fmt="bibtex" aria-pressed="false" id="cite-fmt-bibtex">BibTeX</button>
        </div>
        <button type="button" class="cite-copy-btn" data-act="cite-copy" id="cite-copy">Copy citation</button>
      </div>`,
    `<span class="eyebrow" id="cite-heading">Citer ce numéro</span>
      <div class="cite-controls">
        <div class="cite-fmt" role="group" id="cite-fmt-group" aria-label="Format de citation">
          <button type="button" data-act="cite-fmt" data-fmt="plain" aria-pressed="true" id="cite-fmt-plain">Texte brut</button>
          <button type="button" data-act="cite-fmt" data-fmt="ama" aria-pressed="false" id="cite-fmt-ama">AMA</button>
          <button type="button" data-act="cite-fmt" data-fmt="bibtex" aria-pressed="false" id="cite-fmt-bibtex">BibTeX</button>
        </div>
        <button type="button" class="cite-copy-btn" data-act="cite-copy" id="cite-copy">Copier la citation</button>
      </div>`,
    'cite block labels'
  );

  html = replaceExact(
    html,
    '<section class="signoff" aria-label="Editorial sign-off">',
    '<section class="signoff" aria-label="Signature éditoriale">',
    'signoff aria-label'
  );

  html = replaceExact(
    html,
    `<span id="foot-left">The Impossible Case · Issue 001 · @readimpossiblecase</span>
  <div class="foot-actions">
    <a href="/" id="foot-all"></a>`,
    `<span id="foot-left">The Impossible Case · Numéro 001 · @readimpossiblecase</span>
  <div class="foot-actions">
    <a href="/fr/" id="foot-all"></a>`,
    'footer links'
  );

  html = replaceExact(html, 'let fr = false;', 'let fr = true;', 'initial fr flag');

  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, html, 'utf8');
  console.log(`Generated ${path.relative(rootDir, destPath)} from ${path.relative(rootDir, srcPath)}`);
}

main();
