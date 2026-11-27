import { useEffect, useState } from 'react';
import { researchSearchAdapter, type ResearchQueryResult, type ResearchSearchCategory } from '../../lib/search/adapter';
import type { Locale } from '../../i18n/utils';

export interface SearchPanelProps {
  locale: Locale;
  placeholder: string;
  allLabel: string;
  noResultsLabel: string;
  disclosureLabel: string;
}

const CATEGORIES: Array<{ id: ResearchSearchCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'research', label: 'Research' },
  { id: 'publication', label: 'Publications' },
  { id: 'software', label: 'Software' },
  { id: 'teaching', label: 'Teaching' },
  { id: 'blog', label: 'Blog' },
];

export default function SearchPanel({
  locale,
  placeholder,
  allLabel,
  noResultsLabel,
  disclosureLabel,
}: SearchPanelProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ResearchSearchCategory>('all');
  const [results, setResults] = useState<ResearchQueryResult[]>([]);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get('q');
    if (q) setQuery(q);
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!query.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }
    const timer = window.setTimeout(async () => {
      const hits = await researchSearchAdapter.query({ query, locale, category, limit: 20 });
      if (!cancelled) {
        setResults(hits);
        setSearched(true);
      }
    }, 120);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, locale, category]);

  return (
    <div className="flex flex-col gap-4">
      <div className="editorial-card p-4 flex flex-col gap-3">
        <label htmlFor="research-search-input" className="sr-only">{placeholder}</label>
        <input
          id="research-search-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full px-3.5 py-2.5 rounded border border-border-strong bg-canvas text-ink text-base"
        />

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`px-3 py-1 rounded text-xs font-mono border cursor-pointer ${
                category === c.id
                  ? 'bg-ink text-[var(--text-on-navy)] border-ink'
                  : 'bg-subtle text-ink-muted border-border-soft'
              }`}
            >
              {c.id === 'all' ? allLabel : c.label}
            </button>
          ))}
        </div>

        <p className="font-mono text-xs text-ink-muted m-0">{disclosureLabel}</p>
      </div>

      {searched && results.length === 0 && (
        <div className="editorial-card p-5 text-sm text-ink-muted">{noResultsLabel}</div>
      )}

      {results.length > 0 && (
        <ul className="list-none p-0 m-0 grid gap-3">
          {results.map((r) => (
            <li key={r.id} className="editorial-card p-4">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span className="tag-chip">{r.category}</span>
                {r.doi && <span className="font-mono text-xs text-ink-muted">DOI: {r.doi}</span>}
                <span className="font-mono text-[11px] text-gold-text ml-auto">{r.source}</span>
              </div>
              <a href={r.url} className="font-display text-xl font-bold text-ink hover:text-gold-text no-underline">
                {r.title}
              </a>
              <p className="text-sm text-ink-muted mt-1 mb-0">{r.snippet}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
