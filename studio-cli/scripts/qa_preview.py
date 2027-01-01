#!/usr/bin/env python3
"""
Stage 5 Diagnostic Preview Generator (qa_preview.py)
Generates:
  1. preview_150px.png      — 150px wide mobile feed scroll-stop thumbnail
  2. preview_silhouette.png — solid black extracted silhouette for 20-30 ft squint test
"""

import argparse
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image


def hex_to_rgb(hex_str: str) -> tuple[int, int, int]:
    clean = hex_str.strip().lstrip("#")
    return (int(clean[0:2], 16), int(clean[2:4], 16), int(clean[4:6], 16))


def flood_fill_bg_mask(rgb: np.ndarray, bg_rgb: tuple[int, int, int], tol: float = 34.0) -> np.ndarray:
    """
    Border-seeded BFS background mask so interior dark keylines/eyes remain protected.
    Returns boolean mask where True = background.
    """
    h, w, _ = rgb.shape
    bg_arr = np.array(bg_rgb, dtype=np.float32)
    dist = np.linalg.norm(rgb.astype(np.float32) - bg_arr, axis=2)
    candidate = dist <= tol

    visited = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()

    # Seed perimeter pixels
    for x in range(w):
        if candidate[0, x] and not visited[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if candidate[h - 1, x] and not visited[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if candidate[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if candidate[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and candidate[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    return visited


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate 150px scroll-stop and silhouette previews.")
    parser.add_argument("--input", required=True, help="Path to raw_v1.png / raw_v2.png")
    parser.add_argument("--out-150", required=True, help="Output path for 150px preview PNG")
    parser.add_argument("--out-silhouette", required=True, help="Output path for solid black silhouette PNG")
    parser.add_argument("--bg-hex", default="#000000", help="Knockout background hex color")
    args = parser.parse_args()

    img = Image.open(args.input).convert("RGBA")
    w, h = img.size

    # 1. 150px wide mobile scroll-stop preview
    target_w = 150
    target_h = max(1, round(h * (target_w / float(w))))
    preview_150 = img.resize((target_w, target_h), Image.Resampling.LANCZOS)
    Path(args.out_150).parent.mkdir(parents=True, exist_ok=True)
    preview_150.save(args.out_150, format="PNG", optimize=True)

    # 2. Solid black silhouette (downscale first for crisp fast BFS, then save 600px wide)
    sil_w = min(600, w)
    sil_h = max(1, round(h * (sil_w / float(w))))
    work_img = img.resize((sil_w, sil_h), Image.Resampling.BILINEAR)
    arr = np.array(work_img)
    rgb = arr[:, :, :3]
    alpha = arr[:, :, 3]

    bg_rgb = hex_to_rgb(args.bg_hex)
    bg_mask = flood_fill_bg_mask(rgb, bg_rgb, tol=36.0) | (alpha < 128)
    fg_mask = ~bg_mask

    sil = np.full((sil_h, sil_w, 3), (250, 249, 246), dtype=np.uint8)  # warm gallery paper #FAF9F6
    sil[fg_mask] = (24, 24, 27)  # solid primary ink #18181B
    Path(args.out_silhouette).parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(sil, mode="RGB").save(args.out_silhouette, format="PNG", optimize=True)


if __name__ == "__main__":
    main()
