import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getAllIssues } from '@/lib/issues';

export async function GET(context: APIContext) {
  const issues = (await getAllIssues()).filter(
    (entry) => !entry.data.slug.includes('placeholder')
  );
  const sorted = [...issues].sort(
    (a, b) =>
      new Date(b.data.publishDate).getTime() -
      new Date(a.data.publishDate).getTime()
  );

  const issue001Item = {
    title: 'Issue 001 (EN / FR): Wide awake — Shivering Artifact vs. Heterotopic Heart Transplant ECG',
    pubDate: new Date('2026-12-17'),
    description:
      'Two awake patients with ventricular fibrillation-like ECG tracings: shivering artifact (Heart Views, 2021) vs. heterotopic heart transplant dual-rhythm polymorphic VT at 220/min (JACC Case Reports, 2026).',
    link: '/wide-awake/',
    customData: '<language>en</language>',
  };

  return rss({
    title: 'THE IMPOSSIBLE CASE',
    description:
      'Independent bilingual (EN / FR) medical storytelling and primary-literature clinical reasoning publication.',
    site: context.site ?? 'https://www.readimpossiblecase.com',
    items: [
      issue001Item,
      ...sorted.map((entry) => ({
        title: `[${entry.data.language.toUpperCase()}] Issue ${entry.data.issueNumber}: ${entry.data.title}`,
        pubDate: new Date(entry.data.publishDate),
        description: entry.data.abstract,
        link: `/${entry.data.language}/issues/${entry.data.slug}/`,
        customData: `<language>${entry.data.language}</language>`,
      })),
    ],
  });
}
