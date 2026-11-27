# Maintenance & Operations Runbook — Pankaj Adhikary Research Platform

This runbook documents exact local/CI commands, zero-cost hosting configuration, automated weekly sync policies, rollback procedures, and periodic maintenance checks. No secrets are stored in this repository.

---

## 1. Exact Project Commands

Run inside `/data/data/com.termux/files/home/pankaj-research-platform`:

| Task | Command | Notes |
| :--- | :--- | :--- |
| **Install dependencies** | `npm install` (or `npm ci` in CI) | Node `22 LTS` recommended in CI (`engines: ">=22 <25"`); `pagefind` is an `optionalDependency` skipped on Android Termux. |
| **Local dev server** | `npm run dev` | Starts Astro dev server with live reload. |
| **Typecheck & Astro check** | `npm run check` | Runs `astro check` across all `.astro`, `.ts`, and `.tsx` files. |
| **Unit tests** | `npm test` | Runs Vitest (`tests/unit/*.test.ts`) covering DOI normalization, TF-IDF ranking, API failure rollback, i18n parity, NFC search, and `WebGLManager`. |
| **Academic sync** | `npm run sync:academics` | Fetches Crossref, OpenAlex, and ORCID for approved DOIs in `src/data/publications-seed.json`; writes `publications.json`, `citations.json`, and `staging/pending-works.json`. |
| **Production static build** | `npm run build` | Builds `dist/`, generates `search-fallback-{en,bn,hi}.json`, runs Pagefind on Linux, generates CSP `_headers`, and stamps `dist/sw.js`. |
| **Budget & security audit** | `npm run check:budgets` | Verifies `0` forbidden strings, `<= 150 KB` gz initial JS, CSP SHA-256 hashes, `eval`/`Function` safety, and internal link/sitemap integrity. |
| **Preview built site** | `npm run preview` | Serves `dist/` locally for manual inspection. |
| **Headless Chromium QA** | `node scripts/verify-browser.mjs` | Checks `9` routes × `4` viewports (`320/375/768/1440 px`) for overflow, console errors, and CSP violations. |
| **Strip photo EXIF** | `python3 scripts/strip-exif.py <in> <out>` | Strips all EXIF/GPS/camera metadata before committing images to `public/images/`. |

---

## 2. Hosting, Repository & Secrets Reference

- **Hosting Provider:** Cloudflare Pages (Free tier — `$0.00/month`, unlimited static bandwidth, 500 builds/month, native `_headers` support).
- **Primary Preview URL:** Assigned `https://<project>.pages.dev` upon connecting GitHub repo in Cloudflare Dashboard.
- **Git Repository:** `git@github.com:369pankaj/my-site.git` (Owner GitHub account: `369pankaj`).
- **Cloudflare Pages Build Configuration:**
  - **Build command:** `npm run build`
  - **Build output directory:** `dist`
  - **Environment variable:** `NODE_VERSION = 22`
  - **Optional environment variables:** `PUBLIC_SITE_URL` (canonical host URL), `PUBLIC_CF_ANALYTICS_TOKEN` (cookieless Cloudflare Web Analytics).
- **GitHub Actions Secrets (Repository Settings → Secrets and variables → Actions):**
  - `OPENALEX_API_KEY`: Free OpenAlex API key for weekly sync quota stability.
  - `CROSSREF_MAILTO`: Academic email for Crossref Polite Pool `User-Agent` identification.

---

## 3. Content & Academic Sync Workflow

1. **Routine Content Edits:** Edit Markdown/MDX files under `src/content/{research,software,blog}/` or `src/data/profile.ts`, run `npm run check && npm test && npm run build && npm run check:budgets`, and push via PR or `main`.
2. **Weekly Academic Sync (`.github/workflows/sync-academics.yml`):**
   - Runs every **Sunday at `03:00 UTC`** (plus manual `workflow_dispatch`).
   - Any new ORCID work not listed in `src/data/publications-seed.json` is staged in `staging/pending-works.json` and opens a PR (`chore/weekly-academic-sync`) for owner review—**never auto-published**.
   - On any API outage, rate limit, or schema error, atomic replacement aborts and the last-good JSON snapshot is preserved.

---

## 4. Rollback Procedures

- **Instant Cloudflare Pages Rollback (< 10 seconds):** Cloudflare Dashboard → **Workers & Pages** → select project → **Deployments** → `⋮` on previous healthy deployment → **Rollback to this deployment**.
- **Git Revert Rollback:** `git revert <commit-sha> && git push origin main` (triggers clean Cloudflare rebuild).
- **Archival Static Fallback:** `dist/` is self-contained static HTML/CSS/JS/WOFF2/JSON and can be hosted on GitHub Pages if ever needed (note GitHub Pages ignores `_headers`, so Cloudflare Pages remains recommended).

---

## 5. Periodic Maintenance Schedule

- **Weekly:** Confirm `.github/workflows/sync-academics.yml` status and review any `chore/weekly-academic-sync` PRs.
- **Monthly:** Run `npm outdated` / dependency audit in a branch, run `npm test && npm run check && npm run build && npm run check:budgets`, and verify OpenAlex/Crossref API quota notices.
- **Quarterly:** Review academic availability statement, affiliations, software licenses, gallery captions, and Bengali/Hindi translations.
