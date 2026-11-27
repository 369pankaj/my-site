# Design Tokens & Accessibility Specification

All visual tokens are defined in [tokens.css](file:///data/data/com.termux/files/home/pankaj-research-platform/design-prototypes/tokens.css) and verified programmatically via [verify-contrast.py](file:///data/data/com.termux/files/home/pankaj-research-platform/design-prototypes/verify-contrast.py).

## 1. Typography & Self-Hosting Policy (Phase 3 Contract)

- **Display Serif:** `Cormorant Garamond` (editorial headings, hero name, tagline)
- **Body & UI Sans:** `Inter` (body copy, navigation, controls)
- **Monospace:** `IBM Plex Mono` (DOIs, citation counts, molecular coordinates, timestamps)
- **Indic Scripts (Locale-Conditional):**
  - `/bn/` loads `Noto Sans Bengali` (`line-height: 1.75` for Bengali ascenders/matras)
  - `/hi/` loads `Noto Sans Devanagari` (`line-height: 1.75` for Devanagari Shirorekha clarity)
  - **Performance Guardrail:** Bengali and Devanagari WOFF2 subsets are **never** fetched on `/en/` routes. All production fonts will be self-hosted WOFF2 subsets (`font-src 'self'`).
- **Reading Measure & Grid:** `--max-width: 1200px`, `--measure: 68ch`, `4px / 8px` spacing scale, fluid `clamp()` type scale.

## 2. Measured WCAG 2.2 AA Contrast Results

Executed on `2026-11-27` (`python3 design-prototypes/verify-contrast.py` — **29/29 required pairs PASSED**):

### Light Mode (`:root` Default — Editorial Ivory)

| Token Pair | Foreground | Background | Measured Ratio | Grade | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--text-primary` on `--bg-canvas` | `#14243D` | `#F8F5EE` | **14.29:1** | AAA | Primary headings & body |
| `--text-primary` on `--bg-surface` | `#14243D` | `#FFFFFF` | **15.56:1** | AAA | Card headings & body |
| `--text-primary` on `--bg-subtle` | `#14243D` | `#EFEAE0` | **12.98:1** | AAA | Tags & subtle panels |
| `--text-secondary` on `--bg-canvas` | `#515C6A` | `#F8F5EE` | **6.24:1** | AA | Secondary prose & captions |
| `--text-secondary` on `--bg-surface` | `#515C6A` | `#FFFFFF` | **6.80:1** | AA | Card metadata |
| `--color-slate-muted` on `--bg-surface` | `#66717E` | `#FFFFFF` | **4.97:1** | AA | Spec slate strictly on `#FFFFFF` |
| `--accent-gold-text` on `--bg-canvas` | `#745D28` | `#F8F5EE` | **5.78:1** | AA | Eyebrows, links, gold text |
| `--accent-gold-text` on `--bg-surface` | `#745D28` | `#FFFFFF` | **6.29:1** | AA | Card gold labels |
| `--text-on-navy` on Primary CTA | `#F8F5EE` | `#14243D` | **14.29:1** | AAA | Primary buttons |
| `--badge-verified-text` on `--badge-verified-bg` | `#1E4D35` | `#E7EFEA` | **8.27:1** | AAA | Verification status badges |
| `--badge-warning-text` on `--badge-warning-bg` | `#6B4F14` | `#F5EBD6` | **6.44:1** | AA | Pending/caution badges |
| `--focus-ring` on `--bg-canvas` | `#14243D` | `#F8F5EE` | **14.29:1** | AAA | Keyboard focus outline |
| `--accent-gold-decorative` on `--bg-canvas` | `#B39A63` | `#F8F5EE` | **2.50:1** | *Decorative Only* | Hairlines, dividers, SVG bonds (never text) |

### Dark Mode (`[data-theme="dark"]` — Midnight Navy)

| Token Pair | Foreground | Background | Measured Ratio | Grade | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--text-primary` on `--bg-canvas` | `#F8F5EE` | `#0E1A2B` | **16.05:1** | AAA | Primary headings & body |
| `--text-primary` on `--bg-surface` | `#F8F5EE` | `#14243D` | **14.29:1** | AAA | Card headings & body |
| `--text-secondary` on `--bg-canvas` | `#B8C4D4` | `#0E1A2B` | **9.89:1** | AAA | Secondary prose & captions |
| `--text-secondary` on `--bg-surface` | `#B8C4D4` | `#14243D` | **8.81:1** | AAA | Card metadata |
| `--accent-gold-text` on `--bg-canvas` | `#D4BE8A` | `#0E1A2B` | **9.60:1** | AAA | Eyebrows, links, gold text |
| `--accent-gold-text` on `--bg-surface` | `#D4BE8A` | `#14243D` | **8.55:1** | AAA | Card gold labels |
| `--accent-gold-decorative` on `--bg-canvas` | `#B39A63` | `#0E1A2B` | **6.43:1** | AA | UI borders & graphical gold |
| `--text-on-navy` on Primary CTA | `#0E1A2B` | `#F8F5EE` | **16.05:1** | AAA | Primary buttons |
| `--focus-ring` on `--bg-canvas` | `#D4BE8A` | `#0E1A2B` | **9.60:1** | AAA | Keyboard focus outline |
