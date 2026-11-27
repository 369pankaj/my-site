import { describe, it, expect, vi, afterEach } from 'vitest';
import { normalizeUnicode, LocalResearchSearchAdapter } from '../../src/lib/search/adapter';

describe('Unicode NFC normalization & non-generative search adapter', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('normalizes decomposed Unicode (NFD) to NFC and folds case', () => {
    // Decomposed Latin e + combining acute vs precomposed é
    expect(normalizeUnicode('Cafe\u0301  UREA ')).toBe('café  urea');
    // Bengali composed vs decomposed Nukta / vowel signs remain NFC-consistent
    const bnNfd = 'প্রকাশনা'.normalize('NFD');
    const bnNfc = 'প্রকাশনা'.normalize('NFC');
    expect(normalizeUnicode(bnNfd)).toBe(normalizeUnicode(bnNfc));
  });

  it('queries mocked fallback indexes across en, bn, and hi with category filtering and zero generative output', async () => {
    const mockDocs = {
      en: [
        {
          id: 'en:pub1',
          title: 'Urea Aggregation & Vibrational Spectroscopy',
          url: '/en/publications/urea-aggregation-spectral-signature-2026/',
          category: 'publication',
          text: 'KBFF and SPC/E water infrared spectral signature.',
          doi: '10.1063/5.0311674',
          locale: 'en',
        },
        {
          id: 'en:sw1',
          title: 'Hydrogen-Bond-Configurational-Analysis',
          url: '/en/software/hydrogen-bond-configurational-analysis/',
          category: 'software',
          text: 'Python toolkit for H-bond PMF analysis.',
          locale: 'en',
        },
      ],
      bn: [
        {
          id: 'bn:res1',
          title: 'ইউরিয়া ও জলীয় দ্রবণায়ন',
          url: '/bn/research/urea/',
          category: 'research',
          text: 'জলীয় ইউরিয়া ও কম্পন বর্ণালিবীক্ষণ গবেষণা।',
          locale: 'bn',
        },
      ],
      hi: [
        {
          id: 'hi:res1',
          title: 'यूरिया और जलीय विलायकन',
          url: '/hi/research/urea/',
          category: 'research',
          text: 'कंपन स्पेक्ट्रोस्कोपी और आणविक गतिकी।',
          locale: 'hi',
        },
      ],
    } as const;

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url.includes('search-fallback-en.json')) return new Response(JSON.stringify(mockDocs.en), { status: 200 });
        if (url.includes('search-fallback-bn.json')) return new Response(JSON.stringify(mockDocs.bn), { status: 200 });
        if (url.includes('search-fallback-hi.json')) return new Response(JSON.stringify(mockDocs.hi), { status: 200 });
        return new Response('Not Found', { status: 404 });
      })
    );

    const adapter = new LocalResearchSearchAdapter();
    expect(adapter.mode).toBe('non-generative');

    const enHits = await adapter.query({ query: '10.1063/5.0311674', locale: 'en', category: 'publication' });
    expect(enHits).toHaveLength(1);
    expect(enHits[0].source).toBe('nfc-fallback');
    expect(enHits[0].doi).toBe('10.1063/5.0311674');

    const bnHits = await adapter.query({ query: 'ইউরিয়া'.normalize('NFD'), locale: 'bn' });
    expect(bnHits).toHaveLength(1);
    expect(bnHits[0].url).toBe('/bn/research/urea/');

    const hiHits = await adapter.query({ query: 'स्पेक्ट्रोस्कोपी', locale: 'hi' });
    expect(hiHits).toHaveLength(1);
    expect(hiHits[0].url).toBe('/hi/research/urea/');
  });
});
