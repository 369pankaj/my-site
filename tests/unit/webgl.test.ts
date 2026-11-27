import { describe, it, expect, vi, beforeEach } from 'vitest';
import { webglManager } from '../../src/lib/webgl-manager';

describe('WebGLManager singleton context lifecycle', () => {
  beforeEach(() => {
    const active = webglManager.getActiveId();
    if (active) webglManager.release(active);
  });

  it('maintains at most one active WebGL context and disposes previous context on acquire', () => {
    const disposeHero = vi.fn();
    const disposeViewer = vi.fn();

    webglManager.acquire({ id: 'hero-three', pauseOrDispose: disposeHero });
    expect(webglManager.getActiveId()).toBe('hero-three');
    expect(disposeHero).not.toHaveBeenCalled();

    // Re-acquiring same id should not dispose itself
    webglManager.acquire({ id: 'hero-three', pauseOrDispose: disposeHero });
    expect(disposeHero).not.toHaveBeenCalled();

    // Acquiring a different context disposes hero-three
    webglManager.acquire({ id: 'secondary-ctx', pauseOrDispose: disposeViewer });
    expect(disposeHero).toHaveBeenCalledTimes(1);
    expect(webglManager.getActiveId()).toBe('secondary-ctx');

    // Release clears active context only for matching id
    webglManager.release('hero-three');
    expect(webglManager.getActiveId()).toBe('secondary-ctx');
    webglManager.release('secondary-ctx');
    expect(webglManager.getActiveId()).toBeNull();
  });

  it('tolerates disposal errors from already-lost contexts', () => {
    webglManager.acquire({
      id: 'broken-ctx',
      pauseOrDispose: () => {
        throw new Error('Context lost');
      },
    });
    expect(() => webglManager.acquire({ id: 'new-ctx', pauseOrDispose: () => {} })).not.toThrow();
    expect(webglManager.getActiveId()).toBe('new-ctx');
  });
});
