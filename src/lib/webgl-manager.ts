export interface ManagedWebGLContext {
  id: string;
  pauseOrDispose: () => void;
}

class WebGLManagerImpl {
  private active: ManagedWebGLContext | null = null;

  acquire(context: ManagedWebGLContext): void {
    if (this.active && this.active.id !== context.id) {
      try {
        this.active.pauseOrDispose();
      } catch {
        // Ignore disposal errors from already-lost contexts
      }
    }
    this.active = context;
  }

  release(id: string): void {
    if (this.active?.id === id) {
      this.active = null;
    }
  }

  getActiveId(): string | null {
    return this.active?.id ?? null;
  }
}

export const webglManager = new WebGLManagerImpl();
