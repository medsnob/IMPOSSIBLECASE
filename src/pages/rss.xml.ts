import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getAllIssues } from '@/lib/issues';

export async function GET(context: APIContext) {
  const issues = await getAllIssues();
  const sorted = [...issues].sort(
    (a, b) =>
      new Date(b.data.publishDate).getTime() -
      new Date(a.data.publishDate).getTime()
  );

  return rss({
    title: 'THE IMPOSSIBLE CASE',
    description:
      'Primary-literature-backed medical documentary publication and active clinical reasoning engine.',
    site: context.site ?? 'https://impossiblecase.vercel.app',
    items: sorted.map((entry) => ({
      title: `[${entry.data.language.toUpperCase()}] Issue ${entry.data.issueNumber}: ${entry.data.title}`,
      pubDate: new Date(entry.data.publishDate),
      description: entry.data.abstract,
      link: `/${entry.data.language}/issues/${entry.data.slug}`,
      customData: `<language>${entry.data.language}</language>`,
    })),
  });
}
