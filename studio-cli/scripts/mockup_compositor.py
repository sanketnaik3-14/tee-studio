#!/usr/bin/env python3
"""
Stage 6B — Studio Flat-Lay & Macro Ink-Weave Compositor (mockup_compositor.py)
Generates storefront-ready 896x1200 WebP assets (~100–130 KB target):
  1. flatlay_studio.webp (896x1200) using blurred grayscale displacement map
     + multiply/luminosity cotton-weave blend (Blend If equivalent).
  2. macro_weave.webp    (896x1200) zoomed crop matching ProductCard hoverImage aspect
     ratio so hover never crops unexpectedly.
"""

import argparse
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter


def save_webp_target_size(
    img: Image.Image,
    out_path: Path,
    target_max_kb: int = 130,
    initial_quality: int = 84,
    min_quality: int = 56,
) -> int:
    """Encodes RGB image as WebP targeting <= target_max_kb (~100–130 KB)."""
    out_path.parent.mkdir(parents=True, exist_ok=True)
    rgb = img.convert("RGB")
    target_bytes = target_max_kb * 1024
    best_bytes = b""

    for q in range(initial_quality, min_quality - 1, -4):
        buf = BytesIO()
        rgb.save(buf, format="WEBP", quality=q, method=6)
        raw = buf.getvalue()
        best_bytes = raw
        if len(raw) <= target_bytes:
            break

    out_path.write_bytes(best_bytes)
    return len(best_bytes)


def hex_to_rgb(hex_str: str) -> tuple[int, int, int]:
    clean = hex_str.strip().lstrip("#")
    return (int(clean[0:2], 16), int(clean[2:4], 16), int(clean[4:6], 16))


def generate_procedural_cotton_flatlay(
    width: int, height: int, blank_rgb: tuple[int, int, int]
) -> Image.Image:
    """
    Creates a realistic studio flat-lay tee canvas with subtle garment-dyed cotton weave
    and organic vertical drape folds when no external template photo is provided.
    """
    rng = np.random.default_rng(1717)
    y = np.linspace(0, 1, height, dtype=np.float32)[:, None]
    x = np.linspace(0, 1, width, dtype=np.float32)[None, :]

    # Gentle organic garment fold shading
    folds = (
        0.04 * np.sin(x * 11.0 + y * 2.2)
        + 0.025 * np.cos(x * 23.0 - y * 4.5)
        + 0.02 * np.sin(y * 7.5)
    )
    # Fine ring-spun jersey knit grain
    fine_grain = rng.normal(0.0, 0.018, size=(height, width)).astype(np.float32)
    rib_wave = 0.012 * np.sin(x * width * 0.85)
    shade = np.clip(1.0 + folds + fine_grain + rib_wave, 0.84, 1.14)

    base = np.zeros((height, width, 3), dtype=np.float32)
    for c in range(3):
        base[:, :, c] = np.clip(blank_rgb[c] * shade, 0, 255)

    # Soft studio gallery paper border around torso flat-lay
    gallery = np.full((height, width, 3), (242, 239, 233), dtype=np.float32)
    pad_x = int(width * 0.08)
    pad_y = int(height * 0.06)
    gallery[pad_y : height - pad_y, pad_x : width - pad_x] = base[
        pad_y : height - pad_y, pad_x : width - pad_x
    ]
    return Image.fromarray(gallery.astype(np.uint8), mode="RGB")


def apply_displacement_map(
    art_rgba: np.ndarray, disp_gray: np.ndarray, strength: float = 4.0
) -> np.ndarray:
    """Applies subtle pixel displacement driven by blurred fabric fold luminance."""
    h, w, _ = art_rgba.shape
    norm = (disp_gray.astype(np.float32) - 127.5) / 127.5
    yy, xx = np.meshgrid(np.arange(h, dtype=np.float32), np.arange(w, dtype=np.float32), indexing="ij")
    src_x = np.clip(np.round(xx + norm * strength), 0, w - 1).astype(np.int32)
    src_y = np.clip(np.round(yy + norm * (strength * 0.5)), 0, h - 1).astype(np.int32)
    return art_rgba[src_y, src_x]


def main() -> None:
    parser = argparse.ArgumentParser(description="Composite 300 DPI print onto 896x1200 flat-lay + macro weave WebPs.")
    parser.add_argument("--print-png", required=True, help="Path to print_ready_300dpi.png")
    parser.add_argument("--out-flatlay", required=True, help="Output 896x1200 studio flatlay WebP")
    parser.add_argument("--out-macro", required=True, help="Output 896x1200 macro weave WebP")
    parser.add_argument("--blank-hex", required=True, help="Garment blank hex color")
    parser.add_argument("--template", default="", help="Optional local flat-lay template image")
    parser.add_argument("--width", type=int, default=896, help="Output WebP width (default 896)")
    parser.add_argument("--height", type=int, default=1200, help="Output WebP height (default 1200)")
    parser.add_argument("--max-kb", type=int, default=130, help="Target max WebP file size in KB (default 130)")
    args = parser.parse_args()

    fw, fh = args.width, args.height
    blank_rgb = hex_to_rgb(args.blank_hex)

    if args.template and Path(args.template).exists():
        base_img = Image.open(args.template).convert("RGB").resize((fw, fh), Image.Resampling.LANCZOS)
    else:
        base_img = generate_procedural_cotton_flatlay(fw, fh, blank_rgb)

    # Load 300 DPI print and trim dead transparent margins
    art = Image.open(args.print_png).convert("RGBA")
    bbox = art.getbbox()
    if bbox:
        art = art.crop(bbox)

    # Ergonomic chest placement box (upper-center torso, collar drop respected)
    box_w = int(fw * 0.50)
    box_h = int(fh * 0.48)
    aw, ah = art.size
    scale = min(box_w / float(aw), box_h / float(ah))
    rw = max(1, round(aw * scale))
    rh = max(1, round(ah * scale))
    art_resized = art.resize((rw, rh), Image.Resampling.LANCZOS)

    px = (fw - rw) // 2
    py = int(fh * 0.22)

    # Extract local fabric patch for blurred grayscale displacement + cotton weave Blend-If luminosity
    patch_img = base_img.crop((px, py, px + rw, py + rh))
    disp_img = patch_img.convert("L").filter(ImageFilter.GaussianBlur(radius=3))
    disp_arr = np.array(disp_img)

    art_arr = np.array(art_resized)
    warped = apply_displacement_map(art_arr, disp_arr, strength=3.5)

    # Cotton-weave luminosity absorption blend (matte water-based DTG look)
    patch_arr = np.array(patch_img).astype(np.float32)
    patch_lum = (0.299 * patch_arr[:, :, 0] + 0.587 * patch_arr[:, :, 1] + 0.114 * patch_arr[:, :, 2])
    mean_lum = max(1.0, float(np.mean(patch_lum)))
    weave_mod = np.clip(0.88 + 0.12 * (patch_lum / mean_lum), 0.78, 1.08)[:, :, None]

    blended_rgb = np.clip(warped[:, :, :3].astype(np.float32) * weave_mod, 0, 255)
    alpha_f = (warped[:, :, 3:4].astype(np.float32) / 255.0) * 0.96  # subtle matte ink soak into fibers
    composited_patch = np.clip(blended_rgb * alpha_f + patch_arr * (1.0 - alpha_f), 0, 255).astype(np.uint8)

    flatlay_out = base_img.copy()
    flatlay_out.paste(Image.fromarray(composited_patch, mode="RGB"), (px, py))

    save_webp_target_size(flatlay_out, Path(args.out_flatlay), target_max_kb=args.max_kb)

    # 2. 896x1200 Macro Tactile Weave Crop matching flatlay/hero aspect ratio (zero ProductCard hover distortion)
    aspect = fw / float(fh)
    crop_h = min(fh, max(int(rh * 0.85), int(fh * 0.42)))
    crop_w = min(fw, max(1, round(crop_h * aspect)))
    center_x = px + rw // 2
    center_y = py + rh // 2
    mx = max(0, min(fw - crop_w, center_x - crop_w // 2))
    my = max(0, min(fh - crop_h, center_y - crop_h // 2))
    macro_crop = flatlay_out.crop((mx, my, mx + crop_w, my + crop_h)).resize(
        (fw, fh), Image.Resampling.LANCZOS
    )
    save_webp_target_size(macro_crop, Path(args.out_macro), target_max_kb=args.max_kb)


if __name__ == "__main__":
    main()
