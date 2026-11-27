import { defineCollection, z } from 'astro:content';

const research = defineCollection({
  type: 'content',
  schema: z.object({
    systemId: z.enum(['urea', 'tmao', 'dmso', 'proteins', 'nanoconfinement', 'rotaxane']),
    locale: z.enum(['en', 'bn', 'hi']).default('en'),
    title: z.string().min(1),
    subtitle: z.string().min(1),
    status: z.enum(['published', 'preprint', 'objective-only']),
    reviewStatus: z.enum(['verified', 'draft-translation', 'objective-only']),
    methods: z.array(z.string()).min(1),
    relatedDois: z.array(z.string()).default([]),
    softwareIds: z.array(z.string()).default([]),
    tocImages: z
      .array(
        z.object({
          src: z.string().min(1),
          alt: z.string().min(1),
          caption: z.string().min(1),
          provenance: z.string().min(1),
        })
      )
      .min(1),
    preprintRef: z
      .object({
        title: z.string().min(1),
        authors: z.string().min(1),
        venue: z.string().min(1),
        year: z.number().int(),
        doi: z.string().min(1),
        url: z.string().url(),
      })
      .optional(),
    order: z.number().int().min(1).max(10),
  }),
});

const software = defineCollection({
  type: 'content',
  schema: z.object({
    slugId: z.string().min(1),
    name: z.string().min(1),
    repoUrl: z.string().url(),
    language: z.string().min(1),
    license: z.string().min(1),
    releaseStatus: z.enum(['public-repo', 'pre-release']),
    summary: z.string().min(1),
    relatedSystems: z.array(z.string()).default([]),
    verifiedAt: z.string().min(4),
  }),
});

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    slugId: z.string().min(1),
    title: z.string().min(1),
    summary: z.string().min(1),
    publishedDate: z.string().min(4),
    category: z.enum(['tutorial', 'research-note', 'hpc']),
    tags: z.array(z.string()).default([]),
    sourceProvenance: z.string().min(1),
  }),
});

export const collections = { research, software, blog };
