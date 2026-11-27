/// <reference types="astro/client" />

declare module 'plotly.js-basic-dist-min' {
  const Plotly: any;
  export default Plotly;
}

declare module '3dmol' {
  export function createViewer(element: HTMLElement, config?: Record<string, unknown>): any;
}
