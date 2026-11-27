---
slugId: terminal-free-rotaxane
name: Terminal-Free-Rotaxane
repoUrl: https://github.com/369pankaj/Terminal-Free-Rotaxane
language: Shell / AMBER
license: MIT
releaseStatus: public-repo
summary: Input files and parameterization scripts to generate AMBER force-field parameters for Rotaxane[2] and run molecular dynamics and metadynamics simulations.
relatedSystems:
  - proteins
verifiedAt: "2026-11-27"
---

## Overview

`Terminal-Free-Rotaxane` provides reproducible shell scripts and AMBER input templates to derive RESP-based force-field parameters for Rotaxane[2] and set up MD and metadynamics simulations.

## Verified Repository Contents

- `resp_opt_mk_esp.sh` — Geometry optimization and electrostatic potential generation workflow
- `tleap.in` — AMBER `tleap` topology and coordinate preparation
- `quick_check.sh` — Sanity verification helper
- `LICENSE` — MIT License
