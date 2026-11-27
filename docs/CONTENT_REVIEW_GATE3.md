# Gate 3 Public Content & Translation Review Package

This checklist summarizes all built content across `/en/`, `/bn/`, and `/hi/` for **Gate 3 Owner Approval** prior to Phase 9 Independent QA and Gate 4 Deployment.

---

## 1. Built Localized Routes (21 pages × 3 locales + `/`, `/404`, `/sitemap-index.xml`)

- `/en/`, `/bn/`, `/hi/` (Homepage with `MolecularHero`, 4 system cards, verified publications, software, timeline, teaching/blog highlights, gallery placeholders)
- `/{en,bn,hi}/about/` (HTML academic profile only — no PDF CV)
- `/{en,bn,hi}/research/` + `/urea/`, `/tmao/`, `/dmso/`, `/proteins/` (published findings on `urea`; broad public objectives only on `tmao`, `dmso`, `proteins`; click-to-load `MoleculeViewer3D`)
- `/{en,bn,hi}/publications/` + `/urea-aggregation-spectral-signature-2026/` + `/urea-water-vibrational-spectroscopy-2024/` (source-labeled counts, ranked citing papers, `CitationNetwork`, `CitationGeography`)
- `/{en,bn,hi}/software/` + `/hydrogen-bond-configurational-analysis/` + `/terminal-free-rotaxane/`
- `/{en,bn,hi}/achievements/`, `/teaching/`, `/blog/` (+ `/openmm-conda-setup/`, `/ubuntu-fstab-mount/`), `/collaborations/`, `/gallery/`, `/contact/` (with `.vcf` vCard), `/search/` (non-generative), `/privacy/`, `/offline/`, `/404/`

---

## 2. Provenance & Confidentiality Classification

### Verified Public Records (Live API / Authoritative Sources)
- **ORCID `0000-0001-8429-3266`:** IIT Tirupati Dept. of Chemistry PMRF appointment (`2022-08-01` to `2027-07-31`).
- **Publication 1:** `10.1063/5.0311674` (*J. Chem. Phys.* **164**, 144901, 2026-04-08, Pankaj Adhikary & Rajib Biswas; Crossref `0`, OpenAlex `0`) + linked preprint `arXiv:2507.21539`.
- **Publication 2:** `10.1016/j.chphi.2024.100609` (*Chem. Phys. Impact* **8**, 100609, 2024-06, Pankaj Adhikary, Kambham Devendra Reddy, Rajib Biswas; Crossref `4`, OpenAlex `4` = `3` independent across `US`/`IN`/`KR` + `1` self-citation).
- **Public Software (`github.com/369pankaj`):** `Hydrogen-Bond-Configurational-Analysis` (Python, rendered honestly as `License: Unspecified`) and `Terminal-Free-Rotaxane` (Shell/AMBER, `MIT`).
- **Molecular Coordinates (`public/data/molecules/provenance.json`):** PubChem CIDs `962` (Water), `1176` (Urea), `1145` (TMAO), `679` (DMSO); RCSB PDB `1UBQ` (provisional protein reference).

### Strictly Excluded (Zero Matches in Built Output)
- `Azurin-Tmao` (HTTP 404 / private repository)
- Personal email (`pankajadhikary16@gmail.com`) and residential/hostel address (`Malhaar G-Hostel`)
- Unpublished manuscript drafts and supporting information files in local Android Downloads
- Forked repositories and private discovery notes

---

## 3. Items Requiring Owner Confirmation at Gate 3

1. **Professional Portrait Photograph:** Supply high-resolution portrait (EXIF will be stripped via `scripts/strip-exif.py`).
2. **Approved Academic Email & Exact LinkedIn URL:** Confirm `cy22d506@iittp.ac.in` (or preferred academic email) and exact LinkedIn profile URL for `/contact/` and `.vcf` vCard.
3. **Candidate Academic Claims (from existing Google Site):** Confirm exact dates/wording for Project Assistant (Jan–Jul 2022), M.Sc. Gold Medalist (Univ. of Kalyani 2019–2021), B.Sc. (Calcutta Univ. 2015–2018), DST-INSPIRE Fellowship, SMCB/Tachyon/TCS poster awards, GRC/IBS/MWQC conference entries, TA courses (`CY5210`, `CY101L`, VGDC, Univ. of Kalyani, GATE XE-A), and collaborator list.
4. **Broad Ongoing Objectives (`tmao`, `dmso`, `proteins`):** Confirm or refine the public objective summaries and preferred PDB ID (currently provisional `1UBQ`).
5. **Approved Plot Datasets (Optional):** Supply approved CSV/JSON data + units/provenance if interactive Plotly figures should appear on `/research/urea/` or other system pages.
6. **Gallery Photographs & Consent:** Supply EXIF-clean conference/campus photographs and captions.
7. **Software License (`Hydrogen-Bond-Configurational-Analysis`):** Confirm whether to keep `License: Unspecified` or add a `LICENSE` file on GitHub.
8. **Bengali (`/bn/`) & Hindi (`/hi/`) Translations:** Review UI translations in `src/i18n/{bn,hi}.json` and confirm whether long-form research/blog body prose should stay English-fallback or be translated for Gate 3.
