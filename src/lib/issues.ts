import { getCollection, type CollectionEntry } from 'astro:content';
import type { Language } from './types';

export type IssueEntry = CollectionEntry<'issuesEn'> | CollectionEntry<'issuesFr'>;

export async function getAllIssues(): Promise<IssueEntry[]> {
  const [enIssues, frIssues] = await Promise.all([
    getCollection('issuesEn'),
    getCollection('issuesFr'),
  ]);
  return [...enIssues, ...frIssues].filter(
    (entry) => !entry.data.slug.includes('placeholder')
  );
}

export async function getIssuesByLanguage(lang: Language): Promise<IssueEntry[]> {
  const list =
    lang === 'fr'
      ? await getCollection('issuesFr')
      : await getCollection('issuesEn');
  return list
    .filter((entry) => !entry.data.slug.includes('placeholder'))
    .sort((a, b) => b.data.issueNumber.localeCompare(a.data.issueNumber));
}
