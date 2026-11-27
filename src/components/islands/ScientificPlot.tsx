import { useEffect, useRef, useState } from 'react';

export interface PlotSeries {
  name: string;
  x: number[];
  y: number[];
}

export interface ScientificPlotProps {
  title: string;
  xLabel: string;
  yLabel: string;
  provenance?: string;
  series?: PlotSeries[];
}

export default function ScientificPlot({ title, xLabel, yLabel, provenance, series }: ScientificPlotProps) {
  const [activated, setActivated] = useState(false);
  const plotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!activated || !series || series.length === 0 || !plotRef.current) return;
    let cancelled = false;

    async function mountPlotly() {
      const Plotly = (await import('plotly.js-basic-dist-min')).default;
      if (cancelled || !plotRef.current) return;
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      Plotly.newPlot(
        plotRef.current,
        series!.map((s) => ({
          x: s.x,
          y: s.y,
          name: s.name,
          type: 'scatter',
          mode: 'lines',
        })),
        {
          title: { text: title },
          xaxis: { title: { text: xLabel } },
          yaxis: { title: { text: yLabel } },
          paper_bgcolor: isDark ? '#14243D' : '#FFFFFF',
          plot_bgcolor: isDark ? '#0E1A2B' : '#FFFDF9',
          font: { color: isDark ? '#F8F5EE' : '#14243D' },
          margin: { t: 44, r: 20, b: 48, l: 56 },
        },
        { responsive: true, displaylogo: false }
      );
    }

    mountPlotly();
    return () => {
      cancelled = true;
    };
  }, [activated, series, title, xLabel, yLabel]);

  if (!series || series.length === 0) {
    return (
      <div className="editorial-card p-5">
        <p className="eyebrow">Interactive Scientific Figure</p>
        <h3 className="font-display text-xl font-bold text-ink mt-1">{title}</h3>
        <p className="text-sm text-ink-muted mt-2 mb-0">
          Approved published dataset forthcoming. Zero synthetic or fabricated curves are generated.
        </p>
      </div>
    );
  }

  return (
    <div className="editorial-card p-5 flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-xl font-bold text-ink">{title}</h3>
        {provenance && <span className="tag-chip">{provenance}</span>}
      </div>
      {!activated ? (
        <button
          type="button"
          onClick={() => setActivated(true)}
          className="self-start px-3 py-1.5 rounded text-xs font-semibold bg-ink text-[var(--text-on-navy)] cursor-pointer"
        >
          Load Interactive Plotly Figure
        </button>
      ) : (
        <div ref={plotRef} className="w-full h-[300px]" />
      )}
      <details className="text-xs">
        <summary className="cursor-pointer font-mono text-gold-text">Accessible Data Table ({series[0].x.length} points)</summary>
        <div className="overflow-x-auto mt-2 border border-border-soft rounded">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-subtle">
                <th className="p-2">{xLabel}</th>
                {series.map((s) => <th key={s.name} className="p-2">{s.name} ({yLabel})</th>)}
              </tr>
            </thead>
            <tbody>
              {series[0].x.slice(0, 20).map((xv, i) => (
                <tr key={i} className="border-t border-border-soft">
                  <td className="p-2 font-mono">{xv}</td>
                  {series.map((s) => <td key={s.name} className="p-2 font-mono">{s.y[i]}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
