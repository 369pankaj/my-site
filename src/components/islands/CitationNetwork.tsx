import { useEffect, useRef, useState } from 'react';

export interface CitationEdgeItem {
  sourceId: string;
  sourceLabel: string;
  targetDoi: string;
  targetLabel: string;
  isSelfCitation: boolean;
}

export interface CitationNetworkProps {
  edges: CitationEdgeItem[];
  title: string;
  viewTableLabel: string;
  viewGraphLabel: string;
}

export default function CitationNetwork({ edges, title, viewTableLabel, viewGraphLabel }: CitationNetworkProps) {
  const [showTable, setShowTable] = useState(false);
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (showTable || !hostRef.current || edges.length === 0) return;
    let cyInstance: any = null;
    let cancelled = false;

    async function renderGraph() {
      const cytoscapeModule = await import('cytoscape');
      if (cancelled || !hostRef.current) return;
      const cytoscape = cytoscapeModule.default;

      const nodeMap = new Map<string, { id: string; label: string; kind: 'cited' | 'citing' | 'self' }>();
      for (const e of edges) {
        nodeMap.set(`target:${e.targetDoi}`, { id: `target:${e.targetDoi}`, label: e.targetLabel, kind: 'cited' });
        nodeMap.set(`src:${e.sourceId}`, {
          id: `src:${e.sourceId}`,
          label: e.sourceLabel,
          kind: e.isSelfCitation ? 'self' : 'citing',
        });
      }

      const elements = [
        ...Array.from(nodeMap.values()).map((n) => ({ data: { id: n.id, label: n.label, kind: n.kind } })),
        ...edges.map((e, i) => ({
          data: {
            id: `edge-${i}`,
            source: `src:${e.sourceId}`,
            target: `target:${e.targetDoi}`,
            self: e.isSelfCitation ? 'yes' : 'no',
          },
        })),
      ];

      cyInstance = cytoscape({
        container: hostRef.current,
        elements,
        style: [
          {
            selector: 'node',
            style: {
              label: 'data(label)',
              'font-size': '10px',
              'text-wrap': 'wrap',
              'text-max-width': '110px',
              'text-valign': 'center',
              'text-halign': 'center',
              width: 118,
              height: 40,
              shape: 'round-rectangle',
              'background-color': '#EFEAE0',
              color: '#14243D',
              'border-width': 1,
              'border-color': '#C5B9A3',
            },
          },
          {
            selector: 'node[kind = "cited"]',
            style: {
              'background-color': '#14243D',
              color: '#F8F5EE',
              'font-weight': 'bold',
            },
          },
          {
            selector: 'node[kind = "self"]',
            style: {
              'background-color': '#F5EBD6',
              color: '#6B4F14',
              'border-color': '#B39A63',
            },
          },
          {
            selector: 'edge',
            style: {
              width: 2,
              'line-color': '#B39A63',
              'target-arrow-color': '#B39A63',
              'target-arrow-shape': 'triangle',
              'curve-style': 'bezier',
            },
          },
          {
            selector: 'edge[self = "yes"]',
            style: {
              'line-style': 'dashed',
              'line-color': '#515C6A',
              'target-arrow-color': '#515C6A',
            },
          },
        ],
        layout: { name: 'breadthfirst', directed: true, padding: 14 },
        userZoomingEnabled: false,
      });
    }

    renderGraph();
    return () => {
      cancelled = true;
      try { cyInstance?.destroy?.(); } catch { /* noop */ }
    };
  }, [edges, showTable]);

  return (
    <div className="editorial-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <p className="eyebrow">Directed Citing → Cited Edges</p>
          <h3 className="font-display text-xl font-bold text-ink">{title}</h3>
        </div>
        <button
          type="button"
          onClick={() => setShowTable((s) => !s)}
          className="px-3 py-1.5 rounded text-xs font-semibold border border-border-strong bg-surface text-ink cursor-pointer hover:bg-subtle"
        >
          {showTable ? viewGraphLabel : viewTableLabel}
        </button>
      </div>

      {edges.length === 0 ? (
        <p className="font-mono text-xs text-ink-muted">No citing edges recorded yet for this work.</p>
      ) : showTable ? (
        <div className="overflow-x-auto border border-border-soft rounded">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-subtle font-mono text-xs uppercase">
                <th className="p-2.5 border-b border-border-soft">Citing Work</th>
                <th className="p-2.5 border-b border-border-soft">Relation</th>
                <th className="p-2.5 border-b border-border-soft">Cited Work</th>
              </tr>
            </thead>
            <tbody>
              {edges.map((e, i) => (
                <tr key={`${e.sourceId}-${i}`} className="border-b border-border-soft last:border-b-0">
                  <td className="p-2.5">{e.sourceLabel}</td>
                  <td className="p-2.5 font-mono text-xs">{e.isSelfCitation ? 'Self-citation' : 'Independent'}</td>
                  <td className="p-2.5">{e.targetLabel}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          ref={hostRef}
          className="w-full h-[250px] rounded border border-border-soft bg-elevated"
          role="img"
          aria-label={`Directed citation graph with ${edges.length} edges`}
        />
      )}
    </div>
  );
}
