import { describe, it, expect } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { normalizeDoi, deduplicateByDoi } from '../../scripts/lib/doi';
import { rankCitingWorks } from '../../scripts/lib/tfidf';
import { runAcademicSync } from '../../scripts/sync-academics';
import { CitationCountSchema } from '../../src/schemas/academics';

describe('DOI normalization and deduplication', () => {
  it('normalizes uppercase, URLs, and prefixes', () => {
    expect(normalizeDoi('https://doi.org/10.1016/J.CHPHI.2024.100609')).toBe('10.1016/j.chphi.2024.100609');
    expect(normalizeDoi('doi: 10.1063/5.0311674 ')).toBe('10.1063/5.0311674');
    expect(normalizeDoi('')).toBeNull();
  });

  it('deduplicates records sharing a normalized DOI', () => {
    const out = deduplicateByDoi([
      { doi: 'https://doi.org/10.1063/5.0311674', title: 'A' },
      { doi: '10.1063/5.0311674', title: 'B' },
    ]);
    expect(out).toHaveLength(1);
    expect(out[0].title).toBe('A');
  });
});

describe('Schema null vs zero semantics', () => {
  it('accepts null and 0 distinctly without coercion', () => {
    expect(CitationCountSchema.parse(null)).toBeNull();
    expect(CitationCountSchema.parse(0)).toBe(0);
    expect(() => CitationCountSchema.parse(-1)).toThrow();
  });
});

describe('Deterministic TF-IDF citation ranking', () => {
  it('ranks relevant works deterministically and flags missing abstracts as low confidence when topic overlap is low', () => {
    const ranked = rankCitingWorks(
      'Why does urea not alter the vibrational spectroscopic signatures of water?',
      ['urea', 'water', 'vibrational spectroscopy', 'hydrogen bond'],
      2024,
      [
        {
          id: 'w1',
          doi: '10.1000/b',
          title: 'Two-Dimensional IR Spectroscopy of Aqueous Hydrogen Bonds',
          abstractIfPermitted: 'We investigate urea water vibrational spectroscopy and hydrogen bond dynamics.',
          topics: ['Vibrational spectroscopy', 'Hydrogen bond'],
          year: 2026,
        },
        {
          id: 'w2',
          doi: '10.1000/a',
          title: 'Unrelated Polymer Coating Study',
          abstractIfPermitted: null,
          topics: ['Polymers'],
          year: 2025,
        },
      ]
    );
    expect(ranked[0].id).toBe('w1');
    expect(ranked[0].confidence).toBe('high');
    expect(ranked[1].confidence).toBe('low');
    expect(ranked[1].evidence).toContain('abstract unavailable');
  });

  it('uses stable DOI ascending tie-break when scores and years match', () => {
    const ranked = rankCitingWorks('Water', ['water'], 2024, [
      { id: 'b', doi: '10.1000/z', title: 'Study of X', abstractIfPermitted: null, topics: [], year: 2025 },
      { id: 'a', doi: '10.1000/a', title: 'Study of X', abstractIfPermitted: null, topics: [], year: 2025 },
    ]);
    expect(ranked.map((r) => r.id)).toEqual(['a', 'b']);
  });
});

describe('Academic sync failure recovery & atomic snapshot retention', () => {
  async function makeTempWorkspace() {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'pa-sync-test-'));
    await fs.mkdir(path.join(dir, 'src/data'), { recursive: true });
    await fs.writeFile(
      path.join(dir, 'src/data/publications-seed.json'),
      JSON.stringify({
        ownerOrcid: '0000-0001-8429-3266',
        publications: [
          { doi: '10.1016/j.chphi.2024.100609', slug: 'p2024', systems: ['urea'], keywords: ['urea'], preprintLinks: [], approved: true },
        ],
      })
    );
    const sentinel = { sentinel: 'last-good-snapshot' };
    await fs.writeFile(path.join(dir, 'src/data/publications.json'), JSON.stringify(sentinel));
    await fs.writeFile(path.join(dir, 'src/data/citations.json'), JSON.stringify(sentinel));
    return dir;
  }

  it('preserves last-good snapshot on HTTP 429 rate-limit or HTTP 500 outage', async () => {
    const dir = await makeTempWorkspace();
    await expect(
      runAcademicSync({
        rootDir: dir,
        deps: {
          fetchJson: async () => {
            throw new Error('HTTP 429 rate limited');
          },
        },
      })
    ).rejects.toThrow();

    const retained = JSON.parse(await fs.readFile(path.join(dir, 'src/data/publications.json'), 'utf-8'));
    expect(retained.sentinel).toBe('last-good-snapshot');
  });

  it('preserves last-good snapshot on malformed Crossref/OpenAlex payload', async () => {
    const dir = await makeTempWorkspace();
    await expect(
      runAcademicSync({
        rootDir: dir,
        deps: {
          fetchJson: async () => ({ unexpected: true }),
        },
      })
    ).rejects.toThrow(/Malformed/);

    const retained = JSON.parse(await fs.readFile(path.join(dir, 'src/data/citations.json'), 'utf-8'));
    expect(retained.sentinel).toBe('last-good-snapshot');
  });

  it('routes unapproved ORCID works to staging/pending-works.json and separates self-citations', async () => {
    const dir = await makeTempWorkspace();
    const res = await runAcademicSync({
      rootDir: dir,
      nowIso: '2026-11-27T00:00:00.000Z',
      deps: {
        fetchJson: async (url) => {
          if (url.includes('api.crossref.org')) {
            return {
              message: {
                title: ['Why does urea not alter water?'],
                author: [{ given: 'Pankaj', family: 'Adhikary' }],
                'container-title': ['Chemical Physics Impact'],
                issued: { 'date-parts': [[2024, 6]] },
                'is-referenced-by-count': 2,
              },
            };
          }
          if (url.includes('works/https://doi.org')) {
            return { id: 'https://openalex.org/W4394987403', cited_by_count: 2 };
          }
          if (url.includes('filter=cites:')) {
            return {
              results: [
                {
                  id: 'https://openalex.org/W1',
                  doi: 'https://doi.org/10.1021/ext',
                  title: 'External Urea Study',
                  publication_year: 2025,
                  authorships: [{ author: { display_name: 'Jane Doe' }, countries: ['US', 'KR'], institutions: [{ display_name: 'USC' }] }],
                },
                {
                  id: 'https://openalex.org/W2',
                  doi: 'https://doi.org/10.1063/5.0311674',
                  title: 'Self Follow-up',
                  publication_year: 2026,
                  authorships: [
                    { author: { display_name: 'Pankaj Adhikary' }, countries: ['IN'], institutions: [{ display_name: 'IIT Tirupati' }] },
                    { author: { display_name: 'Rajib Biswas' }, countries: ['IN'], institutions: [] },
                  ],
                },
              ],
            };
          }
          if (url.includes('pub.orcid.org')) {
            return {
              group: [
                {
                  'work-summary': [
                    {
                      title: { title: { value: 'New Unapproved Paper' } },
                      'publication-date': { year: { value: '2027' } },
                      'external-ids': { 'external-id': [{ 'external-id-type': 'doi', 'external-id-value': '10.9999/unapproved' }] },
                    },
                  ],
                },
              ],
            };
          }
          throw new Error('Unexpected URL ' + url);
        },
      },
    });

    expect(res.publicationsCount).toBe(1);
    expect(res.citingCount).toBe(2);
    expect(res.pendingOrcidCount).toBe(1);

    const pubs = JSON.parse(await fs.readFile(path.join(dir, 'src/data/publications.json'), 'utf-8'));
    expect(pubs.publications[0].citations.openalex.independent).toBe(1);
    expect(pubs.publications[0].citations.openalex.self).toBe(1);

    const pending = JSON.parse(await fs.readFile(path.join(dir, 'staging/pending-works.json'), 'utf-8'));
    expect(pending.pendingApproval[0].doi).toBe('10.9999/unapproved');
  });

  it('prefers Creative Commons license over publisher TDM URL and maps multi-country institutions strictly to their own country_code', async () => {
    const dir = await makeTempWorkspace();
    await runAcademicSync({
      rootDir: dir,
      nowIso: '2026-11-27T00:00:00.000Z',
      deps: {
        fetchJson: async (url) => {
          if (url.includes('api.crossref.org')) {
            return {
              message: {
                title: ['Why does urea not alter water?'],
                author: [{ given: 'Pankaj', family: 'Adhikary' }],
                'container-title': ['Chemical Physics Impact'],
                issued: { 'date-parts': [[2024, 6]] },
                'is-referenced-by-count': 1,
                license: [
                  { URL: 'https://www.elsevier.com/tdm/userlicense/1.0/' },
                  { URL: 'http://creativecommons.org/licenses/by-nc/4.0/' },
                ],
              },
            };
          }
          if (url.includes('works/https://doi.org')) {
            return { id: 'https://openalex.org/W4394987403', cited_by_count: 1 };
          }
          if (url.includes('filter=cites:')) {
            return {
              results: [
                {
                  id: 'https://openalex.org/W_MULTI',
                  doi: 'https://doi.org/10.1021/multi',
                  title: 'Multi-Country Study',
                  publication_year: 2026,
                  authorships: [
                    {
                      author: { display_name: 'Author KR' },
                      countries: ['KR'],
                      institutions: [{ display_name: 'Korea University', country_code: 'KR' }],
                    },
                    {
                      author: { display_name: 'Author US' },
                      countries: ['US'],
                      institutions: [{ display_name: 'UT Austin', country_code: 'US' }],
                    },
                  ],
                },
              ],
            };
          }
          if (url.includes('pub.orcid.org')) {
            return { group: [] };
          }
          throw new Error('Unexpected URL ' + url);
        },
      },
    });

    const pubs = JSON.parse(await fs.readFile(path.join(dir, 'src/data/publications.json'), 'utf-8'));
    expect(pubs.publications[0].license).toBe('CC BY-NC 4.0');

    const cites = JSON.parse(await fs.readFile(path.join(dir, 'src/data/citations.json'), 'utf-8'));
    const kr = cites.geography.countries.find((c: any) => c.code === 'KR');
    const us = cites.geography.countries.find((c: any) => c.code === 'US');
    expect(kr.institutions).toEqual(['Korea University']);
    expect(us.institutions).toEqual(['UT Austin']);
  });
});
