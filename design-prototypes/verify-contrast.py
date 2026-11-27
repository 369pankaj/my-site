#!/usr/bin/env python3
"""Automated WCAG 2.2 AA/AAA contrast verification for tokens.css."""

import sys

def hex_to_rgb(hex_color: str) -> tuple[float, float, float]:
    h = hex_color.lstrip('#')
    return tuple(int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4))

def linearize(channel: float) -> float:
    return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4

def luminance(hex_color: str) -> float:
    r, g, b = (linearize(c) for c in hex_to_rgb(hex_color))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def contrast_ratio(fg: str, bg: str) -> float:
    l1, l2 = luminance(fg), luminance(bg)
    lighter, darker = max(l1, l2), min(l1, l2)
    return (lighter + 0.05) / (darker + 0.05)

# (theme, label, fg, bg, min_required, usage_note)
CHECKS = [
    # Light Mode (Default: Editorial Ivory)
    ("Light", "--text-primary on --bg-canvas", "#14243D", "#F8F5EE", 4.5, "Normal text / headings"),
    ("Light", "--text-primary on --bg-surface", "#14243D", "#FFFFFF", 4.5, "Card headings / body"),
    ("Light", "--text-primary on --bg-subtle", "#14243D", "#EFEAE0", 4.5, "Tag / muted panel text"),
    ("Light", "--text-secondary on --bg-canvas", "#515C6A", "#F8F5EE", 4.5, "Secondary prose / captions"),
    ("Light", "--text-secondary on --bg-surface", "#515C6A", "#FFFFFF", 4.5, "Card secondary metadata"),
    ("Light", "--text-secondary on --bg-subtle", "#515C6A", "#EFEAE0", 4.5, "Subtle panel metadata"),
    ("Light", "--color-slate-muted on --bg-surface", "#66717E", "#FFFFFF", 4.5, "Spec slate strictly on white card"),
    ("Light", "--accent-gold-text on --bg-canvas", "#745D28", "#F8F5EE", 4.5, "Eyebrows / gold text links"),
    ("Light", "--accent-gold-text on --bg-surface", "#745D28", "#FFFFFF", 4.5, "Card gold labels"),
    ("Light", "--accent-gold-text on --bg-subtle", "#745D28", "#EFEAE0", 4.5, "Subtle gold labels"),
    ("Light", "--text-on-navy on Primary CTA (#14243D)", "#F8F5EE", "#14243D", 4.5, "Primary button"),
    ("Light", "--badge-verified-text on --badge-verified-bg", "#1E4D35", "#E7EFEA", 4.5, "Verified badge"),
    ("Light", "--badge-warning-text on --badge-warning-bg", "#6B4F14", "#F5EBD6", 4.5, "Pending/caution badge"),
    ("Light", "--focus-ring on --bg-canvas", "#14243D", "#F8F5EE", 3.0, "Focus indicator >= 3:1"),

    # Dark Mode (Midnight Navy)
    ("Dark", "--text-primary on --bg-canvas", "#F8F5EE", "#0E1A2B", 4.5, "Normal text / headings"),
    ("Dark", "--text-primary on --bg-surface", "#F8F5EE", "#14243D", 4.5, "Card headings / body"),
    ("Dark", "--text-primary on --bg-subtle", "#F8F5EE", "#1B2E4B", 4.5, "Subtle panel text"),
    ("Dark", "--text-secondary on --bg-canvas", "#B8C4D4", "#0E1A2B", 4.5, "Secondary prose / captions"),
    ("Dark", "--text-secondary on --bg-surface", "#B8C4D4", "#14243D", 4.5, "Card secondary metadata"),
    ("Dark", "--text-secondary on --bg-subtle", "#B8C4D4", "#1B2E4B", 4.5, "Subtle panel metadata"),
    ("Dark", "--accent-gold-text on --bg-canvas", "#D4BE8A", "#0E1A2B", 4.5, "Eyebrows / gold text links"),
    ("Dark", "--accent-gold-text on --bg-surface", "#D4BE8A", "#14243D", 4.5, "Card gold labels"),
    ("Dark", "--accent-gold-text on --bg-subtle", "#D4BE8A", "#1B2E4B", 4.5, "Subtle gold labels"),
    ("Dark", "--accent-gold-decorative on --bg-canvas", "#B39A63", "#0E1A2B", 3.0, "UI / graphical gold >= 3:1"),
    ("Dark", "--accent-gold-decorative on --bg-surface", "#B39A63", "#14243D", 3.0, "UI / graphical gold >= 3:1"),
    ("Dark", "--text-on-navy on Primary CTA (#F8F5EE)", "#0E1A2B", "#F8F5EE", 4.5, "Primary button"),
    ("Dark", "--badge-verified-text on --badge-verified-bg", "#A5DFC0", "#17382A", 4.5, "Verified badge"),
    ("Dark", "--badge-warning-text on --badge-warning-bg", "#EAD196", "#3B2E14", 4.5, "Pending/caution badge"),
    ("Dark", "--focus-ring on --bg-canvas", "#D4BE8A", "#0E1A2B", 3.0, "Focus indicator >= 3:1"),
]

# Informational checks (decorative-only tokens verified not to be used for text)
INFO_CHECKS = [
    ("Info", "Spec #B39A63 on Light #F8F5EE (DECORATIVE ONLY)", "#B39A63", "#F8F5EE"),
    ("Info", "Spec #66717E on Light #F8F5EE (DECORATIVE/LARGE ONLY)", "#66717E", "#F8F5EE"),
]

def main() -> int:
    failures = 0
    print(f"{'Theme':<6} | {'Token Pair':<46} | {'Ratio':>7} | {'Min':>5} | {'Status':<6} | Usage")
    print("-" * 115)
    for theme, label, fg, bg, req, note in CHECKS:
        ratio = contrast_ratio(fg, bg)
        ok = ratio >= req
        if not ok:
            failures += 1
        grade = "AAA" if ratio >= 7.0 else ("AA" if ratio >= 4.5 else ("UI-AA" if ratio >= 3.0 else "FAIL"))
        status = f"PASS({grade})" if ok else "FAIL"
        print(f"{theme:<6} | {label:<46} | {ratio:6.2f}:1 | {req:4.1f} | {status:<10} | {note}")

    print("-" * 115)
    for theme, label, fg, bg in INFO_CHECKS:
        ratio = contrast_ratio(fg, bg)
        print(f"{theme:<6} | {label:<46} | {ratio:6.2f}:1 |  N/A | INFO       | Never use for small body text")

    if failures:
        print(f"\nFAILED: {failures} required token pair(s) below WCAG 2.2 AA threshold.")
        return 1
    print(f"\nALL {len(CHECKS)} REQUIRED TOKEN PAIRS PASSED WCAG 2.2 AA.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
