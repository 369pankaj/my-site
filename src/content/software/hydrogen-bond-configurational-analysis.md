---
slugId: hydrogen-bond-configurational-analysis
name: Hydrogen-Bond-Configurational-Analysis
repoUrl: https://github.com/369pankaj/Hydrogen-Bond-Configurational-Analysis
language: Python
license: Unspecified
releaseStatus: public-repo
summary: Hydrogen-bond free energies (strengths) computed directly from GROMACS trajectories via the reversible-work / PMF method (Sapir & Harries; Olgenblum et al.), validated on 4 M urea/water and generalized to binary, ternary, and protein systems.
relatedSystems:
  - urea
  - tmao
  - dmso
  - proteins
verifiedAt: "2026-11-27"
---

## Overview

`Hydrogen-Bond-Configurational-Analysis` computes hydrogen-bond free energies (strengths) directly from GROMACS trajectories using the reversible-work / PMF convention of Sapir & Harries (*J. Chem. Theory Comput.* **2017**, 13, 2851) and Olgenblum et al. (*JCTC* **2020**, 16, 1249).

## Verified Repository Contents

- `hb_run.py`, `hb_pmf_traj.py`, `hb_strength.py` — Trajectory processing and PMF strength analysis
- `molecules.yaml`, `systems.yaml` — Chemistry registry supporting binary osmolyte–water mixtures (urea, TMAO, DMSO, betaine), ternary mixtures, and protein-containing systems
- `validate.py` — Reproduces committed Fortran reference grids on 4 M urea/water to 4 decimal places
- `run_hb.sh`, `config.sh`, `submit.slurm` — Execution and HPC workflow helpers

## Licensing Notice

Per the public GitHub repository metadata verified on `2026-11-27`, no `LICENSE` file is currently present in the repository (`License: Unspecified`). Contact the author or check the upstream repository before redistribution.
