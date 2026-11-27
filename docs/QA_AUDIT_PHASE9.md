# Phase 9 Independent Quality Assurance Audit & Remediation Report

**Audit Date:** 2026-11-27  
**Independent Reviewer:** Research QA Subagent (`53b8f70c-f5f2-4b6a-af70-39dc3f670773`) + Live Browser & Build Verification  
**Scope:** All 12 required QA dimensions across `/data/data/com.termux/files/home/pankaj-research-platform/`.

---

## 1. Defects Uncovered & Remediated

| ID | Severity | Dimension | Defect Found | Remediation Applied |
| :--- | :--- | :--- | :--- | :--- |
| **QA-01** | **High** | Security / CSP | `src/lib/search/adapter.ts` used `Function('p', 'return import(p)')` to load `/pagefind/pagefind.js`, which would fail under strict CSP without `'unsafe-eval'`. | Replaced with `import(/* @vite-ignore */ pfPath)` and added automated check in `scripts/check-budgets.mjs` scanning all first-party chunks in `dist/_astro/` for `Function(` / `eval(`. |
| **QA-02** | **High** | Performance Budget | `scripts/check-budgets.mjs` only scanned `<script src>` / `<link rel="modulepreload">` and ignored `<astro-island component-url / renderer-url>`, underreporting hydrated island JS as `0.00 KB`. | Updated `scripts/check-budgets.mjs` to include `<astro-island>` `component-url` and `renderer-url` payloads. Re-measured real max initial compressed JS at `69.45 KB gz` (`<= 150 KB` limit). |
| **QA-03** | **High** | Academic Accuracy | `scripts/sync-academics.ts` checked only `msg.license[0]?.URL` (capturing Elsevier TDM URL instead of `CC BY-NC 4.0`) and assigned all citing work affiliations to every co-author country in multi-country papers (`US` & `KR`). | Updated `sync-academics.ts` and `src/schemas/academics.ts` to prioritize Creative Commons license URLs and map `institutionsByCountry` per `institution.country_code` (fallback to single author country). Re-synced live `publications.json` and `citations.json`. |
| **QA-04** | **Medium** | Search Quality | `scripts/postbuild-search.mjs` did not decode HTML entities (`&amp;`, `&#38;`, etc.) in `<title>` or numeric entities in body text, leaking raw `&amp;` into `search-fallback-*.json`. | Added `decodeHtmlEntities()` in `scripts/postbuild-search.mjs` for both titles and extracted text. |
| **QA-05** | **Medium** | Security / CSP | `public/_headers` was maintained manually and lacked conditional handling for optional Cloudflare Web Analytics (`PUBLIC_CF_ANALYTICS_TOKEN`). | Created `scripts/postbuild-csp.mjs` wired into `npm run build` to hash all built inline scripts deterministically into `dist/_headers` and `public/_headers`. |
| **QA-06** | **Medium** | Citation UX | `src/pages/[locale]/publications/index.astro` hardcoded `(including 1 self-citation)` and `[slug].astro` did not enforce independent-first + top-5 default disclosure (`ADR-08`). | Computed `selfCitationCount` dynamically in `publications/index.astro` and updated `[slug].astro` to sort independent citations first, show top 5 by default, and place overflow inside `<details>`. |
| **QA-07** | **Medium** | SEO / Sitemap | `astro.config.mjs` included `noindex` `/404/` and `/offline/` routes in `dist/sitemap-0.xml`. | Added `sitemap({ filter })` in `astro.config.mjs` excluding `/404/` and `/offline/` plus automated verification in `check-budgets.mjs`. |
| **QA-08** | **Medium** | Browser Console / WebGL | `MolecularHero.tsx` called `new THREE.WebGLRenderer()` before probing WebGL support, causing Three.js to emit `console.error` in `--disable-gpu` / WebGL-disabled environments before falling back to SVG. | Added upfront `canvas.getContext('webgl2') || canvas.getContext('webgl')` probe in `MolecularHero.tsx` so fallback to SVG schematic occurs with 0 console errors. |
| **QA-09** | **Low** | Accessibility | `MolecularHero.tsx` tablist buttons lacked `aria-controls` / `id` linkage to a `role="tabpanel"` region, and `Header.astro` omitted `aria-current="page"` on sub-routes. | Added `role="tabpanel"`, `id`, `aria-controls`, and `aria-labelledby` in `MolecularHero.tsx` and `currentPath.startsWith(...)` `aria-current="page"` in `Header.astro`. |
| **QA-10** | **Low** | Public Copy | Internal workflow labels (`Gate 3`) appeared in public UI strings and content stubs. | Replaced all public-facing `Gate 3` labels across `src/` with clean academic placeholders (`Portrait Forthcoming`, `Photo Forthcoming`, `Academic Record`, `Ongoing Research Objective`). |
| **QA-11** | **Medium** | Test Coverage | Missing unit tests for `search/adapter.ts` (Unicode NFC + non-generative search) and `webgl-manager.ts` (`<= 1` active context lifecycle). | Added `tests/unit/search.test.ts`, `tests/unit/webgl.test.ts`, and license/per-country tests in `tests/unit/academics.test.ts`. |

---

## 2. Verified 12-Dimension QA Summary

1. **Scientific Accuracy:** Illustrative hero explicitly labeled *"Illustrative structural visualization — not an MD trajectory"*; unpublished TMAO/DMSO/proteins pages restricted to broad objectives without synthetic plots.
2. **Academic Provenance:** Verified live ORCID `0000-0001-8429-3266`, DOIs `10.1063/5.0311674` (`arXiv:2507.21539`) and `10.1016/j.chphi.2024.100609`; private `Azurin-Tmao`, Gmail, hostel address, and local manuscripts excluded (`check:budgets` privacy scan = 0 hits).
3. **Citation Accuracy:** Crossref (`0` / `4`) and OpenAlex (`0` / `4`: `3` independent + `1` self) accurately separated; `CC BY-NC 4.0` extracted; per-country institutions isolated (`US`: UT Austin, USC; `KR`: IBS, Korea Univ.; `IN`: IIT Tirupati, SNBNCBS).
4. **Responsive Design:** Verified `0` horizontal overflow at `320px`, `375px`, `768px`, and `1440px` across 8 representative routes in headless Chromium.
5. **Accessibility:** Skip link, semantic landmarks, keyboard hero controls (`ArrowLeft`/`ArrowRight`/`Space`), ARIA `tablist`/`tabpanel`, `prefers-reduced-motion`, accessible SVG/Cytoscape table toggles.
6. **Multilingual (`/en/`, `/bn/`, `/hi/`):** `hreflang` + `x-default` parity verified; `/en/` free of Indic font CSS; Bengali and Devanagari WOFF2 fonts scoped strictly to `/bn/` and `/hi/`.
7. **Molecular Visualization:** Verified PubChem CIDs (`962`, `1176`, `1145`, `679`) and RCSB PDB `1UBQ` with SHA-256 `provenance.json`; singleton `WebGLManager` tested; clean SVG fallback when WebGL is disabled.
8. **Search Quality:** Non-generative `LocalResearchSearchAdapter` with Unicode NFC normalization and decoded fallback indexes (`search-fallback-{en,bn,hi}.json`, 22 docs each).
9. **PWA & Offline:** `sw.js` precaches localized offline shells, uses Cache-First for immutable `/_astro/` & `/fonts/`, and Network-First (3 s timeout) for HTML/data/search so citation freshness is never trapped.
10. **Security & Privacy:** Strict CSP enforced with SHA-256 hashes, `frame-ancestors 'none'`, `object-src 'none'`, `rel="noopener noreferrer"`, and `scripts/strip-exif.py` ready for future photos.
11. **Performance:** Lazy dynamic imports for `three`, `3dmol`, `cytoscape`, `plotly.js-basic-dist-min`; max measured initial compressed JS across all 77 built HTML routes = `69.45 KB gz` (`<= 150 KB` budget).
12. **Zero-Cost Deployment & Maintenance:** Pure static output (`dist/`), weekly GitHub Actions sync workflow (`sync-academics.yml`), CI gate (`ci.yml`), and Cloudflare Pages deployment & rollback guide prepared.

---

## 3. Environment-Specific CI Checks Pending Linux Runner

- **Pagefind binary indexing (`npx pagefind --site dist`):** Intentionally skipped on Android Termux (`process.platform === 'android'`); executes automatically in Linux CI / Cloudflare Pages (`ubuntu-latest`) where `optionalDependencies.pagefind` installs native binaries.
- **Full Playwright E2E & Lighthouse CI:** Scaffolded in `tests/e2e/smoke.spec.ts`; headless Chromium CDP verification ran locally on Termux (`8` routes × `4` viewports), while full Lighthouse scoring runs on Linux CI / Cloudflare Pages preview URLs.
