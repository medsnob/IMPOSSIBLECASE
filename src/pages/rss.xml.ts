import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedIssues } from '@/data/issues';
import { editions, paths } from '@/lib/falseSignalsEdition';

export async function GET(context: APIContext) {
  const issues = getPublishedIssues();

  const issueItems = issues.map((issue) => ({
    title: `Issue ${issue.number}: ${issue.en.title}`,
    pubDate: new Date(issue.publishedAt),
    description: issue.en.summary,
    link: issue.url,
    customData: '<language>en</language>',
  }));

  const seriesItems = [
    {
      title: `${editions.en.part} 01: ${editions.en.title}`,
      pubDate: new Date('2026-12-19'),
      description: editions.en.desc,
      link: paths.en.entry,
      customData: '<language>en</language>',
    },
  ];

  const items = [...seriesItems, ...issueItems].sort(
    (a, b) => b.pubDate.getTime() - a.pubDate.getTime()
  );

  return rss({
    title: 'The Impossible Case',
    description:
      'Interactive medical stories adapted from peer-reviewed case reports.',
    site: context.site ?? 'https://www.readimpossiblecase.com/',
    xmlns: {
      atom: 'http://www.w3.org/2005/Atom',
    },
    customData:
      '<language>en</language><atom:link href="https://www.readimpossiblecase.com/rss.xml" rel="self" type="application/rss+xml" />',
    items,
  });
}
