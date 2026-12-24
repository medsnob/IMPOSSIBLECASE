import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { origin, profile, languages } from './identity.mjs';
import { applyStatic, pages } from './pages.mjs';

function syncSitemapAlternates(outDir) {
  const sitemapFile = join(outDir, 'sitemap-0.xml');
  if (!existsSync(sitemapFile)) return 0;
  const pairMap = new Map();
  for (const page of pages) {
    const key = `${page.kind}:${page.id ?? ''}`;
    const entry = pairMap.get(key) ?? {};
    entry[page.lang] = `${origin}${page.path}`;
    pairMap.set(key, entry);
  }
  const byLoc = new Map();
  for (const pair of pairMap.values()) {
    if (!pair.en || !pair.fr) continue;
    const links =
      `<xhtml:link rel="alternate" hreflang="en" href="${pair.en}"/>` +
      `<xhtml:link rel="alternate" hreflang="fr" href="${pair.fr}"/>` +
      `<xhtml:link rel="alternate" hreflang="x-default" href="${pair.en}"/>`;
    byLoc.set(pair.en, links);
    byLoc.set(pair.fr, links);
  }
  let updated = 0;
  const xml = readFileSync(sitemapFile, 'utf8').replace(
    /<url><loc>([^<]+)<\/loc>[\s\S]*?<\/url>/g,
    (match, loc) => {
      const links = byLoc.get(loc);
      if (!links) return match;
      updated += 1;
      return `<url><loc>${loc}</loc>${links}</url>`;
    }
  );
  writeFileSync(sitemapFile, xml, 'utf8');
  return updated;
}

// Add this integration last, after sitemap(). Both profiles are real Astro routes.
// Byline and head edits run on the final static output, never on the source stories.
export default function impossibleCaseSEO(){
  return {
    name:'impossible-case-authorship',
    hooks:{
      'astro:config:setup':({injectRoute})=>{
        for(const lang of languages){
          injectRoute({
            pattern:profile(lang).slice(0,-1),
            entrypoint:new URL('./Profile.astro',import.meta.url),
            prerender:true
          });
        }
      },
      'astro:build:done':({dir,logger})=>{
        const outDir=fileURLToPath(dir);
        const count=applyStatic(outDir);
        const sitemapCount=syncSitemapAlternates(outDir);
        logger.info('Author profiles generated. Updated '+count+' static pages and '+sitemapCount+' sitemap entries.');
      }
    }
  };
}
