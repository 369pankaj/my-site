#!/usr/bin/env python3
"""Strip EXIF / GPS / camera metadata from photographs before publishing."""
import sys
from pathlib import Path
from PIL import Image


def strip_file(src: Path, dst: Path) -> None:
    with Image.open(src) as img:
        clean = Image.new(img.mode, img.size)
        clean.putdata(list(img.getdata()))
        clean.save(dst, format=img.format or "JPEG", optimize=True)


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: strip-exif.py <input_image> <output_image>")
        sys.exit(2)
    strip_file(Path(sys.argv[1]), Path(sys.argv[2]))
    print(f"EXIF stripped -> {sys.argv[2]}")
