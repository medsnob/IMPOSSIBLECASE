import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be an ISO date in YYYY-MM-DD format');

const semver = z
  .string()
  .regex(/^\d+\.\d+\.\d+$/, 'Must be a semver string (e.g. 1.0.0)');

export const issueSchema = z.object({
  issueNumber: z
    .string()
    .regex(/^\d{3}$/, 'Issue number must be a 3-digit string (e.g. "001")'),
  title: z.string().min(3),
  subtitle: z.string().min(3),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase alphanumeric with hyphens'),
  abstract: z.string().min(20),
  language: z.enum(['en', 'fr']),
  version: semver,
  publishDate: isoDate,
  lastClinicallyReviewed: isoDate,
  readingTimeMinutes: z.number().int().min(1).max(60),
  specialtyTags: z.array(z.string().min(1)).min(1),
  author: z.object({
    name: z.string().min(2),
    role: z.string().min(2),
    credentials: z.string().min(2),
    affiliation: z.string().min(2),
  }),
  clinicalReviewer: z
    .object({
      name: z.string().min(2),
      credentials: z.string().min(2),
      specialty: z.string().min(2),
      affiliation: z.string().min(2),
      reviewedDate: isoDate,
    })
    .optional(),
  sourceLedger: z.object({
    primaryTitle: z.string().min(3),
    journal: z.string().min(2),
    year: z.number().int().min(1800).max(2100),
    doi: z.string().min(3),
    pmid: z.string().min(1),
    license: z.enum(['CC-BY', 'CC0', 'Public-Domain', 'Factual-Data-Reconstruction']),
    zeroCopiedJournalPhotos: z.literal(true, {
      error: 'Build blocked: zeroCopiedJournalPhotos must be strictly true',
    }),
    patientDignityAuditPassed: z.literal(true, {
      error: 'Build blocked: patientDignityAuditPassed must be strictly true',
    }),
  }),
  errata: z.array(
    z.object({
      date: isoDate,
      version: semver,
      change: z.string().min(3),
    })
  ),
  evidenceLedger: z
    .array(
      z.object({
        id: z.string().min(1),
        claim: z.string().min(3),
        classification: z.enum([
          'documented',
          'established_physiology',
          'interpretation',
          'unknown',
          'simulation',
        ]),
        sourceRef: z.string().min(2),
        url: z.url().optional(),
      })
    )
    .min(1),
});

const issuesEn = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/issues/en' }),
  schema: issueSchema.extend({ language: z.literal('en') }),
});

const issuesFr = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/issues/fr' }),
  schema: issueSchema.extend({ language: z.literal('fr') }),
});

export const collections = { issuesEn, issuesFr };
