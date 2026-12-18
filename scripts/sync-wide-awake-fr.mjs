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
    '<meta name="description" content="Two monitors suggested ventricular fibrillation. Both patients were awake. An interactive case adapted from peer-reviewed reports.">',
    '<meta name="description" content="Deux moniteurs évoquaient une fibrillation ventriculaire. Les deux patients étaient éveillés. Cas interactif adapté de revues médicales.">',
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
<meta property="og:description" content="Two monitors suggested ventricular fibrillation. Both patients were awake. An interactive case adapted from peer-reviewed reports.">
<meta property="og:url" content="https://www.readimpossiblecase.com/wide-awake/">
<meta property="og:image" content="https://www.readimpossiblecase.com/images/og-wide-awake.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="en_US">
<meta property="og:locale:alternate" content="fr_FR">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Wide Awake — The Impossible Case">
<meta name="twitter:description" content="Two monitors suggested ventricular fibrillation. Both patients were awake. An interactive case adapted from peer-reviewed reports.">
<meta name="twitter:image" content="https://www.readimpossiblecase.com/images/og-wide-awake.jpg">
<meta name="citation_title" content="Wide Awake">
<meta name="citation_publication_date" content="2026/12/17">
<meta name="citation_language" content="en">
<meta name="citation_public_url" content="https://www.readimpossiblecase.com/wide-awake/">`,
    `<meta property="og:title" content="Les yeux ouverts — The Impossible Case">
<meta property="og:description" content="Deux moniteurs évoquaient une fibrillation ventriculaire. Les deux patients étaient éveillés. Cas interactif adapté de revues médicales.">
<meta property="og:url" content="https://www.readimpossiblecase.com/fr/wide-awake/">
<meta property="og:image" content="https://www.readimpossiblecase.com/images/og-wide-awake-fr.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="fr_FR">
<meta property="og:locale:alternate" content="en_US">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Les yeux ouverts — The Impossible Case">
<meta name="twitter:description" content="Deux moniteurs évoquaient une fibrillation ventriculaire. Les deux patients étaient éveillés. Cas interactif adapté de revues médicales.">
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
      "description": "Deux moniteurs évoquaient une fibrillation ventriculaire. Les deux patients étaient éveillés. Cas interactif adapté de revues médicales.",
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
        "@type": "Person",
        "name": "Mohamed Hamadi",
        "affiliation": {
          "@type": "EducationalOrganization",
          "name": "Faculté de Médecine, de Pharmacie et de Dentaire de Fès (FMPDF)"
        },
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
        "Artéfact de tremblement imitant une fibrillation ventriculaire sur ECG",
        "Patient conscient en fibrillation ventriculaire sur ECG",
        "Transplantation cardiaque hétérotopique et tachycardie ventriculaire polymorphe",
        "Comparaison ECG monocanal et ECG 12 dérivations"
      ],
      "keywords": [
        "artefact tremblement fibrillation ventriculaire",
        "patient conscient fibrillation ventriculaire ECG",
        "transplantation cardiaque hétérotopique tachycardie ventriculaire",
        "ECG 12 dérivations"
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
    '<img id="hero-eye-img" src="/images/wide-awake-eye.webp" width="1122" height="815" alt="Close-up of a wide-open human eye in dark editorial lighting illustrating Issue 001: Wide Awake">',
    '<img id="hero-eye-img" src="/images/wide-awake-eye.webp" width="1122" height="815" alt="Gros plan d’un œil humain grand ouvert sur fond sombre illustrant le numéro 001\u00A0: Les yeux ouverts">',
    'hero image alt'
  );

  html = replaceExact(
    html,
    '<button type="button" class="diag-copy-btn" data-act="copy-diag" id="copy-diag">Copy diagram link</button>',
    '<button type="button" class="diag-copy-btn" data-act="copy-diag" id="copy-diag">Copier le lien du schéma</button>',
    'copy diagram link button'
  );

  html = replaceExact(
    html,
    `  <!-- 1. SHARE THIS CASE -->
  <section class="share-strip" id="share-strip" aria-labelledby="share-eyebrow">
    <div class="share-copy">
      <span class="eyebrow" id="share-eyebrow">Share this case</span>
      <p id="share-line">Pass the paradox to a colleague—without giving away the second half.</p>
    </div>
    <button type="button" class="share-action-btn" data-act="share-case" id="share-case">Share this case</button>
  </section>

  <!-- 2. RELEASE ALERT (PURE NATIVE BUTTONDOWN FORM) -->
  <section class="alert-strip" id="release-alert" aria-labelledby="alert-eyebrow">
    <div class="alert-inner">
      <div class="alert-copy">
        <span class="eyebrow" id="alert-eyebrow">Next issue</span>
        <p id="alert-line">One email when Issue 002 drops. No weekly digests, no noise.</p>
      </div>
      <form
        class="alert-form"
        id="alert-form"
        action="https://buttondown.com/api/emails/embed-subscribe/impossiblecase"
        method="post"
        target="_blank"
      >
        <label class="sr-only" for="alert-email" id="alert-email-lbl">Email address</label>
        <input type="hidden" name="embed" value="1">
        <input type="hidden" name="tag" value="en">
        <input class="alert-input" id="alert-email" name="email" type="email" autocomplete="email" required placeholder="you@hospital.org">
        <button class="alert-btn" type="submit" id="alert-btn">Notify me</button>
      </form>
    </div>
  </section>

  <!-- 3. ORIGINAL RESEARCH -->
  <section class="research-box" id="original-research" aria-labelledby="res-eyebrow">
    <div class="research-head">
      <span class="eyebrow" id="res-eyebrow">Explore the original research</span>
      <button type="button" class="src-btn" style="margin-top:0" data-act="refs" id="res-all-btn">All 4 clinical references ↗</button>
    </div>
    <div class="research-grid">
      <article class="research-card">
        <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8445133/" target="_blank" rel="noopener noreferrer" id="res-1-link">Abdelghani et al. · Heart Views, 2021 ↗</a>
        <p id="res-1-desc">Case 1 (pp. 134–135): Shivering artifact mimicking ventricular fibrillation during primary PCI preparation.</p>
        <p class="research-doi">DOI: 10.4103/HEARTVIEWS.HEARTVIEWS_221_20</p>
      </article>
      <article class="research-card">
        <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC13198136/" target="_blank" rel="noopener noreferrer" id="res-2-link">Zernikow et al. · JACC Case Reports, 2026 ↗</a>
        <p id="res-2-desc">Figure 1 (home single-lead tracing), Visual Summary &amp; pp. 2–4 (heterotopic transplant chest layout, severe native LV dysfunction, day-20 VF).</p>
        <p class="research-doi">DOI: 10.1016/j.jaccas.2026.107732</p>
      </article>
    </div>
  </section>

  <!-- 4. COLLAPSED CITATION DRAWER -->
  <details class="cite-box" id="cite">
    <summary class="cite-summary" id="cite-heading">Cite this issue</summary>
    <div class="cite-head">
      <div class="cite-controls">
        <div class="cite-fmt" role="group" id="cite-fmt-group" aria-label="Citation format">
          <button type="button" data-act="cite-fmt" data-fmt="plain" aria-pressed="true" id="cite-fmt-plain">Plain text</button>
          <button type="button" data-act="cite-fmt" data-fmt="ama" aria-pressed="false" id="cite-fmt-ama">AMA</button>
          <button type="button" data-act="cite-fmt" data-fmt="bibtex" aria-pressed="false" id="cite-fmt-bibtex">BibTeX</button>
        </div>
        <button type="button" class="cite-copy-btn" data-act="cite-copy" id="cite-copy">Copy citation</button>
      </div>
    </div>
    <pre class="cite-code"><code id="cite-text"></code></pre>
  </details>

  <!-- 5. AUTHOR BYLINE & EDITORIAL LINKS -->
  <section class="signoff" aria-label="Author and editorial colophon">
    <span id="signoff-copy">Written and researched by Mohamed Hamadi — Medical student, Faculty of Medicine, Pharmacy and Dentistry of Fès (FMPDF), Morocco.</span>
    <div class="signoff-links">
      <a href="/" id="signoff-index">All issues ↗</a>
      <a href="/editorial/" id="signoff-editorial">Editorial standards ↗</a>
      <a href="/errata/" id="signoff-errata">Errata ↗</a>
      <a href="/rss.xml" id="signoff-rss">RSS feed ↗</a>
    </div>
  </section>`,
    `  <!-- 1. SHARE THIS CASE -->
  <section class="share-strip" id="share-strip" aria-labelledby="share-eyebrow">
    <div class="share-copy">
      <span class="eyebrow" id="share-eyebrow">Partager ce cas</span>
      <p id="share-line">Transmettez le paradoxe à un confrère — sans dévoiler la seconde moitié.</p>
    </div>
    <button type="button" class="share-action-btn" data-act="share-case" id="share-case">Partager ce cas</button>
  </section>

  <!-- 2. RELEASE ALERT (PURE NATIVE BUTTONDOWN FORM) -->
  <section class="alert-strip" id="release-alert" aria-labelledby="alert-eyebrow">
    <div class="alert-inner">
      <div class="alert-copy">
        <span class="eyebrow" id="alert-eyebrow">Prochain numéro</span>
        <p id="alert-line">Un seul e-mail à la sortie du Numéro 002. Zéro newsletter hebdomadaire.</p>
      </div>
      <form
        class="alert-form"
        id="alert-form"
        action="https://buttondown.com/api/emails/embed-subscribe/impossiblecase"
        method="post"
        target="_blank"
      >
        <label class="sr-only" for="alert-email" id="alert-email-lbl">Adresse e-mail</label>
        <input type="hidden" name="embed" value="1">
        <input type="hidden" name="tag" value="fr">
        <input class="alert-input" id="alert-email" name="email" type="email" autocomplete="email" required placeholder="vous@chu.fr">
        <button class="alert-btn" type="submit" id="alert-btn">Me prévenir</button>
      </form>
    </div>
  </section>

  <!-- 3. ORIGINAL RESEARCH -->
  <section class="research-box" id="original-research" aria-labelledby="res-eyebrow">
    <div class="research-head">
      <span class="eyebrow" id="res-eyebrow">Consulter les études sources</span>
      <button type="button" class="src-btn" style="margin-top:0" data-act="refs" id="res-all-btn">Voir les 4 références cliniques ↗</button>
    </div>
    <div class="research-grid">
      <article class="research-card">
        <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8445133/" target="_blank" rel="noopener noreferrer" id="res-1-link">Abdelghani et al. · Heart Views, 2021 ↗</a>
        <p id="res-1-desc">Cas 1 (p. 134–135)\u00A0: Artéfact de frissons imitant une fibrillation ventriculaire avant angioplastie primaire.</p>
        <p class="research-doi">DOI: 10.4103/HEARTVIEWS.HEARTVIEWS_221_20</p>
      </article>
      <article class="research-card">
        <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC13198136/" target="_blank" rel="noopener noreferrer" id="res-2-link">Zernikow et al. · JACC Case Reports, 2026 ↗</a>
        <p id="res-2-desc">Figure 1 (tracé monocanal à domicile), Visual Summary et p. 2–4 (anatomie thoracique, dysfonction sévère du VG natif, FV à J20).</p>
        <p class="research-doi">DOI: 10.1016/j.jaccas.2026.107732</p>
      </article>
    </div>
  </section>

  <!-- 4. COLLAPSED CITATION DRAWER -->
  <details class="cite-box" id="cite">
    <summary class="cite-summary" id="cite-heading">Citer ce numéro</summary>
    <div class="cite-head">
      <div class="cite-controls">
        <div class="cite-fmt" role="group" id="cite-fmt-group" aria-label="Format de citation">
          <button type="button" data-act="cite-fmt" data-fmt="plain" aria-pressed="true" id="cite-fmt-plain">Texte brut</button>
          <button type="button" data-act="cite-fmt" data-fmt="ama" aria-pressed="false" id="cite-fmt-ama">AMA</button>
          <button type="button" data-act="cite-fmt" data-fmt="bibtex" aria-pressed="false" id="cite-fmt-bibtex">BibTeX</button>
        </div>
        <button type="button" class="cite-copy-btn" data-act="cite-copy" id="cite-copy">Copier la citation</button>
      </div>
    </div>
    <pre class="cite-code"><code id="cite-text"></code></pre>
  </details>

  <!-- 5. AUTHOR BYLINE & EDITORIAL LINKS -->
  <section class="signoff" aria-label="Auteur et colophon éditorial">
    <span id="signoff-copy">Écrit et documenté par Mohamed Hamadi — Étudiant en médecine, Faculté de Médecine, de Pharmacie et de Dentaire de Fès (FMPDF), Maroc.</span>
    <div class="signoff-links">
      <a href="/fr/" id="signoff-index">Tous les numéros ↗</a>
      <a href="/editorial/" id="signoff-editorial">Charte éditoriale ↗</a>
      <a href="/errata/" id="signoff-errata">Errata ↗</a>
      <a href="/rss.xml" id="signoff-rss">Flux RSS ↗</a>
    </div>
  </section>`,
    'end of issue sections'
  );

  html = replaceExact(
    html,
    `<span id="foot-left">The Impossible Case · Issue 001 · @readimpossiblecase</span>
    <span class="foot-disclaimer" id="foot-disclaimer">For medical education only — not clinical advice.</span>
  </div>
  <div class="foot-actions">
    <a href="/" id="foot-all"></a>`,
    `<span id="foot-left">The Impossible Case · Numéro 001 · @readimpossiblecase</span>
    <span class="foot-disclaimer" id="foot-disclaimer">À visée pédagogique uniquement — ne constitue pas un avis médical.</span>
  </div>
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
