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

// Simplified regional coordinates on an equirectangular 360x180 SVG canvas
const COORDS: Record<string, [number, number]> = {
  US: [82, 62],
  CA: [82, 42],
  GB: [176, 44],
  DE: [190, 46],
  FR: [182, 50],
  CH: [188, 51],
  IN: [258, 78],
  KR: [306, 62],
  JP: [318, 62],
  CN: [286, 64],
  AU: [312, 128],
};

export default function CitationGeography({
  title,
  countries,
  totalDistinctWorks,
  unknownAffiliationWorks,
  denominatorNote,
}: CitationGeographyProps) {
  return (
    <div className="editorial-card p-5 flex flex-col gap-3">
      <div>
        <p className="eyebrow">OpenAlex Affiliation Geography</p>
        <h3 className="font-display text-xl font-bold text-ink">{title}</h3>
      </div>

      {/* Zero-API self-hosted SVG regional indicator map */}
      <svg viewBox="0 0 360 160" className="w-full h-auto rounded border border-border-soft bg-elevated" role="img" aria-label="Citing institution regional map">
        <g stroke="var(--border-subtle)" strokeWidth="0.6" fill="var(--bg-subtle)">
          {/* Stylized continental silhouettes (North America, South America, Eurasia/Africa, Australia) */}
          <path d="M 28 28 L 118 24 L 108 78 L 78 86 L 56 64 Z" />
          <path d="M 88 90 L 122 96 L 110 144 L 88 138 Z" />
          <path d="M 164 26 L 320 26 L 330 74 L 274 96 L 246 92 L 210 132 L 166 112 L 160 66 Z" />
          <path d="M 286 112 L 334 112 L 330 142 L 288 138 Z" />
        </g>
        {countries.map((c) => {
          const pt = COORDS[c.code];
          if (!pt) return null;
          const r = 4 + Math.min(8, c.count * 2);
          return (
            <g key={c.code}>
              <circle cx={pt[0]} cy={pt[1]} r={r} fill="var(--accent-gold-decorative)" fillOpacity="0.85" stroke="var(--text-primary)" strokeWidth="1" />
              <text x={pt[0]} y={pt[1] - r - 3} textAnchor="middle" fill="var(--text-primary)" fontSize="8" fontFamily="monospace" fontWeight="bold">
                {c.code} ({c.count})
              </text>
            </g>
          );
        })}
      </svg>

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
              countries.map((c) => (
                <tr key={c.code} className="border-b border-border-soft last:border-b-0">
                  <td className="p-2.5 font-mono text-xs">{c.code}</td>
                  <td className="p-2.5">{c.name}</td>
                  <td className="p-2.5 font-mono">{c.count}</td>
                  <td className="p-2.5 text-xs text-ink-muted">{c.institutions.join(', ') || '—'}</td>
                </tr>
              ))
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
