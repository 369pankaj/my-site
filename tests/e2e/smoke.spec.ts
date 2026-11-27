// Playwright E2E release suite scaffold (executed in Linux CI / Phase 9 QA).
// Requires @playwright/test in CI once Phase 9 E2E runner is activated.
export const E2E_CHECKLIST = [
  'Redirect / -> /en/ cleanly',
  'All /en/, /bn/, /hi/ routes return HTTP 200 with zero console/page errors and zero CSP securitypolicyviolation events',
  'Zero horizontal overflow at 320px, 375px, 768px, and 1440px',
  'Light mode default and Dark mode toggle persists across reload',
  'Hero scene switcher, Pause/Resume, and keyboard ArrowLeft/ArrowRight/Space work',
  'Publication detail expands ranked citing works and toggles Cytoscape/accessible table',
  'Search returns source-linked results in EN, BN, and HI without generative output',
  'Service worker caches shell and serves /en/offline/ when network is disconnected',
];
