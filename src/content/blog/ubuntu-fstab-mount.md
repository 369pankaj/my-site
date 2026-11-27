---
slugId: ubuntu-fstab-mount
title: Configuring Persistent Storage Mount Points on Ubuntu via /etc/fstab
summary: Safely identifying partition UUIDs with blkid and configuring persistent ext4 mounts on Ubuntu workstations.
publishedDate: "2024-09-10"
category: hpc
tags:
  - Linux
  - Ubuntu
  - Workstation Admin
sourceProvenance: Migrated from sites.google.com/view/pankajadhikary/tricks-tutorials
---

## Step 1: Identify Partition UUID

```bash
sudo blkid
```

## Step 2: Update `/etc/fstab`

Append a persistent UUID entry (avoiding fragile `/dev/sdX` device names):

```text
UUID="xxxx-xxxx" /path/to/mount_point ext4 defaults 0 0
```

## Step 3: Reload and Mount

```bash
sudo systemctl daemon-reload && sudo mount -a
```
