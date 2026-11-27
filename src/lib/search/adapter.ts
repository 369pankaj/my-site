import type { Locale } from '../../i18n/utils';

export type ResearchSearchCategory = 'all' | 'research' | 'publication' | 'software' | 'teaching' | 'blog';

export interface ResearchQueryInput {
  query: string;
  locale: Locale;
  category?: ResearchSearchCategory;
  limit?: number;
}

export interface ResearchQueryResult {
  id: string;
  title: string;
  url: string;
  category: Exclude<ResearchSearchCategory, 'all'>;
  snippet: string;
  doi?: string;
  locale: string;
  source: 'pagefind' | 'nfc-fallback';
}

export interface ResearchQueryAdapter {
  readonly mode: 'non-generative' | 'future-rag';
  query(input: ResearchQueryInput): Promise<ResearchQueryResult[]>;
}

interface FallbackDoc {
  id: string;
  title: string;
  url: string;
  category: Exclude<ResearchSearchCategory, 'all'>;
  text: string;
  doi?: string;
  locale: string;
}

export function normalizeUnicode(text: string): string {
  return text.normalize('NFC').toLowerCase().trim();
}

export class LocalResearchSearchAdapter implements ResearchQueryAdapter {
  readonly mode = 'non-generative' as const;
  private fallbackCache = new Map<string, FallbackDoc[]>();
  private pagefindLoaded: any = null;

  private async loadFallbackDocs(locale: Locale): Promise<FallbackDoc[]> {
    if (this.fallbackCache.has(locale)) {
      return this.fallbackCache.get(locale)!;
    }
    try {
      const res = await fetch(`/search-fallback-${locale}.json`);
      if (!res.ok) return [];
      const docs = (await res.json()) as FallbackDoc[];
      this.fallbackCache.set(locale, docs);
      return docs;
    } catch {
      return [];
    }
  }

  private async tryPagefind(queryText: string, limit: number): Promise<ResearchQueryResult[]> {
    try {
      if (!this.pagefindLoaded) {
        const pfPath = '/pagefind/pagefind.js';
        // Runtime-only dynamic import so Vite does not fail when /pagefind/ is generated postbuild
        this.pagefindLoaded = await import(/* @vite-ignore */ pfPath);
        await this.pagefindLoaded.init();
      }
      const search = await this.pagefindLoaded.search(queryText);
      const top = await Promise.all(search.results.slice(0, limit).map((r: any) => r.data()));
      return top.map((d: any, idx: number) => ({
        id: `pf-${idx}-${d.url}`,
        title: String(d.meta?.title || d.url),
        url: String(d.url),
        category: (d.filters?.category?.[0] as any) || 'research',
        snippet: String(d.excerpt || '').replace(/<[^>]+>/g, ''),
        doi: d.meta?.doi || undefined,
        locale: String(d.meta?.locale || 'en'),
        source: 'pagefind' as const,
      }));
    } catch {
      return [];
    }
  }

  async query(input: ResearchQueryInput): Promise<ResearchQueryResult[]> {
    const q = normalizeUnicode(input.query);
    if (!q) return [];
    const limit = input.limit ?? 15;
    const category = input.category ?? 'all';

    // Run Pagefind when available (Linux/Cloudflare builds) and merge with NFC fallback
    // so Bengali inflections and cross-script technical queries always succeed.
    const [pfResults, docs] = await Promise.all([
      this.tryPagefind(input.query, limit),
      this.loadFallbackDocs(input.locale),
    ]);

    const terms = q.split(/\s+/).filter(Boolean);
    const nfcMatches: ResearchQueryResult[] = docs
      .filter((doc) => category === 'all' || doc.category === category)
      .filter((doc) => {
        const haystack = normalizeUnicode(`${doc.title} ${doc.text} ${doc.doi ?? ''}`);
        return terms.every((term) => haystack.includes(term));
      })
      .map((doc) => ({
        id: doc.id,
        title: doc.title,
        url: doc.url,
        category: doc.category,
        snippet: doc.text.slice(0, 180) + (doc.text.length > 180 ? '…' : ''),
        doi: doc.doi,
        locale: doc.locale,
        source: 'nfc-fallback' as const,
      }));

    const seenUrls = new Set<string>();
    const merged: ResearchQueryResult[] = [];
    for (const r of [...pfResults, ...nfcMatches]) {
      if (category !== 'all' && r.category !== category) continue;
      if (seenUrls.has(r.url)) continue;
      seenUrls.add(r.url);
      merged.push(r);
      if (merged.length >= limit) break;
    }
    return merged;
  }
}

export const researchSearchAdapter: ResearchQueryAdapter = new LocalResearchSearchAdapter();
