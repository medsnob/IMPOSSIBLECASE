import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPublishedIssues } from '@/data/issues';

export async function GET(context: APIContext) {
  const issues = getPublishedIssues();

  return rss({
    title: 'The Impossible Case',
    description:
      'Peer-reviewed medical cases dissected through primary literature and interactive physiology.',
    site: context.site ?? 'https://www.readimpossiblecase.com/',
    xmlns: {
      atom: 'http://www.w3.org/2005/Atom',
    },
    customData:
      '<language>en</language><atom:link href="https://www.readimpossiblecase.com/rss.xml" rel="self" type="application/rss+xml" />',
    items: issues.map((issue) => ({
      title: `Issue ${issue.number}: ${issue.en.title}`,
      pubDate: new Date(issue.publishedAt),
      description: issue.en.summary,
      link: issue.url,
      customData: '<language>en</language>',
    })),
  });
}
