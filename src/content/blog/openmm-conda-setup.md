---
slugId: openmm-conda-setup
title: Installing OpenMM via Conda for GPU/CPU Molecular Dynamics
summary: Step-by-step Conda installation and verification workflow for OpenMM and PDBFixer on Linux workstations.
publishedDate: "2025-01-15"
category: tutorial
tags:
  - OpenMM
  - Conda
  - Molecular Dynamics
sourceProvenance: Migrated from sites.google.com/view/pankajadhikary/tricks-tutorials
---

## Step 1: Install Miniconda or Anaconda

Download and run the latest Linux installer:

```bash
wget https://repo.anaconda.com/archive/Anaconda3-<INSTALLER_VERSION>-Linux-x86_64.sh
bash Anaconda3-<INSTALLER_VERSION>-Linux-x86_64.sh
```

Reload your shell configuration (`source ~/.bashrc`).

## Step 2: Install OpenMM & PDBFixer

```bash
conda install -c conda-forge openmm pdbfixer flask
```

## Step 3: Verify Installation

```bash
python -m openmm.testInstallation
```
