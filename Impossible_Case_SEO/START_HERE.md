# Mohamed Hamadi · The Impossible Case

**Goal** — Make it easy to find the project by the name “Mohamed Hamadi” and to verify who created it. A visitor arriving by name should see Mohamed’s work and be able to start a case immediately.

**Status on 18 December 2026** — The code passed a local Astro test using published HTML. Deployment to the original repository, live validation of the new routes, LinkedIn edits and Google Search Console submission are pending. This folder contains a small integration, not a replacement website.

## Send this to Antigravity

Extract the ZIP beside your project. Open the existing The Impossible Case project in Antigravity, attach the extracted folder and paste this request.

> Read ANTIGRAVITY.md and integrate the included ic-seo folder into my existing Astro project. Adapt the code to the current source and keep both languages, the site design and the case interactions intact. Run the production build, repository checks and the included verifier. Show the diff and the two author pages before release.

## How readers will find the author

| Page | What changes |
| --- | --- |
| English and French homepages | Your name is visible below the introduction, links to your profile and appears in each page title and description. |
| /mohamed-hamadi/ | **Mohamed Hamadi — Medical Student in Fès \| The Impossible Case** |
| /fr/mohamed-hamadi/ | **Mohamed Hamadi — Étudiant en médecine à Fès \| The Impossible Case** |
| Both editions of the two stories | Each author credit opens the matching profile. The article metadata identifies you as the author of the adaptation. Original article citations stay in place. |
| Both editorial notes | The existing author name becomes a real link. |
| Corrections pages | Content stays unchanged. Both profiles link to the local corrections and editorial pages. |

The titles above are proposals for Google to consider. Search results can display different titles, snippets or URLs.

### The public identity

The author pages use one verified social link, [Mohamed Hamadi on LinkedIn](https://www.linkedin.com/in/mhamadi0/). Several people share the name. Use the same spelling on your site and profile. Before release, review the first-person introduction, student status and faculty name. Keep the public description current as your role changes.

### After deployment

1. Have Antigravity run `node ic-seo/verify.mjs --live`. Open both new author pages from the corresponding homepage. Check the name and profile link. Confirm a story can be opened from each profile.
2. Add the new English URL to your LinkedIn profile as a project or featured link. For a French audience use the French URL. Do this only after the destination works publicly. If your CV or a portfolio you control mentions the project, link the title to the same destination. Do not buy backlinks or create duplicate profiles.
3. In [Google Search Console](https://search.google.com/search-console), select the verified domain property or the exact `https://www.readimpossiblecase.com/` URL-prefix property. If needed, use Google's ownership flow without sharing login details. In Sitemaps, submit [sitemap-index.xml](https://www.readimpossiblecase.com/sitemap-index.xml) if it is missing or has errors. Check that it lists both author URLs.
4. Use URL Inspection for the English author URL, French author URL and both homepages. Test the live URL and check that the rendered HTML contains the expected byline or biography. If indexable, request indexing once for changed URLs. Check again later for Google's chosen canonical. Repeated requests do not speed up recrawling.
5. In Performance → Search results, select Web, then filter the query to exactly `mohamed hamadi`. Check the Pages tab to see which URL appears. Compare impressions, clicks, click-through rate and average position over comparable 28-day windows. Check `mohamed hamadi médecine` and `mohamed hamadi impossible case` separately. Low-volume queries may be withheld. Missing query data alone cannot establish that a URL is unindexed.

## LinkedIn copy

**English**

**The Impossible Case · Interactive medical stories**  
I created The Impossible Case to let readers make a clinical decision before seeing what happened next. I adapt peer-reviewed case reports into interactive stories in English and French, with links to the original papers.

`https://www.readimpossiblecase.com/mohamed-hamadi/`

**Français**

**The Impossible Case · Récits médicaux interactifs**  
J’ai créé The Impossible Case pour que le lecteur puisse se prononcer avant de découvrir la suite du cas. J’adapte en français et en anglais des cas cliniques publiés dans des revues à comité de lecture. Chaque récit renvoie aux articles d’origine.

`https://www.readimpossiblecase.com/fr/mohamed-hamadi/`

## Evidence and scope

The public audit found ten pages, a working sitemap index, a www HTTPS destination, self-canonicals and language alternates. Both homepages had a brand-only title and lacked a visible author credit. Both editorial pages and all four story pages already named Mohamed. Their author names did not link to individual profiles. The two new paths were unused at the time of inspection. A public search cannot verify Google's indexing status for this site or predict first place.

The [2021 Heart Views report](https://pubmed.ncbi.nlm.nih.gov/34584625/) and [2026 JACC Case Reports article](https://pubmed.ncbi.nlm.nih.gov/42165468/) correspond to the two references supplied for Issue 001. Both are already linked from the story. The original investigators remain the authors of their reports.

### Local verification

- Astro 7.5.2 and @astrojs/sitemap 3.7.8, using copies of the ten rendered pages with local assets. The test project used the published markup as fixture data. No production repository, build secrets or deployment settings were available.
- Astro production build generated 12 routes. Astro check reported zero errors and warnings. The build updated eight existing pages and added two new pages. It left both errata pages unchanged.
- The included verifier passed all twelve pages and sitemap membership checks. A separate local scan checked 170 internal links and asset references, including same-page targets. None were missing.
- Local Chromium checks covered 1440, 1024, 390 and 320 px, plus 390 px with JavaScript disabled. Verified byline navigation, language switching on the profile, matching LinkedIn URL, and page widths. Third-party analytics requests were stubbed to avoid recording test traffic. Real analytics, Google eligibility, Search Console, live profile URLs and production performance remain unverified.

### References

- [Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)
- [Who created the content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- [Google article authorship](https://developers.google.com/search/docs/appearance/structured-data/article) and [profile pages](https://developers.google.com/search/docs/appearance/structured-data/profile-page)
- [Localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions)
- [URL inspection and recrawling](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl) and [Search Console performance metrics](https://support.google.com/webmasters/answer/7576553)

