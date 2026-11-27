import { useEffect, useRef, useState } from 'react';
import { webglManager } from '../../lib/webgl-manager';

interface SceneDef {
  id: string;
  label: string;
  title: string;
  provenance: string;
  file: string;
  format: 'sdf' | 'pdb';
  fallbackSvg: string;
}

const SCENES: SceneDef[] = [
  {
    id: 'water',
    label: '1. Water',
    title: 'Water (H₂O)',
    provenance: 'PubChem CID 962 · ∠104.5°',
    file: '/data/molecules/water.sdf',
    format: 'sdf',
    fallbackSvg:
      '<svg viewBox="0 0 260 140" class="w-full max-w-[260px] h-[145px]" role="img" aria-label="Water molecule schematic"><line x1="130" y1="58" x2="92" y2="96" stroke="currentColor" stroke-width="3"/><line x1="130" y1="58" x2="168" y2="96" stroke="currentColor" stroke-width="3"/><circle cx="130" cy="58" r="13" fill="var(--mol-oxygen)"/><circle cx="92" cy="96" r="9" fill="var(--mol-hydrogen)"/><circle cx="168" cy="96" r="9" fill="var(--mol-hydrogen)"/></svg>',
  },
  {
    id: 'urea',
    label: '2. Urea–Water',
    title: 'Urea–Water (CH₄N₂O · H₂O)',
    provenance: 'PubChem CID 1176 + 962',
    file: '/data/molecules/urea.sdf',
    format: 'sdf',
    fallbackSvg:
      '<svg viewBox="0 0 260 140" class="w-full max-w-[260px] h-[145px]" role="img" aria-label="Urea planar structure schematic"><line x1="130" y1="74" x2="130" y2="36" stroke="currentColor" stroke-width="3"/><line x1="130" y1="74" x2="95" y2="98" stroke="currentColor" stroke-width="2.5"/><line x1="130" y1="74" x2="165" y2="98" stroke="currentColor" stroke-width="2.5"/><circle cx="130" cy="74" r="10" fill="var(--mol-carbon)"/><circle cx="130" cy="36" r="11" fill="var(--mol-oxygen)"/><circle cx="95" cy="98" r="10" fill="var(--mol-nitrogen)"/><circle cx="165" cy="98" r="10" fill="var(--mol-nitrogen)"/></svg>',
  },
  {
    id: 'tmao',
    label: '3. TMAO–Water',
    title: 'TMAO–Water ((CH₃)₃NO · H₂O)',
    provenance: 'PubChem CID 1145 + 962',
    file: '/data/molecules/tmao.sdf',
    format: 'sdf',
    fallbackSvg:
      '<svg viewBox="0 0 260 140" class="w-full max-w-[260px] h-[145px]" role="img" aria-label="TMAO tetrahedral schematic"><line x1="120" y1="70" x2="162" y2="52" stroke="currentColor" stroke-width="3"/><line x1="120" y1="70" x2="86" y2="50" stroke="currentColor" stroke-width="2.5"/><line x1="120" y1="70" x2="90" y2="102" stroke="currentColor" stroke-width="2.5"/><line x1="120" y1="70" x2="134" y2="108" stroke="currentColor" stroke-width="2.5"/><circle cx="120" cy="70" r="11" fill="var(--mol-nitrogen)"/><circle cx="162" cy="52" r="10" fill="var(--mol-oxygen)"/><circle cx="86" cy="50" r="9" fill="var(--mol-carbon)"/><circle cx="90" cy="102" r="9" fill="var(--mol-carbon)"/><circle cx="134" cy="108" r="9" fill="var(--mol-carbon)"/></svg>',
  },
  {
    id: 'dmso',
    label: '4. DMSO–Water',
    title: 'DMSO–Water ((CH₃)₂SO · H₂O)',
    provenance: 'PubChem CID 679 + 962',
    file: '/data/molecules/dmso.sdf',
    format: 'sdf',
    fallbackSvg:
      '<svg viewBox="0 0 260 140" class="w-full max-w-[260px] h-[145px]" role="img" aria-label="DMSO pyramidal schematic"><line x1="130" y1="74" x2="130" y2="38" stroke="currentColor" stroke-width="3"/><line x1="130" y1="74" x2="96" y2="98" stroke="currentColor" stroke-width="2.5"/><line x1="130" y1="74" x2="164" y2="98" stroke="currentColor" stroke-width="2.5"/><circle cx="130" cy="74" r="12" fill="var(--mol-sulfur)"/><circle cx="130" cy="38" r="10" fill="var(--mol-oxygen)"/><circle cx="96" cy="98" r="9" fill="var(--mol-carbon)"/><circle cx="164" cy="98" r="9" fill="var(--mol-carbon)"/></svg>',
  },
  {
    id: 'protein',
    label: '5. Protein–Osmolyte',
    title: 'Protein–Osmolyte (PDB 1UBQ)',
    provenance: 'RCSB PDB 1UBQ (Provisional)',
    file: '/data/molecules/1ubq.pdb',
    format: 'pdb',
    fallbackSvg:
      '<svg viewBox="0 0 260 140" class="w-full max-w-[260px] h-[145px]" role="img" aria-label="Protein backbone schematic"><path d="M 48 92 C 68 30, 102 30, 118 74 C 134 118, 168 118, 190 52 C 200 32, 214 36, 222 52" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><circle cx="72" cy="40" r="6" fill="var(--mol-nitrogen)"/><circle cx="156" cy="102" r="6" fill="var(--mol-oxygen)"/></svg>',
  },
];

interface ParsedStructure {
  atoms: Array<{ x: number; y: number; z: number; elem: string }>;
  bonds: Array<[number, number]>;
}

function parseSdf(text: string): ParsedStructure {
  const lines = text.split(/\r?\n/);
  if (lines.length < 4) return { atoms: [], bonds: [] };
  const atomCount = parseInt(lines[3].slice(0, 3).trim(), 10) || 0;
  const bondCount = parseInt(lines[3].slice(3, 6).trim(), 10) || 0;
  const atoms: ParsedStructure['atoms'] = [];
  for (let i = 0; i < atomCount; i++) {
    const l = lines[4 + i] || '';
    const x = parseFloat(l.slice(0, 10));
    const y = parseFloat(l.slice(10, 20));
    const z = parseFloat(l.slice(20, 30));
    const elem = l.slice(31, 34).trim();
    if (!Number.isNaN(x) && !Number.isNaN(y) && !Number.isNaN(z)) {
      atoms.push({ x, y, z, elem });
    }
  }
  const bonds: ParsedStructure['bonds'] = [];
  for (let i = 0; i < bondCount; i++) {
    const l = lines[4 + atomCount + i] || '';
    const a = (parseInt(l.slice(0, 3).trim(), 10) || 1) - 1;
    const b = (parseInt(l.slice(3, 6).trim(), 10) || 1) - 1;
    if (a >= 0 && b >= 0 && a < atoms.length && b < atoms.length) {
      bonds.push([a, b]);
    }
  }
  return { atoms, bonds };
}

function parsePdbCAlpha(text: string): ParsedStructure {
  const atoms: ParsedStructure['atoms'] = [];
  const bonds: ParsedStructure['bonds'] = [];
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith('ATOM  ') && line.slice(12, 16).trim() === 'CA') {
      const x = parseFloat(line.slice(30, 38));
      const y = parseFloat(line.slice(38, 46));
      const z = parseFloat(line.slice(46, 54));
      if (!Number.isNaN(x) && !Number.isNaN(y) && !Number.isNaN(z)) {
        if (atoms.length > 0) bonds.push([atoms.length - 1, atoms.length]);
        atoms.push({ x, y, z, elem: 'CA' });
      }
    }
  }
  return { atoms, bonds };
}

const ELEM_COLORS: Record<string, number> = {
  O: 0x9e3b33,
  N: 0x2c5282,
  C: 0x3a4654,
  S: 0x947622,
  H: 0x9aa5b1,
  CA: 0xb39a63,
};

export interface MolecularHeroProps {
  illustrativeLabel: string;
  pauseLabel: string;
  resumeLabel: string;
  rotatingLabel: string;
  pausedLabel: string;
  reducedLabel: string;
  portraitBadge: string;
  portraitHint: string;
  portraitSrc?: string;
  portraitAlt?: string;
}

export default function MolecularHero(props: MolecularHeroProps) {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [paused, setPaused] = useState(false);
  const [webglActive, setWebglActive] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [progress, setProgress] = useState(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(false);
  const visibleRef = useRef(true);
  const sceneIdxRef = useRef(0);

  useEffect(() => {
    pausedRef.current = paused || reducedMotion;
  }, [paused, reducedMotion]);

  useEffect(() => {
    sceneIdxRef.current = sceneIdx;
  }, [sceneIdx]);

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (mq?.matches) {
      setReducedMotion(true);
      setPaused(true);
    }
  }, []);

  // 18s illustrative rotation timer
  useEffect(() => {
    if (paused || reducedMotion) return;
    const PERIOD_MS = 18000;
    let elapsed = 0;
    const timer = window.setInterval(() => {
      if (document.hidden || !visibleRef.current) return;
      elapsed += 250;
      setProgress(Math.min(100, (elapsed / PERIOD_MS) * 100));
      if (elapsed >= PERIOD_MS) {
        elapsed = 0;
        setProgress(0);
        setSceneIdx((prev) => (prev + 1) % SCENES.length);
      }
    }, 250);
    return () => window.clearInterval(timer);
  }, [paused, reducedMotion, sceneIdx]);

  // Lazy WebGL Three.js renderer coordinated by WebGLManager
  useEffect(() => {
    if (reducedMotion || !canvasHostRef.current) return;
    let disposed = false;
    let renderer: any = null;
    let rafId = 0;
    let activeGroup: any = null;

    const host = canvasHostRef.current;

    const obs = new IntersectionObserver(
      (entries) => {
        visibleRef.current = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0.1 }
    );
    if (containerRef.current) obs.observe(containerRef.current);

    async function bootThree() {
      try {
        const probeCanvas = document.createElement('canvas');
        const probeCtx = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
        if (!probeCtx) {
          setWebglFailed(true);
          return;
        }
        const THREE = await import('three');
        if (disposed || !host) return;

        const width = host.clientWidth || 280;
        const height = host.clientHeight || 165;
        const isMobile = window.innerWidth < 640;

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2));
        renderer.setSize(width, height);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
        camera.position.z = 8;

        const ambient = new THREE.AmbientLight(0xffffff, 0.85);
        const dir = new THREE.DirectionalLight(0xfff5e0, 0.95);
        dir.position.set(5, 6, 7);
        scene.add(ambient, dir);

        const cleanupRenderer = () => {
          disposed = true;
          window.cancelAnimationFrame(rafId);
          try {
            renderer?.dispose();
            renderer?.forceContextLoss?.();
          } catch {
            // noop
          }
          if (host) host.innerHTML = '';
          setWebglActive(false);
        };

        webglManager.acquire({ id: 'hero-three', pauseOrDispose: cleanupRenderer });

        const domEl = renderer.domElement;
        domEl.style.width = '100%';
        domEl.style.height = '100%';
        domEl.addEventListener('webglcontextlost', (e: Event) => {
          e.preventDefault();
          setWebglFailed(true);
          cleanupRenderer();
        });

        host.innerHTML = '';
        host.appendChild(domEl);
        setWebglActive(true);

        async function loadMoleculeGroup(idx: number) {
          const def = SCENES[idx];
          const res = await fetch(def.file);
          const text = await res.text();
          if (disposed) return;

          const parsed = def.format === 'sdf' ? parseSdf(text) : parsePdbCAlpha(text);
          if (activeGroup) scene.remove(activeGroup);

          const group = new THREE.Group();
          if (parsed.atoms.length > 0) {
            let cx = 0, cy = 0, cz = 0;
            for (const a of parsed.atoms) { cx += a.x; cy += a.y; cz += a.z; }
            cx /= parsed.atoms.length; cy /= parsed.atoms.length; cz /= parsed.atoms.length;

            let maxR = 1;
            for (const a of parsed.atoms) {
              const r = Math.hypot(a.x - cx, a.y - cy, a.z - cz);
              if (r > maxR) maxR = r;
            }
            const scale = (def.format === 'pdb' ? 2.6 : 1.9) / maxR;

            const atomGeo = new THREE.SphereGeometry(def.format === 'pdb' ? 0.14 : 0.34, 18, 14);
            for (const a of parsed.atoms) {
              const mat = new THREE.MeshStandardMaterial({
                color: ELEM_COLORS[a.elem] ?? 0x66717e,
                roughness: 0.35,
                metalness: 0.1,
              });
              const mesh = new THREE.Mesh(atomGeo, mat);
              mesh.position.set((a.x - cx) * scale, (a.y - cy) * scale, (a.z - cz) * scale);
              if (a.elem === 'H') mesh.scale.setScalar(0.65);
              group.add(mesh);
            }

            const bondMat = new THREE.LineBasicMaterial({ color: 0xb39a63 });
            const linePts: any[] = [];
            for (const [i, j] of parsed.bonds) {
              const a = parsed.atoms[i];
              const b = parsed.atoms[j];
              linePts.push(
                new THREE.Vector3((a.x - cx) * scale, (a.y - cy) * scale, (a.z - cz) * scale),
                new THREE.Vector3((b.x - cx) * scale, (b.y - cy) * scale, (b.z - cz) * scale)
              );
            }
            if (linePts.length > 0) {
              const bondGeo = new THREE.BufferGeometry().setFromPoints(linePts);
              group.add(new THREE.LineSegments(bondGeo, bondMat));
            }
          }
          activeGroup = group;
          scene.add(group);
        }

        let loadedIdx = -1;
        const animate = () => {
          if (disposed) return;
          rafId = window.requestAnimationFrame(animate);
          if (loadedIdx !== sceneIdxRef.current) {
            loadedIdx = sceneIdxRef.current;
            loadMoleculeGroup(loadedIdx).catch(() => setWebglFailed(true));
          }
          if (activeGroup && !pausedRef.current && !document.hidden && visibleRef.current) {
            activeGroup.rotation.y += 0.008;
            activeGroup.rotation.x += 0.003;
          }
          if (!document.hidden && visibleRef.current) {
            renderer.render(scene, camera);
          }
        };
        animate();
      } catch {
        setWebglFailed(true);
      }
    }

    const idleId = window.setTimeout(bootThree, 120);
    return () => {
      disposed = true;
      window.clearTimeout(idleId);
      obs.disconnect();
      window.cancelAnimationFrame(rafId);
      webglManager.release('hero-three');
      try { renderer?.dispose(); } catch { /* noop */ }
    };
  }, [reducedMotion]);

  const activeScene = SCENES[sceneIdx];

  return (
    <div ref={containerRef} className="editorial-card p-4">
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(170px,190px)_minmax(0,1fr)] gap-4 items-stretch">
        {props.portraitSrc ? (
          <div className="w-full min-w-0 min-h-[225px] aspect-[4/5] rounded-md border border-border-soft bg-subtle overflow-hidden">
            <img
              src={props.portraitSrc}
              alt={props.portraitAlt || 'Pankaj Adhikary'}
              className="w-full h-full object-cover object-top"
              loading="eager"
              decoding="async"
            />
          </div>
        ) : (
          <div className="w-full min-w-0 min-h-[225px] rounded-md border border-dashed border-gold-line bg-subtle flex flex-col items-center justify-center text-center p-3 gap-2">
            <svg className="w-12 h-12 text-gold-text opacity-85" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="32" cy="23" r="10" />
              <path d="M 14 54 C 14 42 22 36 32 36 C 42 36 50 42 50 54" />
            </svg>
            <span className="tag-chip badge-pending text-[11px]">{props.portraitBadge}</span>
            <span className="font-mono text-[11px] text-ink-muted leading-snug">{props.portraitHint}</span>
          </div>
        )}

        <div
          id="hero-scene-panel"
          className="rounded-md border border-border-soft bg-elevated p-3 flex flex-col justify-between min-h-[225px]"
          role="tabpanel"
          aria-live="polite"
          aria-labelledby={`hero-tab-${activeScene.id}`}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') { e.preventDefault(); setSceneIdx((i) => (i + 1) % SCENES.length); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); setSceneIdx((i) => (i - 1 + SCENES.length) % SCENES.length); }
            else if (e.key === ' ') { e.preventDefault(); setPaused((p) => !p); }
          }}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-display text-xl font-bold text-ink">{activeScene.title}</span>
            <span className="font-mono text-[11px] text-ink-muted">{activeScene.provenance}</span>
          </div>

          <div className="relative flex items-center justify-center h-[155px] my-1">
            {(!webglActive || webglFailed || reducedMotion) && (
              <div
                className="w-full flex items-center justify-center text-ink"
                dangerouslySetInnerHTML={{ __html: activeScene.fallbackSvg }}
              />
            )}
            <div
              ref={canvasHostRef}
              className={`absolute inset-0 ${webglActive && !webglFailed && !reducedMotion ? 'block' : 'hidden'}`}
              aria-hidden="true"
            />
          </div>

          <div className="border-t border-border-soft pt-2 flex flex-wrap justify-between gap-1 font-mono text-[11px] text-gold-text">
            <span>{props.illustrativeLabel}</span>
            <span>{reducedMotion ? props.reducedLabel : paused ? props.pausedLabel : props.rotatingLabel}</span>
          </div>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-border-soft flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Molecular scenes">
          {SCENES.map((s, idx) => (
            <button
              key={s.id}
              id={`hero-tab-${s.id}`}
              type="button"
              role="tab"
              aria-selected={idx === sceneIdx}
              aria-controls="hero-scene-panel"
              onClick={() => { setSceneIdx(idx); setProgress(0); }}
              className={`px-2 py-1 rounded text-xs font-mono border cursor-pointer ${
                idx === sceneIdx
                  ? 'bg-ink text-[var(--text-on-navy)] border-ink'
                  : 'bg-canvas text-ink-muted border-border-strong hover:text-ink'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={paused}
          onClick={() => setPaused((p) => !p)}
          className="px-3 py-1 rounded text-xs font-semibold border border-border-strong bg-surface text-ink cursor-pointer hover:bg-subtle"
        >
          {paused ? props.resumeLabel : props.pauseLabel}
        </button>
      </div>
      <div className="w-full h-0.5 bg-border-soft mt-2 overflow-hidden rounded" aria-hidden="true">
        <div className="h-full bg-gold-line transition-[width] duration-200" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}
