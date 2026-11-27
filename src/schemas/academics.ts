import { z } from 'zod';

export const CitationCountSchema = z.number().int().nonnegative().nullable();

export const PreprintLinkSchema = z.object({
  label: z.string().min(1),
  url: z.string().url(),
  year: z.number().int().min(1990).max(2100),
});

export const PublicationSeedItemSchema = z.object({
  doi: z.string().min(3),
  slug: z.string().min(3),
  systems: z.array(z.enum(['urea', 'tmao', 'dmso', 'proteins'])).min(1),
  keywords: z.array(z.string().min(1)).default([]),
  preprintLinks: z.array(PreprintLinkSchema).default([]),
  approved: z.literal(true),
});

export const PublicationsSeedManifestSchema = z.object({
  ownerOrcid: z.string().regex(/^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/),
  publications: z.array(PublicationSeedItemSchema).min(1),
});

export const PublicationRecordSchema = z.object({
  doi: z.string().min(3),
  slug: z.string().min(3),
  title: z.string().min(3),
  authors: z.array(z.string().min(1)).min(1),
  journal: z.string().min(1),
  volume: z.string().nullable().default(null),
  articleNumber: z.string().nullable().default(null),
  year: z.number().int().min(1990).max(2100),
  publishedDate: z.string().min(4),
  url: z.string().url(),
  license: z.string().nullable().default(null),
  abstractIfPermitted: z.string().nullable().default(null),
  preprintLinks: z.array(PreprintLinkSchema).default([]),
  systems: z.array(z.enum(['urea', 'tmao', 'dmso', 'proteins'])).min(1),
  keywords: z.array(z.string()).default([]),
  source: z.string().min(1),
  verifiedAt: z.string().min(4),
  citations: z.object({
    crossref: z.object({
      count: CitationCountSchema,
      syncedAt: z.string().nullable(),
    }),
    openalex: z.object({
      workId: z.string().nullable(),
      total: CitationCountSchema,
      independent: CitationCountSchema,
      self: CitationCountSchema,
      syncedAt: z.string().nullable(),
    }),
  }),
});

export const PublicationsDatasetSchema = z.object({
  generatedAt: z.string().min(4),
  ownerOrcid: z.string().min(4),
  publications: z.array(PublicationRecordSchema),
});

export const CitingWorkSchema = z.object({
  id: z.string().min(1),
  doi: z.string().nullable(),
  title: z.string().min(1),
  authors: z.array(z.string()),
  year: z.number().int().nullable(),
  venue: z.string().nullable(),
  affiliations: z.array(z.string()),
  countries: z.array(z.string()),
  institutionsByCountry: z.record(z.string(), z.array(z.string())).default({}),
  citedPublicationDois: z.array(z.string()).min(1),
  isSelfCitation: z.boolean(),
  relevanceScore: z.number().min(0).max(1),
  confidence: z.enum(['high', 'low']),
  rankingVersion: z.string().min(1),
  evidence: z.string().min(1),
  url: z.string().url().nullable(),
});

export const CitationEdgeSchema = z.object({
  sourceId: z.string().min(1),
  sourceLabel: z.string().min(1),
  targetDoi: z.string().min(1),
  targetLabel: z.string().min(1),
  isSelfCitation: z.boolean(),
});

export const CountryStatSchema = z.object({
  code: z.string().length(2),
  name: z.string().min(1),
  count: z.number().int().nonnegative(),
  institutions: z.array(z.string()),
});

export const CitationsDatasetSchema = z.object({
  generatedAt: z.string().min(4),
  rankingVersion: z.string().min(1),
  citingWorks: z.array(CitingWorkSchema),
  edges: z.array(CitationEdgeSchema),
  geography: z.object({
    totalDistinctWorks: z.number().int().nonnegative(),
    unknownAffiliationWorks: z.number().int().nonnegative(),
    countries: z.array(CountryStatSchema),
    denominatorNote: z.string().min(1),
  }),
});

export type PublicationSeedItem = z.infer<typeof PublicationSeedItemSchema>;
export type PublicationRecord = z.infer<typeof PublicationRecordSchema>;
export type PublicationsDataset = z.infer<typeof PublicationsDatasetSchema>;
export type CitingWork = z.infer<typeof CitingWorkSchema>;
export type CitationsDataset = z.infer<typeof CitationsDatasetSchema>;
