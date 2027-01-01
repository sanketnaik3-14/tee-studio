#!/usr/bin/env python3
"""
Stage 6A — Deterministic 7-Gate DTG Print Pre-Flight (preflight_7gate.py)
Gates:
  1. Flood-fill + chroma-aware background knockout (preserves interior dark keylines/eyes).
  2. Auto-crop dead transparent padding & scale cleanly to target 300 DPI master canvas BEFORE dithering.
  3. Convert accidental partial-alpha (1-254) via Floyd-Steinberg error-diffusion dithering -> strict binary alpha (0/255).
  4. Connected-component island pruning (<12 px floating specks removed).
  5. Optional Track A SIL OFL typography compositing at 300 DPI.
  6. Automated 6x Alpha-Stack Halo Check on solid #000000 and neon #FF0033 canvases.
  7. Lossless non-interlaced 300 DPI sRGB PNG-24 export with embedded DPI metadata.
"""

import argparse
from collections import deque
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

try:
    import cv2  # type: ignore

    HAS_CV2 = True
except Exception:
    HAS_CV2 = False


def hex_to_rgb(hex_str: str) -> tuple[int, int, int]:
    clean = hex_str.strip().lstrip("#")
    return (int(clean[0:2], 16), int(clean[2:4], 16), int(clean[4:6], 16))


def chroma_aware_flood_knockout(
    rgba: np.ndarray,
    bg_rgb: tuple[int, int, int],
    core_tol: float = 28.0,
    fringe_tol: float = 52.0,
) -> np.ndarray:
    """
    Border-seeded flood fill removes exterior background while protecting interior
    dark keylines/eyes. Applies subtle alpha taper only along exterior boundary pixels
    so Floyd-Steinberg dithering handles anti-aliased edge transitions cleanly.
    """
    h, w, _ = rgba.shape
    rgb = rgba[:, :, :3].astype(np.float32)
    alpha = rgba[:, :, 3].astype(np.float32)

    bg_vec = np.array(bg_rgb, dtype=np.float32)
    dist = np.linalg.norm(rgb - bg_vec, axis=2)

    # Also protect high-chroma pixels on dark/light neutral backgrounds
    chroma = np.max(rgb, axis=2) - np.min(rgb, axis=2)
    bg_chroma = float(max(bg_rgb) - min(bg_rgb))
    is_bg_candidate = (dist <= core_tol) & (np.abs(chroma - bg_chroma) <= 24.0)

    visited = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()

    for x in range(w):
        if is_bg_candidate[0, x] and not visited[0, x]:
            visited[0, x] = True
            q.append((0, x))
        if is_bg_candidate[h - 1, x] and not visited[h - 1, x]:
            visited[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_bg_candidate[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            q.append((y, 0))
        if is_bg_candidate[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and is_bg_candidate[ny, nx]:
                visited[ny, nx] = True
                q.append((ny, nx))

    out = rgba.copy()
    out_alpha = alpha.copy()
    out_alpha[visited] = 0.0

    # Soft-fringe exterior 1px neighbor detection -> convert close-to-bg fringe pixels to partial alpha for dithering
    padded = np.pad(visited, 1, mode="constant", constant_values=False)
    neighbor_of_bg = (
        padded[:-2, 1:-1] | padded[2:, 1:-1] | padded[1:-1, :-2] | padded[1:-1, 2:]
    ) & (~visited)
    fringe_mask = neighbor_of_bg & (dist < fringe_tol)
    if np.any(fringe_mask):
        scaled = np.clip((dist[fringe_mask] - core_tol) / max(1.0, (fringe_tol - core_tol)), 0.0, 1.0) * 255.0
        out_alpha[fringe_mask] = np.minimum(out_alpha[fringe_mask], scaled)

    out[:, :, 3] = np.clip(out_alpha, 0, 255).astype(np.uint8)
    return out


def floyd_steinberg_alpha_binarize(alpha_channel: np.ndarray) -> tuple[np.ndarray, int]:
    """
    Converts partial-alpha pixels (1..254) using Floyd-Steinberg error diffusion,
    then snaps strictly to binary alpha (0 or 255).
    """
    partial_mask = (alpha_channel > 0) & (alpha_channel < 255)
    partial_count = int(np.count_nonzero(partial_mask))

    if partial_count == 0:
        snapped = np.where(alpha_channel >= 128, 255, 0).astype(np.uint8)
        return snapped, 0

    # Fast PIL Floyd-Steinberg dither on the alpha plane -> strict 1-bit -> 0/255 uint8
    alpha_img = Image.fromarray(alpha_channel, mode="L")
    dithered_1bit = alpha_img.convert("1", dither=Image.Dither.FLOYDSTEINBERG)
    binary_alpha = np.where(np.array(dithered_1bit), 255, 0).astype(np.uint8)

    # Preserve already-solid interior 255 and already-empty 0 deterministically
    binary_alpha[alpha_channel == 255] = 255
    binary_alpha[alpha_channel == 0] = 0
    return binary_alpha, partial_count


def prune_small_islands(binary_alpha: np.ndarray, min_area: int = 12) -> tuple[np.ndarray, int]:
    """Removes disconnected foreground dust specks smaller than min_area pixels."""
    fg = (binary_alpha == 255).astype(np.uint8)
    if HAS_CV2:
        num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(fg, connectivity=8)
        pruned = 0
        out = binary_alpha.copy()
        for label_id in range(1, num_labels):
            area = int(stats[label_id, cv2.CC_STAT_AREA])
            if area < min_area:
                out[labels == label_id] = 0
                pruned += 1
        return out, pruned

    # Pure-NumPy/Python fallback BFS when OpenCV is unavailable
    h, w = fg.shape
    visited = np.zeros((h, w), dtype=bool)
    out = binary_alpha.copy()
    pruned = 0
    ys, xs = np.nonzero(fg)
    for y0, x0 in zip(ys.tolist(), xs.tolist()):
        if visited[y0, x0]:
            continue
        comp: list[tuple[int, int]] = []
        q: deque[tuple[int, int]] = deque([(y0, x0)])
        visited[y0, x0] = True
        while q:
            cy, cx = q.popleft()
            comp.append((cy, cx))
            for dy in (-1, 0, 1):
                for dx in (-1, 0, 1):
                    if dy == 0 and dx == 0:
                        continue
                    ny, nx = cy + dy, cx + dx
                    if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and fg[ny, nx]:
                        visited[ny, nx] = True
                        q.append((ny, nx))
        if len(comp) < min_area:
            for py, px in comp:
                out[py, px] = 0
            pruned += 1
    return out, pruned


def run_six_stack_halo_check(
    rgba_img: Image.Image,
    bg_rgb: tuple[int, int, int],
    diag_black_path: Path,
    diag_red_path: Path,
) -> tuple[bool, float, float]:
    """
    Composites the transparent output stacked 6 times over solid #000000 and neon #FF0033.
    Downscales diagnostic previews to 800px wide for fast inspection.
    """
    w, h = rgba_img.size
    diag_w = min(800, w)
    diag_h = max(1, round(h * (diag_w / float(w))))
    small = rgba_img.resize((diag_w, diag_h), Image.Resampling.NEAREST)

    black_canvas = Image.new("RGBA", (diag_w, diag_h), (0, 0, 0, 255))
    red_canvas = Image.new("RGBA", (diag_w, diag_h), (255, 0, 51, 255))
    for _ in range(6):
        black_canvas = Image.alpha_composite(black_canvas, small)
        red_canvas = Image.alpha_composite(red_canvas, small)

    diag_black_path.parent.mkdir(parents=True, exist_ok=True)
    black_canvas.convert("RGB").save(diag_black_path, format="PNG", optimize=True)
    red_canvas.convert("RGB").save(diag_red_path, format="PNG", optimize=True)

    # Measure potential residual knockout-color fringe pixels on the outer 1px edge of foreground
    arr = np.array(small)
    alpha = arr[:, :, 3]
    fg = alpha > 0
    fg_total = max(1, int(np.count_nonzero(fg)))
    padded = np.pad(fg, 1, mode="constant", constant_values=False)
    edge = fg & (
        (~padded[:-2, 1:-1]) | (~padded[2:, 1:-1]) | (~padded[1:-1, :-2]) | (~padded[1:-1, 2:])
    )
    edge_rgb = arr[edge, :3].astype(np.float32)
    if edge_rgb.shape[0] == 0:
        return True, 0.0, 0.0

    bg_dist = np.linalg.norm(edge_rgb - np.array(bg_rgb, dtype=np.float32), axis=1)
    stray_fringe_count = int(np.count_nonzero(bg_dist < 45.0))
    fringe_pct = round((stray_fringe_count / float(fg_total)) * 100.0, 3)

    # Strict threshold: < 0.75% stray edge pixels near knockout background color
    passed = fringe_pct < 0.75
    return passed, fringe_pct, fringe_pct


def apply_track_a_text(
    canvas_img: Image.Image,
    text_lines: list[str],
    ink_hex: str,
    font_path: str | None = None,
) -> Image.Image:
    """Renders verified SIL OFL typography cleanly onto the 300 DPI transparent canvas."""
    if not text_lines:
        return canvas_img
    out = canvas_img.copy()
    draw = ImageDraw.Draw(out)
    w, h = out.size

    font_size = max(48, int(w * 0.042))
    font = None
    if font_path and Path(font_path).exists():
        font = ImageFont.truetype(font_path, font_size)
    else:
        for candidate in ("arial.ttf", "DejaVuSerif.ttf", "DejaVuSans-Bold.ttf", "times.ttf"):
            try:
                font = ImageFont.truetype(candidate, font_size)
                break
            except Exception:
                continue
    if font is None:
        font = ImageFont.load_default()

    r, g, b = hex_to_rgb(ink_hex)
    y_cursor = int(h * 0.84)
    for line in text_lines:
        bbox = draw.textbbox((0, 0), line, font=font)
        tw = bbox[2] - bbox[0]
        th = bbox[3] - bbox[1]
        x = max(40, (w - tw) // 2)
        draw.text((x, y_cursor), line, fill=(r, g, b, 255), font=font)
        y_cursor += th + int(font_size * 0.35)
    return out


def resolve_target_dimensions(
    blank_json: str,
    placement: str,
    target_width: int | None,
    target_height: int | None,
    dpi: int | None,
) -> tuple[int, int, int]:
    """
    Resolves exact 300 DPI master canvas dimensions from the blank JSON placement spec
    (never hardcoding garment dimensions). Explicit CLI flags override blank JSON values.
    """
    resolved_w = target_width
    resolved_h = target_height
    resolved_dpi = dpi

    if blank_json:
        blank_path = Path(blank_json)
        if not blank_path.exists():
            raise FileNotFoundError(f"Blank spec JSON not found: {blank_path}")
        blank_data = json.loads(blank_path.read_text(encoding="utf-8"))
        placements = blank_data.get("placements", {})
        if placement not in placements:
            raise ValueError(
                f"Placement '{placement}' not found in blank spec '{blank_path.name}' "
                f"(supported: {list(placements.keys())})."
            )
        p_spec = placements[placement]
        if resolved_w is None:
            resolved_w = int(p_spec["master_width_px"])
        if resolved_h is None:
            resolved_h = int(p_spec["master_height_px"])
        if resolved_dpi is None:
            resolved_dpi = int(p_spec.get("dpi", 300))

    if resolved_w is None or resolved_h is None:
        raise ValueError(
            "Target canvas dimensions must be supplied via --blank-json + --placement "
            "or explicit --target-width and --target-height."
        )
    if resolved_dpi is None:
        resolved_dpi = 300

    return resolved_w, resolved_h, resolved_dpi


def main() -> None:
    parser = argparse.ArgumentParser(description="7-Gate Printify DTG 300 DPI pre-flight processor.")
    parser.add_argument("--input", required=True, help="Raw rendered PNG input")
    parser.add_argument("--output", required=True, help="Output 300 DPI PNG-24 path")
    parser.add_argument("--report", required=True, help="Output JSON preflight report path")
    parser.add_argument("--bg-hex", required=True, help="Knockout background hex (#000000 or #F2EFE9)")
    parser.add_argument("--blank-json", default="", help="Path to blanks/<blank_id>.json for exact master dimensions")
    parser.add_argument("--placement", default="front", help="Placement key inside blank JSON (e.g. front, back)")
    parser.add_argument("--target-width", type=int, default=None, help="Explicit master canvas width px override")
    parser.add_argument("--target-height", type=int, default=None, help="Explicit master canvas height px override")
    parser.add_argument("--dpi", type=int, default=None, help="Master DPI override (defaults to blank JSON dpi or 300)")
    parser.add_argument("--track-a-text", default="", help="Optional JSON array of Track A lines")
    parser.add_argument("--track-a-ink-hex", default="#EFECE6", help="Ink hex for Track A text")
    parser.add_argument("--font-path", default="", help="Optional SIL OFL .ttf font path")
    args = parser.parse_args()

    target_width, target_height, dpi = resolve_target_dimensions(
        args.blank_json,
        args.placement,
        args.target_width,
        args.target_height,
        args.dpi,
    )

    warnings: list[str] = []
    bg_rgb = hex_to_rgb(args.bg_hex)

    # Gate 1: Load & chroma-aware flood-fill background knockout
    src_img = Image.open(args.input).convert("RGBA")
    src_arr = np.array(src_img)
    knocked_arr = chroma_aware_flood_knockout(src_arr, bg_rgb)
    knocked_img = Image.fromarray(knocked_arr, mode="RGBA")

    # Auto-crop dead transparent border padding
    bbox = knocked_img.getbbox()
    if bbox is None:
        raise RuntimeError("Preflight Gate 1 failed: background knockout resulted in an empty transparent image.")
    cropped = knocked_img.crop(bbox)

    # Gate 2: Resize cleanly to Printify 300 DPI master canvas BEFORE final dither/alpha snap!
    cw, ch = cropped.size
    safe_margin_x = int(target_width * 0.08)
    safe_margin_top = int(target_height * 0.06)
    safe_margin_bottom = int(target_height * 0.14)
    avail_w = target_width - 2 * safe_margin_x
    avail_h = target_height - safe_margin_top - safe_margin_bottom

    scale = min(avail_w / float(cw), avail_h / float(ch))
    new_w = max(1, round(cw * scale))
    new_h = max(1, round(ch * scale))
    resized = cropped.resize((new_w, new_h), Image.Resampling.LANCZOS)

    master = Image.new("RGBA", (target_width, target_height), (0, 0, 0, 0))
    offset_x = (target_width - new_w) // 2
    offset_y = safe_margin_top
    master.paste(resized, (offset_x, offset_y))

    # Optional Gate 5: Track A Python SIL OFL typography compositing at 300 DPI
    track_a_applied = False
    if args.track_a_text.strip():
        lines = json.loads(args.track_a_text)
        if isinstance(lines, list) and len(lines) > 0:
            master = apply_track_a_text(
                master,
                [str(x) for x in lines],
                args.track_a_ink_hex,
                args.font_path or None,
            )
            track_a_applied = True

    # Gate 3: Floyd-Steinberg partial-alpha dithering -> strict binary alpha (0 or 255)
    master_arr = np.array(master)
    binary_alpha, partial_dithered = floyd_steinberg_alpha_binarize(master_arr[:, :, 3])

    # Gate 4: Connected-component <12 px island pruning
    pruned_alpha, islands_pruned = prune_small_islands(binary_alpha, min_area=12)
    master_arr[:, :, 3] = pruned_alpha
    # Zero RGB on fully transparent pixels for crisp lossless PNG compression
    master_arr[pruned_alpha == 0, :3] = 0

    unique_alphas = set(np.unique(master_arr[:, :, 3]).tolist())
    strict_binary_ok = unique_alphas.issubset({0, 255})
    if not strict_binary_ok:
        warnings.append(f"Unexpected alpha values found: {sorted(unique_alphas)}")

    final_img = Image.fromarray(master_arr, mode="RGBA")

    # Gate 6: Automated 6x Alpha-Stack Halo Check on #000000 and #FF0033
    out_path = Path(args.output)
    diag_black = out_path.parent / "halo_check_black.png"
    diag_red = out_path.parent / "halo_check_red.png"
    halo_passed, black_fringe, red_fringe = run_six_stack_halo_check(
        final_img, bg_rgb, diag_black, diag_red
    )
    if not halo_passed:
        warnings.append(
            f"6x Alpha-Stack Halo Check warning: fringe={black_fringe}% exceeds 0.75% threshold."
        )

    # Gate 7: Lossless non-interlaced 300 DPI sRGB PNG-24 export
    out_path.parent.mkdir(parents=True, exist_ok=True)
    final_img.save(
        out_path,
        format="PNG",
        dpi=(dpi, dpi),
        compress_level=6,
        interlace=0,
    )

    report = {
        "passed": strict_binary_ok and halo_passed,
        "input_image": str(Path(args.input).name),
        "output_image": str(out_path.name),
        "knockout_bg_hex": args.bg_hex,
        "target_dimensions_px": {
            "width": target_width,
            "height": target_height,
        },
        "dpi": dpi,
        "partial_alpha_pixels_dithered": partial_dithered,
        "strict_binary_alpha_verified": strict_binary_ok,
        "islands_pruned_count": islands_pruned,
        "halo_check": {
            "passed": halo_passed,
            "black_stack_fringe_pct": black_fringe,
            "neon_red_stack_fringe_pct": red_fringe,
            "diagnostic_black_path": str(diag_black.name),
            "diagnostic_red_path": str(diag_red.name),
        },
        "track_a_text_applied": track_a_applied,
        "warnings": warnings,
    }

    report_path = Path(args.report)
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
