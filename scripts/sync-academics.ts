import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PublicationsSeedManifestSchema,
  PublicationsDatasetSchema,
  CitationsDatasetSchema,
  type PublicationRecord,
  type CitingWork,
} from '../src/schemas/academics.ts';
import { normalizeDoi, deduplicateByDoi } from './lib/doi.ts';
import { rankCitingWorks, RANKING_VERSION } from './lib/tfidf.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const COUNTRY_NAMES: Record<string, string> = {
  IN: 'India',
  US: 'United States',
  KR: 'South Korea',
  GB: 'United Kingdom',
  DE: 'Germany',
  JP: 'Japan',
  CN: 'China',
  FR: 'France',
  CA: 'Canada',
  AU: 'Australia',
  CH: 'Switzerland',
  NL: 'Netherlands',
  SE: 'Sweden',
  IT: 'Italy',
  ES: 'Spain',
  IL: 'Israel',
};

export interface SyncDependencies {
  fetchJson: (url: string, headers?: Record<string, string>) => Promise<unknown>;
}

async function defaultFetchJson(url: string, headers: Record<string, string> = {}): Promise<unknown> {
  const maxRetries = 3;
  let lastErr: unknown;
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const res = await fetch(url, { headers });
      if (res.status === 429 || res.status >= 500) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} for ${url}`);
      }
      return await res.json();
    } catch (err) {
      lastErr = err;
      if (attempt < maxRetries - 1) {
        await new Promise((r) => setTimeout(r, 400 * Math.pow(2, attempt)));
      }
    }
  }
  throw lastErr;
}

export function reconstructOpenAlexAbstract(invertedIndex: Record<string, number[]> | null | undefined): string | null {
  if (!invertedIndex || typeof invertedIndex !== 'object') return null;
  const words: string[] = [];
  for (const [word, positions] of Object.entries(invertedIndex)) {
    if (!Array.isArray(positions)) continue;
    for (const pos of positions) {
      words[pos] = word;
    }
  }
  const text = words.filter(Boolean).join(' ').trim();
  return text.length > 0 ? text : null;
}

async function atomicWriteJson(filePath: string, data: unknown): Promise<void> {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.tmp-${process.pid}`;
  await fs.writeFile(tmpPath, JSON.stringify(data, null, 2) + '\n', 'utf-8');
  await fs.rename(tmpPath, filePath);
}

export async function runAcademicSync(
  options: { rootDir?: string; deps?: SyncDependencies; nowIso?: string } = {}
): Promise<{ ok: boolean; publicationsCount: number; citingCount: number; pendingOrcidCount: number }> {
  const rootDir = options.rootDir ?? ROOT;
  const deps = options.deps ?? { fetchJson: defaultFetchJson };
  const nowIso = options.nowIso ?? new Date().toISOString();
  const mailto = process.env.CROSSREF_MAILTO || 'research-platform@example.org';
  const openAlexKey = process.env.OPENALEX_API_KEY || '';

  const seedRaw = JSON.parse(await fs.readFile(path.join(rootDir, 'src/data/publications-seed.json'), 'utf-8'));
  const seed = PublicationsSeedManifestSchema.parse(seedRaw);
  const seedDoiSet = new Set(seed.publications.map((p) => normalizeDoi(p.doi)!));

  const crossrefHeaders = {
    'User-Agent': `PankajResearchPlatform/1.0 (mailto:${mailto})`,
    Accept: 'application/json',
  };
  const openAlexHeaders = {
    'User-Agent': `mailto:${mailto}`,
    Accept: 'application/json',
  };

  const publications: PublicationRecord[] = [];
  const allCitingMap = new Map<string, {
    raw: any;
    citedDois: Set<string>;
  }>();

  for (const item of seed.publications) {
    const doi = normalizeDoi(item.doi)!;
    const crUrl = `https://api.crossref.org/works/${encodeURIComponent(doi)}`;
    const crPayload: any = await deps.fetchJson(crUrl, crossrefHeaders);
    const msg = crPayload?.message;
    if (!msg || !Array.isArray(msg.title) || msg.title.length === 0) {
      throw new Error(`Malformed Crossref payload for ${doi}`);
    }

    const authors: string[] = (msg.author ?? [])
      .map((a: any) => `${a.given ?? ''} ${a.family ?? ''}`.trim())
      .filter(Boolean);
    const issuedParts: number[] = msg.issued?.['date-parts']?.[0] ?? msg.published?.['date-parts']?.[0] ?? [2024];
    const year = issuedParts[0] ?? 2024;
    const publishedDate = issuedParts.map((n) => String(n).padStart(2, '0')).join('-');
    const crCount = typeof msg['is-referenced-by-count'] === 'number' ? msg['is-referenced-by-count'] : null;

    let oaWorkId: string | null = null;
    let oaTotal: number | null = null;
    let oaAbstract: string | null = null;
    let oaSelfCount = 0;
    let oaIndependentCount: number | null = null;

    const oaKeyParam = openAlexKey ? `?api_key=${encodeURIComponent(openAlexKey)}` : '';
    const oaUrl = `https://api.openalex.org/works/https://doi.org/${doi}${oaKeyParam}`;
    const oaPayload: any = await deps.fetchJson(oaUrl, openAlexHeaders);
    if (!oaPayload || typeof oaPayload.id !== 'string') {
      throw new Error(`Malformed OpenAlex payload for ${doi}`);
    }
    oaWorkId = oaPayload.id.split('/').pop() ?? null;
    oaTotal = typeof oaPayload.cited_by_count === 'number' ? oaPayload.cited_by_count : null;
    oaAbstract = reconstructOpenAlexAbstract(oaPayload.abstract_inverted_index);

    if (oaWorkId && oaTotal && oaTotal > 0) {
      let page = 1;
      let fetchedCount = 0;
      while (true) {
        const keyQ = openAlexKey ? `&api_key=${encodeURIComponent(openAlexKey)}` : '';
        const citesUrl = `https://api.openalex.org/works?filter=cites:${oaWorkId}&per-page=50&page=${page}${keyQ}`;
        const citesPayload: any = await deps.fetchJson(citesUrl, openAlexHeaders);
        const results: any[] = citesPayload?.results ?? [];
        if (!Array.isArray(citesPayload?.results)) {
          throw new Error(`Malformed OpenAlex citing works payload for ${doi}`);
        }
        for (const cw of results) {
          fetchedCount += 1;
          const cwId = String(cw.id || cw.doi || `anon-${fetchedCount}`);
          const cwDoi = normalizeDoi(cw.doi);
          const cwAuthors: string[] = (cw.authorships ?? []).map((au: any) => au.author?.display_name ?? '').filter(Boolean);
          const isSelf =
            (cwDoi !== null && seedDoiSet.has(cwDoi)) ||
            (cwAuthors.some((n) => n.toLowerCase().includes('adhikary')) &&
              cwAuthors.some((n) => n.toLowerCase().includes('biswas')));
          if (isSelf) oaSelfCount += 1;

          const existing = allCitingMap.get(cwId);
          if (existing) {
            existing.citedDois.add(doi);
          } else {
            allCitingMap.set(cwId, { raw: cw, citedDois: new Set([doi]) });
          }
        }
        if (results.length < 50 || fetchedCount >= oaTotal) break;
        page += 1;
      }
      if (fetchedCount === 0 && oaTotal > 0) {
        throw new Error(`Partial/empty citing pagination for ${doi}: expected ${oaTotal}`);
      }
      oaIndependentCount = Math.max(0, oaTotal - oaSelfCount);
    } else if (oaTotal === 0) {
      oaIndependentCount = 0;
      oaSelfCount = 0;
    }

    const licenseEntries = Array.isArray(msg.license) ? msg.license : [];
    const ccEntry = licenseEntries.find((l: any) =>
      typeof l?.URL === 'string' && l.URL.toLowerCase().includes('creativecommons.org')
    );
    const licenseUrl = ccEntry?.URL
      ? String(ccEntry.URL)
      : licenseEntries[0]?.URL
        ? String(licenseEntries[0].URL)
        : null;
    let shortLicense = licenseUrl;
    if (licenseUrl) {
      const lowerUrl = licenseUrl.toLowerCase();
      if (lowerUrl.includes('creativecommons.org/licenses/by-nc-nd/4.0')) shortLicense = 'CC BY-NC-ND 4.0';
      else if (lowerUrl.includes('creativecommons.org/licenses/by-nc/4.0')) shortLicense = 'CC BY-NC 4.0';
      else if (lowerUrl.includes('creativecommons.org/licenses/by-sa/4.0')) shortLicense = 'CC BY-SA 4.0';
      else if (lowerUrl.includes('creativecommons.org/licenses/by/4.0')) shortLicense = 'CC BY 4.0';
    }

    publications.push({
      doi,
      slug: item.slug,
      title: String(msg.title[0]).trim(),
      authors,
      journal: String(msg['container-title']?.[0] ?? 'Unknown Journal'),
      volume: msg.volume ? String(msg.volume) : null,
      articleNumber: msg['article-number'] ? String(msg['article-number']) : msg.page ? String(msg.page) : null,
      year,
      publishedDate,
      url: `https://doi.org/${doi}`,
      license: shortLicense,
      abstractIfPermitted: oaAbstract,
      preprintLinks: item.preprintLinks,
      systems: item.systems,
      keywords: item.keywords,
      source: 'Crossref + OpenAlex',
      verifiedAt: nowIso.slice(0, 10),
      citations: {
        crossref: { count: crCount, syncedAt: nowIso },
        openalex: {
          workId: oaWorkId,
          total: oaTotal,
          independent: oaIndependentCount,
          self: oaTotal !== null ? oaSelfCount : null,
          syncedAt: nowIso,
        },
      },
    });
  }

  // Deduplicate publications by normalized DOI
  const dedupedPubs = deduplicateByDoi(publications);

  // Rank citing works against combined seed target metadata
  const rawCiters = Array.from(allCitingMap.entries()).map(([id, entry]) => {
    const cw = entry.raw;
    const cwDoi = normalizeDoi(cw.doi);
    const authors: string[] = (cw.authorships ?? []).map((au: any) => au.author?.display_name ?? '').filter(Boolean);
    const affSet = new Set<string>();
    const countrySet = new Set<string>();
    const instByCountryMap = new Map<string, Set<string>>();
    for (const au of cw.authorships ?? []) {
      const auCountries: string[] = (au.countries ?? [])
        .filter((c: unknown): c is string => typeof c === 'string' && c.length === 2)
        .map((c: string) => c.toUpperCase());
      for (const c of auCountries) {
        countrySet.add(c);
      }
      for (const inst of au.institutions ?? []) {
        if (!inst?.display_name) continue;
        affSet.add(inst.display_name);
        const instCc =
          typeof inst.country_code === 'string' && inst.country_code.length === 2
            ? inst.country_code.toUpperCase()
            : auCountries.length === 1
              ? auCountries[0]
              : null;
        if (instCc) {
          countrySet.add(instCc);
          const s = instByCountryMap.get(instCc) ?? new Set<string>();
          s.add(inst.display_name);
          instByCountryMap.set(instCc, s);
        }
      }
    }
    const institutionsByCountry: Record<string, string[]> = {};
    for (const [cc, insts] of instByCountryMap.entries()) {
      institutionsByCountry[cc] = Array.from(insts).sort();
    }
    const topics: string[] = (cw.concepts ?? cw.topics ?? [])
      .slice(0, 8)
      .map((t: any) => t?.display_name ?? '')
      .filter(Boolean);
    const isSelf =
      (cwDoi !== null && seedDoiSet.has(cwDoi)) ||
      (authors.some((n) => n.toLowerCase().includes('adhikary')) &&
        authors.some((n) => n.toLowerCase().includes('biswas')));

    return {
      id: id.split('/').pop() ?? id,
      doi: cwDoi,
      title: String(cw.title || 'Untitled'),
      authors,
      year: typeof cw.publication_year === 'number' ? cw.publication_year : null,
      venue: cw.primary_location?.source?.display_name ?? null,
      affiliations: Array.from(affSet).sort(),
      countries: Array.from(countrySet).sort(),
      institutionsByCountry,
      citedDois: Array.from(entry.citedDois).sort(),
      isSelfCitation: isSelf,
      abstractIfPermitted: reconstructOpenAlexAbstract(cw.abstract_inverted_index),
      topics,
      url: cwDoi ? `https://doi.org/${cwDoi}` : (typeof cw.id === 'string' ? cw.id : null),
    };
  });

  const combinedTitle = dedupedPubs.map((p) => p.title).join(' ');
  const combinedKeywords = Array.from(new Set(dedupedPubs.flatMap((p) => p.keywords)));
  const ranked = rankCitingWorks(
    combinedTitle,
    combinedKeywords,
    Math.min(...dedupedPubs.map((p) => p.year)),
    rawCiters.map((r) => ({
      id: r.id,
      doi: r.doi,
      title: r.title,
      abstractIfPermitted: r.abstractIfPermitted,
      topics: r.topics,
      year: r.year,
    }))
  );
  const rankMap = new Map(ranked.map((r) => [r.id, r]));

  const citingWorks: CitingWork[] = rawCiters
    .map((r) => {
      const rk = rankMap.get(r.id)!;
      return {
        id: r.id,
        doi: r.doi,
        title: r.title,
        authors: r.authors,
        year: r.year,
        venue: r.venue,
        affiliations: r.affiliations,
        countries: r.countries,
        institutionsByCountry: r.institutionsByCountry,
        citedPublicationDois: r.citedDois,
        isSelfCitation: r.isSelfCitation,
        relevanceScore: rk.relevanceScore,
        confidence: rk.confidence,
        rankingVersion: RANKING_VERSION,
        evidence: rk.evidence,
        url: r.url,
      };
    })
    .sort((a, b) => b.relevanceScore - a.relevanceScore || (a.doi ?? a.id).localeCompare(b.doi ?? b.id));

  const pubMap = new Map(dedupedPubs.map((p) => [p.doi, p]));
  const edges = citingWorks.flatMap((cw) =>
    cw.citedPublicationDois.map((targetDoi) => {
      const target = pubMap.get(targetDoi);
      return {
        sourceId: cw.id,
        sourceLabel: `${cw.venue ?? 'Work'} (${cw.year ?? 'n.d.'})`,
        targetDoi,
        targetLabel: target ? `${target.journal} (${target.year})` : targetDoi,
        isSelfCitation: cw.isSelfCitation,
      };
    })
  );

  // Geography aggregation
  const countryAgg = new Map<string, { count: number; institutions: Set<string> }>();
  let unknownAffiliationWorks = 0;
  for (const cw of citingWorks) {
    if (cw.countries.length === 0) {
      unknownAffiliationWorks += 1;
      continue;
    }
    for (const code of cw.countries) {
      const cur = countryAgg.get(code) ?? { count: 0, institutions: new Set<string>() };
      cur.count += 1;
      for (const aff of cw.institutionsByCountry[code] ?? []) cur.institutions.add(aff);
      countryAgg.set(code, cur);
    }
  }

  const countries = Array.from(countryAgg.entries())
    .map(([code, val]) => ({
      code,
      name: COUNTRY_NAMES[code] ?? code,
      count: val.count,
      institutions: Array.from(val.institutions).slice(0, 6),
    }))
    .sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));

  const pubsDataset = PublicationsDatasetSchema.parse({
    generatedAt: nowIso,
    ownerOrcid: seed.ownerOrcid,
    publications: dedupedPubs,
  });

  const citationsDataset = CitationsDatasetSchema.parse({
    generatedAt: nowIso,
    rankingVersion: RANKING_VERSION,
    citingWorks,
    edges,
    geography: {
      totalDistinctWorks: citingWorks.length,
      unknownAffiliationWorks,
      countries,
      denominatorNote:
        'Distinct citing works per country from OpenAlex recorded affiliations. Multi-country co-authored works count once per represented country; unknown affiliations are counted separately.',
    },
  });

  // Poll ORCID for any unapproved new works -> staging ONLY (never auto-published)
  let pendingWorks: Array<{ doi: string; title: string; year: string | null }> = [];
  try {
    const orcidPayload: any = await deps.fetchJson(
      `https://pub.orcid.org/v3.0/${seed.ownerOrcid}/works`,
      { Accept: 'application/json', 'User-Agent': `mailto:${mailto}` }
    );
    for (const grp of orcidPayload?.group ?? []) {
      const ws = grp['work-summary']?.[0];
      const extIds = ws?.['external-ids']?.['external-id'] ?? [];
      const doiEntry = extIds.find((e: any) => String(e['external-id-type']).toLowerCase() === 'doi');
      const norm = normalizeDoi(doiEntry?.['external-id-value']);
      if (norm && !seedDoiSet.has(norm)) {
        pendingWorks.push({
          doi: norm,
          title: ws?.title?.title?.value ?? 'Untitled ORCID work',
          year: ws?.['publication-date']?.year?.value ?? null,
        });
      }
    }
  } catch {
    // Non-fatal ORCID staging poll failure; approved seed sync remains intact
  }

  // Atomic swaps only after full Zod validation passes
  await atomicWriteJson(path.join(rootDir, 'src/data/publications.json'), pubsDataset);
  await atomicWriteJson(path.join(rootDir, 'src/data/citations.json'), citationsDataset);
  await atomicWriteJson(path.join(rootDir, 'staging/pending-works.json'), {
    checkedAt: nowIso,
    ownerOrcid: seed.ownerOrcid,
    pendingApproval: pendingWorks,
  });

  return {
    ok: true,
    publicationsCount: pubsDataset.publications.length,
    citingCount: citationsDataset.citingWorks.length,
    pendingOrcidCount: pendingWorks.length,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runAcademicSync()
    .then((res) => {
      console.log('Academic sync complete:', JSON.stringify(res));
    })
    .catch((err) => {
      console.error('Academic sync failed (existing snapshot preserved):', err);
      process.exit(1);
    });
}
