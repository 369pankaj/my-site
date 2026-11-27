# Gate 4: Zero-Cost Deployment Preview, Verification & Rollback Guide

This runbook covers deploying the platform at **$0/month** on **Cloudflare Pages** (with optional GitHub Actions weekly academic sync), verifying the preview URL before touching any existing Google Site or custom domain, and rolling back instantly if needed.

---

## 1. Zero-Cost Hosting Configuration (Cloudflare Pages)

- **Hosting Tier:** Cloudflare Pages Free (`unlimited static bandwidth`, `500 builds/month`, `20 min` build timeout, native `_headers` CSP/caching support, free preview URLs on `*.pages.dev`).
- **Source Repository:** Private or public GitHub repository containing `/data/data/com.termux/files/home/pankaj-research-platform/`.
- **Build Settings in Cloudflare Pages:**
  - **Framework preset:** `Astro` (or Custom)
  - **Build command:** `npm run build`
  - **Build output directory:** `dist`
  - **Node.js version environment variable:** `NODE_VERSION = 22`
  - **Optional environment variables:**
    - `PUBLIC_SITE_URL`: Set to your assigned `https://<project>.pages.dev` (or approved custom domain once configured) so canonical URLs and `sitemap-0.xml` match the live host.
    - `PUBLIC_CF_ANALYTICS_TOKEN`: Optional cookieless Cloudflare Web Analytics token (`postbuild-csp.mjs` automatically permits `static.cloudflareinsights.com` and `cloudflareinsights.com` ONLY when this token is present at build time).

---

## 2. Optional GitHub Actions Secrets (Weekly Academic Sync)

In GitHub repository **Settings → Secrets and variables → Actions**, configure:
- `OPENALEX_API_KEY`: Free OpenAlex API key (increases daily/per-second quota for `.github/workflows/sync-academics.yml`).
- `CROSSREF_MAILTO`: Polite-pool academic contact email for Crossref REST API `User-Agent` headers.

How weekly sync works safely:
1. Every Sunday at `03:00 UTC` (or via manual `workflow_dispatch`), GitHub Actions runs `npm run sync:academics`.
2. Updated counts/citing works for **approved** DOIs in `src/data/publications-seed.json` update `src/data/publications.json` and `src/data/citations.json`.
3. Any **new unapproved DOI** detected on ORCID `0000-0001-8429-3266` is written strictly to `staging/pending-works.json` and opens a **Pull Request** (`chore/weekly-academic-sync`) for your manual review—never auto-publishing unapproved works.

---

## 3. Staging / Preview Verification Checklist (`*.pages.dev`)

Before sharing publicly or adding any custom domain / link from `sites.google.com/view/pankajadhikary`:
1. Confirm `https://<preview>.pages.dev/` redirects cleanly to `/en/`.
2. Open DevTools → Network/Console and confirm `Content-Security-Policy` header from `_headers` is active with `0` CSP violations and `0` console errors.
3. Verify `/en/`, `/bn/`, and `/hi/` fonts, dark/light theme toggle, MolecularHero keyboard controls, `/en/publications/urea-water-vibrational-spectroscopy-2024/` Cytoscape graph + table toggle, `/en/research/urea/` click-to-load 3Dmol viewer, and `/en/search/` (both Pagefind and NFC fallback).
4. Run Lighthouse (Desktop & Mobile) against the live `*.pages.dev` preview URL to confirm Performance `>= 90` and Accessibility `>= 95`.
5. Keep the existing Google Site untouched until you explicitly approve replacing or linking to it.

---

## 4. Instant Rollback & Archival Fallback Procedures

- **Instant Cloudflare Pages Rollback (< 10 seconds):**
  1. Open Cloudflare Dashboard → **Workers & Pages** → select project → **Deployments**.
  2. Locate the previous healthy deployment → click **⋮** → **Rollback to this deployment**.
- **Git Commit Revert Rollback:**
  1. Run `git revert <bad-commit-sha> && git push origin main`.
  2. Cloudflare Pages automatically rebuilds and serves the reverted commit.
- **Archival Fallback (GitHub Pages):**
  - Because `dist/` is 100% static HTML/CSS/JS/WOFF2/JSON, the same `npm run build` artifact can be deployed to GitHub Pages if ever required (note: GitHub Pages ignores Cloudflare `_headers`, so Cloudflare Pages remains primary for strict HTTP CSP headers).

---

## 5. Ongoing Owner Maintenance

- **Adding an Approved Publication:** Add its DOI, slug, systems, and keywords to `src/data/publications-seed.json` (`"approved": true`) and run `npm run sync:academics`.
- **Adding Portrait or Gallery Photos:** Strip all EXIF/GPS metadata first via `python3 scripts/strip-exif.py <input-image> public/images/<output>`, verify visually, and commit.
- **Adding Approved Plot Data:** Pass a verified `series` array with units/DOI provenance to `<ScientificPlot />` in the relevant `src/pages/[locale]/research/[system].astro` page.
