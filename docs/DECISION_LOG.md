# Decision Log — Pankaj Adhikary Personal Scientific Research Platform

This ledger records every architectural, design, content, and deployment decision with its date, owner, rationale, alternatives considered, and approval status.

---

## Gate 1: Architecture Decisions (Approved 2026-11-27)

| ID | Decision | Status | Date | Owner | Rationale & Consequences | Alternatives Considered |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **ADR-01** | **Static-First Frontend Stack**: Astro 5 + TypeScript (strict) + Tailwind CSS v3.4.x + selective React islands (`client:visible` / click-to-activate) + Zod Content Collections | **Approved** | 2026-11-27 | Owner (Gate 1) | Delivers near-zero initial JS, strict schema validation at build, and pure-JS PostCSS compatibility on Termux `android-arm64` + Linux CI (avoiding Tailwind v4 `@tailwindcss/oxide` / `lightningcss` Android Bionic issues). | Next.js / SvelteKit / Tailwind CSS v4 |
| **ADR-02** | **Primary Hosting & Analytics**: Cloudflare Pages (Free) on `*.pages.dev` + cookieless Cloudflare Web Analytics | **Approved** | 2026-11-27 | Owner (Gate 1) | Unlimited static bandwidth, 500 builds/mo, 20-min build timeout, private repo support pre-launch, and custom `_headers` for strict CSP + tiered caching at $0/mo. GitHub Pages retained only as archival fallback. | GitHub Pages primary, Vercel, self-hosted VPS |
| **ADR-03** | **Isolated Project Directory & Repo Strategy**: `/data/data/com.termux/files/home/pankaj-research-platform` | **Approved** | 2026-11-27 | Owner (Gate 1) | Preserves all existing workspaces and the live Google Site untouched until explicit Gate 4 deployment approval. | Modifying existing repositories in-place |
| **ADR-04** | **Palette & Self-Hosted Typography**: Ivory `#F8F5EE`, Navy `#14243D`, Gold `#B39A63` (decorative; darkened gold for text), Slate (darkened for AA on ivory); dark Navy/Ivory/Gold; self-hosted WOFF2 (`Cormorant Garamond`, `Inter`, `IBM Plex Mono`, locale-conditional `Noto Sans Bengali` & `Noto Sans Devanagari`) | **Approved** | 2026-11-27 | Owner (Gate 1) | Satisfies editorial academic tone, WCAG 2.2 AA contrast, and `font-src 'self'` CSP while preventing Indic font bloat on `/en/`. | Google Fonts CDN, single global font bundle |
| **ADR-05** | **Sitemap & Localized Routing**: `/en/`, `/bn/`, `/hi/` with `/` redirecting to `/en/`; HTML `/about` only (no PDF CV); 4 molecular system pages (`/research/{urea,tmao,dmso,proteins}`) | **Approved** | 2026-11-27 | Owner (Gate 1) | Preserves full URL parity across locales, enforces canonical/hreflang SEO, and fulfills no-PDF-CV requirement. | Single-language site with client translation |
| **ADR-06** | **Molecular Hero & Viewer Lifecycle**: Three.js lazy hero (15–20 s illustrative rotation, verified PubChem/PDB coordinates, explicit non-MD label, manual/keyboard/pause/`reduced-motion` controls) + click-to-activate 3Dmol.js viewer via singleton `WebGLManager` (`<= 1` active WebGL context) | **Approved** | 2026-11-27 | Owner (Gate 1) | Prevents mobile WebGL context exhaustion, meets initial JS budget, and preserves strict scientific honesty. | Always-on WebGL, multiple simultaneous 3Dmol canvases |
| **ADR-07** | **Weekly Academic Sync & OpenAlex 2026 Policy**: GitHub Actions Sunday 03:00 UTC + `workflow_dispatch`; seeded from `publications-seed.json`; uses free `OPENALEX_API_KEY` + Crossref Polite Pool + ORCID polling; new/changed works open review PR; self-citations separated; `arXiv:2507.21539` linked under `10.1063/5.0311674` | **Approved** | 2026-11-27 | Owner (Gate 1) | Fixes live OpenAlex split-author issue (`A5159721112` vs `A5112011251`), enforces $0 API budget, prevents double-counting preprints, and guarantees atomic rollback on API failure. | Querying OpenAlex by author ID alone; Google Scholar scraping |
| **ADR-08** | **Deterministic Citation Ranking**: TF-IDF + cosine relevance (`0.65` text, `0.25` topic overlap, `0.10` recency), top 5 default, stable DOI tie-break, `confidence: "low"` flag when abstracts missing | **Approved** | 2026-11-27 | Owner (Gate 1) | Reproducible, transparent, free of prestige proxies or invented citation context. | Journal-impact ranking, LLM summarization |
| **ADR-09** | **Non-Generative Search & P2 Boundary**: Pagefind per-locale static bundles + `<15 KB` gz Unicode NFC fallback for `/bn/` & `/hi/` behind typed `ResearchQueryAdapter` interface (zero LLM/chatbot at launch) | **Approved** | 2026-11-27 | Owner (Gate 1) | Compensates for lack of Bengali Snowball stemmer in Pagefind and keeps future AI strictly modular and unimplemented at launch. | Algolia paid search, embedded generative chatbot |
| **ADR-10** | **Performance, Security & Cross-Platform CI Gates**: Initial compressed JS `<= 150 KB`/route; Lighthouse mobile Perf `>= 90`, A11y `>= 95`, WCAG 2.2 AA (0 serious/critical axe); Termux (`android-arm64`) local dev with Node 22 LTS `ubuntu-latest` CI for Playwright/Lighthouse/Pagefind/lockfile parity + 0-KB build-time SVG for simple charts | **Approved** | 2026-11-27 | Owner (Gate 1) | Eliminates Termux native-binary drift (`sharp`, `pagefind`, Playwright) while enforcing strict `connect-src 'self'` CSP and bundle budgets in CI. | Relying solely on local Android builds for E2E/Lighthouse |
| **ADR-11** | **Confidentiality & Truthful Provenance**: Hard CI denylist for private/404 `Azurin-Tmao`, personal Gmail, hostel address, and local manuscripts; render `Hydrogen-Bond-Configurational-Analysis` license as `"Unspecified"` until owner adds a `LICENSE` file | **Approved** | 2026-11-27 | Owner (Gate 1) | Prevents accidental publication of private/unpublished research or inaccurate licensing claims. | Assuming MIT license or listing unverified candidate repos |

---

## Gate 2: Visual Design Decisions (Approved 2026-11-27)

| ID | Decision Item | Selected / Approved Baseline | Status |
| :--- | :--- | :--- | :--- |
| **DES-01** | **PA Molecular Monogram Selection** | **Option A (`H-Bond Hexagonal Lattice`)** — editorial `PA` linked by `104.5°` water H-bond arc | **Approved** (Gate 2, 2026-11-27) |
| **DES-02** | **Light & Dark Palette Calibration** | Ivory `#F8F5EE` / Navy `#14243D` / Decorative Gold `#B39A63` + AA Darkened Gold `#745D28` & Darkened Slate `#515C6A` (Light); `#0E1A2B` / `#14243D` / `#F8F5EE` / `#D4BE8A` (Dark) | **Approved** (Gate 2, 2026-11-27) |
| **DES-03** | **Typography & EN / BN / HI Script Hierarchy** | Self-hosted WOFF2: `Cormorant Garamond` display + `Inter` UI/body + `IBM Plex Mono` metadata/DOIs + locale-conditional `Noto Sans Bengali` & `Noto Sans Devanagari` (1.75 line-height) | **Approved** (Gate 2, 2026-11-27) |
| **DES-04** | **Portrait-Led Hero Composition & 18s Cadence** | Desktop asymmetric split (`4:5` portrait slot + 5-scene illustrative molecular canvas); mobile vertical stack; 18s rotation with Play/Pause, keyboard, `prefers-reduced-motion`, and static fallback | **Approved** (Gate 2, 2026-11-27) |
| **DES-05** | **Publication Detail & Research System Page Layouts** | Source-labeled metric strip, expandable TF-IDF ranked citers, directed Cytoscape/SVG graph + table toggle, Natural Earth SVG geography + denominator disclosure; `68ch` long-form research page with click-to-load 3Dmol facade | **Approved** (Gate 2, 2026-11-27) |
| **DES-06** | **Protein–Osmolyte Scene PDB Coordinate Choice** | **Provisional Default: `1UBQ`** (Human Ubiquitin, RCSB PDB) for the 5th illustrative hero & protein viewer scene (swappable at Gate 3 if owner prefers another PDB ID) | **Provisional Default** (Swappable Gate 3) |

---

## Gate 3 & Phase 9: Content Approval & Independent QA Remediation (2026-11-27)

| ID | Decision / Milestone | Outcome | Date | Owner | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **GATE-3** | **Public Content & Multilingual Baseline Approval** | **Approved** | 2026-11-27 | Owner | Approved public content, `/en/`, `/bn/`, `/hi/` routes, and placeholder policy for forthcoming portrait/gallery/email/LinkedIn assets. |
| **QA-01..11** | **Phase 9 Independent QA Audit & Defect Remediation** | **Completed & Verified** | 2026-11-27 | Independent QA Subagent + Verification Suite | Eliminated `Function(...)` in search adapter; automated `postbuild-csp.mjs` `_headers` generation; decoded HTML entities in search fallbacks; measured true `<astro-island>` initial JS (`<= 69.45 KB gz`); fixed Creative Commons license extraction & per-country institution mapping in `sync-academics.ts`; enforced independent-first top-5 citing disclosure; excluded `/404/` & `/offline/` from sitemap; added WebGL availability probe before Three.js creation; added `search.test.ts` & `webgl.test.ts`. |

---

## Gate 4 & Phase 11: Deployment Approval & Handoff (2026-11-27)

| ID | Decision / Milestone | Outcome | Date | Owner | Notes |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **GATE-4** | **Deployment Target & Final Asset Approval** | **Approved** | 2026-11-27 | Owner | Target GitHub repository set to `369pankaj/my-site` (`git@github.com:369pankaj/my-site.git`); Cloudflare Pages Free (`*.pages.dev`) selected for zero-cost static hosting; canonical LinkedIn profile `https://www.linkedin.com/in/pankaj-adhikary-591873189` (UTM parameters stripped) integrated across Contact, Footer, and vCard. |
| **REV-01** | **Research TOCs, 3Dmol Removal & Full 54-Photo Slideshow Gallery** | **Completed** | 2026-11-28 | Owner Request | Added dedicated `nanoconfinement` (CNT/NPG water & ion permeation) and `rotaxane` (ChemRxiv `10.26434/chemrxiv.15002265/v1` electrostatic gating) research topics; attached Google Site TOC graphics + editorial SVG TOCs across all 6 topics; removed `MoleculeViewer3D` / `3dmol` dependency; mirrored all 54 EXIF-stripped photographs across 16 Google Site events into an interactive slideshow + lightbox gallery. |
| **REV-02** | **ICMS 2026 Gallery Addition & Static Editorial Hero Portrait** | **Completed** | 2026-11-28 | Owner Request | Added 7th International Conference on Molecular Simulation (ICMS 2026, JN TATA Auditorium, IISc Bangalore, Oct 4–8, 2026) with 8 local EXIF-stripped photographs to Gallery and Conferences (62 gallery photos across 17 events); removed front-page Three.js `MolecularHero` (`three` / `@types/three` uninstalled) in favor of a clean static editorial portrait card. |
