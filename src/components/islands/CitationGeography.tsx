import { useMemo, useState } from 'react';
import worldMap from '../../data/world-map-110m.json';

export interface CountryRow {
  code: string;
  name: string;
  count: number;
  institutions: string[];
}

export interface CitationGeographyProps {
  title: string;
  countries: CountryRow[];
  totalDistinctWorks: number;
  unknownAffiliationWorks: number;
  denominatorNote: string;
}

interface VectorCountry {
  code: string;
  name: string;
  d: string;
  cx: number;
  cy: number;
}

export default function CitationGeography({
  title,
  countries,
  totalDistinctWorks,
  unknownAffiliationWorks,
  denominatorNote,
}: CitationGeographyProps) {
  const [selectedCode, setSelectedCode] = useState<string | null>(null);

  const byCode = useMemo(() => {
    const m = new Map<string, CountryRow>();
    for (const c of countries) m.set(c.code.toUpperCase(), c);
    return m;
  }, [countries]);

  const vectorByCode = useMemo(() => {
    const m = new Map<string, VectorCountry>();
    for (const vc of worldMap.countries as VectorCountry[]) {
      m.set(vc.code.toUpperCase(), vc);
    }
    return m;
  }, []);

  const maxCount = useMemo(
    () => Math.max(1, ...countries.map((c) => c.count)),
    [countries]
  );

  const selected = selectedCode ? byCode.get(selectedCode) ?? null : null;

  return (
    <div id="citation-geography" className="editorial-card p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">OpenAlex Affiliation Geography</p>
          <h3 className="font-display text-2xl font-bold text-ink m-0">{title}</h3>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-ink-muted">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm border border-[var(--map-land-stroke)] bg-[var(--map-land)] inline-block" aria-hidden="true" />
            Uncited
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm border border-[var(--map-pin)] bg-[var(--map-highlight)] inline-block" aria-hidden="true" />
            Citing (1+)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm border border-[var(--map-pin)] bg-[var(--map-highlight-deep)] inline-block" aria-hidden="true" />
            Higher count
          </span>
        </div>
      </div>

      {/* Authentic Natural Earth 110m Cartographic Map (Natural Earth I projection, 0 external requests) */}
      <figure className="m-0">
        <div className="rounded-lg border border-border-soft bg-elevated p-2 sm:p-3 overflow-hidden">
          <svg
            viewBox={`0 0 ${worldMap.width} ${worldMap.height}`}
            className="w-full h-auto block"
            role="img"
            aria-label="World map showing countries of institutions citing this publication"
          >
            <defs>
              <radialGradient id="ne-ocean-grad" cx="50%" cy="46%" r="60%">
                <stop offset="0%" stopColor="var(--map-ocean)" />
                <stop offset="100%" stopColor="var(--map-ocean-edge)" />
              </radialGradient>
              <clipPath id="ne-globe-clip">
                <path d={worldMap.spherePath} />
              </clipPath>
            </defs>

            {/* Ocean sphere */}
            <path d={worldMap.spherePath} fill="url(#ne-ocean-grad)" />

            <g clipPath="url(#ne-globe-clip)">
              {/* Cartographic graticule */}
              <path
                d={worldMap.graticulePath}
                fill="none"
                stroke="var(--map-graticule)"
                strokeWidth="0.7"
              />
              <path
                d={worldMap.equatorPath}
                fill="none"
                stroke="var(--map-graticule)"
                strokeWidth="1"
                strokeDasharray="4 4"
              />

              {/* Landmasses & choropleth country fills */}
              {(worldMap.countries as VectorCountry[]).map((vc) => {
                const code = vc.code.toUpperCase();
                const hit = byCode.get(code);
                const isSelected = selectedCode === code;
                const isHigh = hit ? hit.count >= maxCount && maxCount > 1 : false;

                if (!hit) {
                  return (
                    <path
                      key={`${code}-${vc.name}`}
                      d={vc.d}
                      fill="var(--map-land)"
                      stroke="var(--map-land-stroke)"
                      strokeWidth="0.55"
                      strokeLinejoin="round"
                    >
                      <title>{vc.name}</title>
                    </path>
                  );
                }

                return (
                  <path
                    key={`${code}-${vc.name}`}
                    d={vc.d}
                    fill={isHigh || isSelected ? 'var(--map-highlight-deep)' : 'var(--map-highlight)'}
                    stroke="var(--map-pin)"
                    strokeWidth={isSelected ? '1.6' : '0.95'}
                    strokeLinejoin="round"
                    className="cursor-pointer transition-opacity hover:opacity-90"
                    onClick={() => setSelectedCode((prev) => (prev === code ? null : code))}
                  >
                    <title>
                      {`${hit.name} (${hit.code}): ${hit.count} citing ${hit.count === 1 ? 'work' : 'works'}${
                        hit.institutions.length ? ` — ${hit.institutions.join(', ')}` : ''
                      }`}
                    </title>
                  </path>
                );
              })}

              {/* Concentric city/country markers & crisp callout labels for citing countries */}
              {countries.map((c) => {
                const code = c.code.toUpperCase();
                const vc = vectorByCode.get(code);
                if (!vc) return null;
                const isSelected = selectedCode === code;
                const rCore = 4 + Math.min(4, c.count);
                const labelText = `${code} · ${c.count}`;
                const pillW = Math.max(46, labelText.length * 7.2 + 12);
                const pillY = Math.max(16, vc.cy - rCore - 22);

                return (
                  <g
                    key={`pin-${code}`}
                    className="cursor-pointer"
                    onClick={() => setSelectedCode((prev) => (prev === code ? null : code))}
                  >
                    <circle
                      cx={vc.cx}
                      cy={vc.cy}
                      r={rCore + 5}
                      fill="var(--map-pin)"
                      fillOpacity={isSelected ? 0.28 : 0.16}
                    />
                    <circle
                      cx={vc.cx}
                      cy={vc.cy}
                      r={rCore}
                      fill="var(--map-pin)"
                      stroke="var(--bg-surface)"
                      strokeWidth="1.5"
                    />
                    <rect
                      x={vc.cx - pillW / 2}
                      y={pillY}
                      width={pillW}
                      height="18"
                      rx="4"
                      fill="var(--bg-surface)"
                      fillOpacity="0.95"
                      stroke={isSelected ? 'var(--accent-gold-decorative)' : 'var(--border-strong)'}
                      strokeWidth={isSelected ? '1.4' : '0.9'}
                    />
                    <text
                      x={vc.cx}
                      y={pillY + 9.5}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="var(--text-primary)"
                      fontSize="10.5"
                      fontFamily="var(--font-mono)"
                      fontWeight="600"
                    >
                      {labelText}
                    </text>
                  </g>
                );
              })}
            </g>

            {/* Sphere outer rim */}
            <path
              d={worldMap.spherePath}
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth="1.1"
            />
          </svg>
        </div>
        <figcaption className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-ink-muted mt-2">
          <span>Click any highlighted country or marker to filter its recorded institutions below.</span>
          <span>Natural Earth 110m · Natural Earth I projection</span>
        </figcaption>
      </figure>

      {/* Interactive selection bar */}
      {selected && (
        <div className="p-3 rounded border border-gold-line bg-subtle flex flex-wrap items-center justify-between gap-2 text-xs">
          <div>
            <strong className="text-ink">{selected.name} ({selected.code})</strong>{' '}
            <span className="font-mono text-ink-muted">
              — {selected.count} citing {selected.count === 1 ? 'work' : 'works'}: {selected.institutions.join(', ') || 'Unspecified institution'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setSelectedCode(null)}
            className="px-2.5 py-1 rounded border border-border-strong bg-surface text-ink font-mono text-[11px] cursor-pointer hover:bg-canvas"
          >
            Show all
          </button>
        </div>
      )}

      <div className="overflow-x-auto border border-border-soft rounded">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="bg-subtle font-mono text-xs uppercase">
              <th className="p-2.5 border-b border-border-soft">ISO</th>
              <th className="p-2.5 border-b border-border-soft">Country</th>
              <th className="p-2.5 border-b border-border-soft">Works</th>
              <th className="p-2.5 border-b border-border-soft">Recorded Institutions</th>
            </tr>
          </thead>
          <tbody>
            {countries.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-2.5 font-mono text-xs text-ink-muted">No country affiliations recorded yet.</td>
              </tr>
            ) : (
              countries.map((c) => {
                const code = c.code.toUpperCase();
                const isSelected = selectedCode === code;
                return (
                  <tr
                    key={code}
                    onClick={() => setSelectedCode((prev) => (prev === code ? null : code))}
                    className={`border-b border-border-soft last:border-b-0 cursor-pointer transition-colors ${
                      isSelected ? 'bg-subtle' : 'hover:bg-subtle/50'
                    }`}
                  >
                    <td className="p-2.5 font-mono text-xs">{code}</td>
                    <td className="p-2.5 font-medium">{c.name}</td>
                    <td className="p-2.5 font-mono">{c.count}</td>
                    <td className="p-2.5 text-xs text-ink-muted">{c.institutions.join(', ') || '—'}</td>
                  </tr>
                );
              })
            )}
            <tr className="bg-subtle/60">
              <td className="p-2.5 font-mono text-xs">—</td>
              <td className="p-2.5 text-xs">Unknown Affiliation</td>
              <td className="p-2.5 font-mono text-xs">{unknownAffiliationWorks}</td>
              <td className="p-2.5 text-xs text-ink-muted">Distinct works checked: {totalDistinctWorks}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p className="font-mono text-[11px] text-ink-muted m-0">{denominatorNote}</p>
    </div>
  );
}
