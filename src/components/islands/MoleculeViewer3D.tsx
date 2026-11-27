import { useEffect, useRef, useState } from 'react';
import { webglManager } from '../../lib/webgl-manager';

export interface MoleculeViewer3DProps {
  moleculeFile: string;
  label: string;
  provenance: string;
  format: 'sdf' | 'pdb';
}

export default function MoleculeViewer3D({ moleculeFile, label, provenance, format }: MoleculeViewer3DProps) {
  const [activated, setActivated] = useState(false);
  const [styleMode, setStyleMode] = useState<'stick' | 'sphere' | 'cartoon'>(format === 'pdb' ? 'cartoon' : 'stick');
  const [error, setError] = useState<string | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<any>(null);

  useEffect(() => {
    if (!activated || !hostRef.current) return;
    let disposed = false;

    async function mountViewer() {
      try {
        const $3Dmol = await import('3dmol');
        if (disposed || !hostRef.current) return;

        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const bg = isDark ? '#0E1A2B' : '#FFFDF9';

        webglManager.acquire({
          id: `3dmol-${moleculeFile}`,
          pauseOrDispose: () => {
            disposed = true;
            try { viewerRef.current?.clear?.(); } catch { /* noop */ }
            if (hostRef.current) hostRef.current.innerHTML = '';
            setActivated(false);
          },
        });

        hostRef.current.innerHTML = '';
        const viewer = $3Dmol.createViewer(hostRef.current, { backgroundColor: bg });
        viewerRef.current = viewer;

        const res = await fetch(moleculeFile);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const text = await res.text();
        if (disposed) return;

        viewer.addModel(text, format);
        applyStyle(viewer, styleMode, format);
        viewer.zoomTo();
        viewer.render();
      } catch (err: any) {
        setError(err?.message || 'Unable to initialize 3Dmol WebGL viewer.');
      }
    }

    mountViewer();
    return () => {
      disposed = true;
      webglManager.release(`3dmol-${moleculeFile}`);
    };
  }, [activated, moleculeFile, format]);

  useEffect(() => {
    if (viewerRef.current && activated) {
      applyStyle(viewerRef.current, styleMode, format);
      viewerRef.current.render();
    }
  }, [styleMode, activated, format]);

  return (
    <div className="editorial-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <h3 className="font-display text-lg font-bold text-ink">{label}</h3>
        <span className="tag-chip">{provenance}</span>
      </div>

      {!activated ? (
        <div className="rounded-md border border-dashed border-gold-line bg-subtle p-6 text-center flex flex-col items-center justify-center gap-3 min-h-[240px]">
          <p className="font-mono text-xs text-ink-muted max-w-sm">
            Illustrative public coordinates ({provenance}). Zero 3Dmol WebGL JavaScript is downloaded until activated.
          </p>
          <button
            type="button"
            onClick={() => { setError(null); setActivated(true); }}
            className="px-4 py-2 rounded text-xs font-semibold bg-ink text-[var(--text-on-navy)] cursor-pointer hover:opacity-90"
          >
            Activate Interactive 3D Viewer
          </button>
        </div>
      ) : (
        <div>
          {error ? (
            <div className="p-4 rounded border border-border-strong bg-subtle font-mono text-xs text-ink">
              WebGL / 3Dmol fallback: {error}
            </div>
          ) : (
            <div ref={hostRef} className="relative w-full h-[280px] rounded border border-border-soft overflow-hidden" />
          )}
          <div className="flex flex-wrap gap-2 mt-3">
            {(['stick', 'sphere', ...(format === 'pdb' ? ['cartoon'] : [])] as Array<'stick' | 'sphere' | 'cartoon'>).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setStyleMode(m)}
                className={`px-2.5 py-1 rounded text-xs font-mono border cursor-pointer ${
                  styleMode === m ? 'bg-ink text-[var(--text-on-navy)] border-ink' : 'bg-canvas text-ink-muted border-border-strong'
                }`}
              >
                {m}
              </button>
            ))}
            <button
              type="button"
              onClick={() => viewerRef.current?.zoomTo()}
              className="px-2.5 py-1 rounded text-xs font-mono border border-border-strong bg-surface text-ink cursor-pointer"
            >
              Reset View
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function applyStyle(viewer: any, mode: 'stick' | 'sphere' | 'cartoon', format: 'sdf' | 'pdb') {
  viewer.setStyle({}, {});
  if (mode === 'cartoon' && format === 'pdb') {
    viewer.setStyle({}, { cartoon: { color: '#B39A63' } });
  } else if (mode === 'sphere') {
    viewer.setStyle({}, { sphere: { scale: 0.35 } });
  } else {
    viewer.setStyle({}, { stick: { radius: 0.16 }, sphere: { scale: 0.25 } });
  }
}
