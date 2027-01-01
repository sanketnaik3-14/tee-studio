# `studio-cli` — Field & Press Studio 7-Stage Graphic Tee Pipeline

Self-contained TypeScript (Node 20+) + Python (3.11+, Pillow / NumPy / OpenCV) CLI implementing a strictly stateless 7-stage design, Vision QA, 300 DPI Printify DTG pre-flight, and editorial staging workflow.

## Architecture Guarantees

1. **Strictly Stateless Stages:** Every stage reads ONLY its explicit JSON input contract from `studio-cli/runs/<run_id>/<slot>/` and writes its own Zod v4-validated JSON output. Zero chat transcripts pass across stages.
2. **Gemini Interactions API Only (`@google/genai`):** Every text, vision, and image call uses `client.interactions.create` with `store: false`, Grounding OFF, Image Search OFF, and zero `max_output_tokens` on `gemini-nano-banana-3`.
3. **100% Blank-Decoupled:** Garment specs live in `blanks/<blank_id>.json` (`comfort_colors_1717.json` locks Printify Blueprint `706`, Printify Choice Provider `99`, placements `["front", "back"]`, and our exact 7 `ShirtColorFamily` shades + SKU codes).
4. **Printify DTG Physics Firewall:** Max 2–3 opaque spot inks, `>= 40%` lightness contrast gap, strict binary alpha (`0` or `255`), Floyd-Steinberg dithering applied AFTER scaling to 300 DPI master dimensions, 6× alpha-stack halo check, `<12 px` island pruning, and zero banned specialty inks.
5. **Storefront Safety:** Never writes directly to Neon PostgreSQL. Emits self-contained `product_manifest.json` files mapped 1:1 to `products` + `product_variants` ready for explicit catalog import.

---

## Setup

### 1. Node Dependencies (inside `studio-cli/`)

```bash
cd studio-cli
npm install
```

### 2. Python Virtual Environment (Pillow / NumPy / OpenCV)

```powershell
# Windows PowerShell (from studio-cli/)
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

```bash
# macOS / Linux (from studio-cli/)
python3 -m venv .venv
./.venv/bin/python -m pip install -r requirements.txt
```

`studio-cli` automatically detects `studio-cli/.venv` (or respects `STUDIO_PYTHON_BIN`).

### 3. Environment Variables (Repo Root `.env.local`)

`studio-cli` reads the repo root `.env.local` by default:

```env
GEMINI_API_KEY="your-gemini-api-key"

# Optional model overrides (defaults shown):
STUDIO_TEXT_MODEL="gemini-helium"
STUDIO_REASONING_MODEL="gemini-4-neon"
STUDIO_IMAGE_MODEL="gemini-nano-banana-3"
STUDIO_VIDEO_MODEL="gemini-omni-1.2-flash"
```

---

## Full Local Dry-Run Smoke Test (Zero API Tokens Spent)

Run from the repo root using the `cli:*` scripts (or directly inside `studio-cli/`):

```bash
# 1. Stages 0–5 (generates 2 slots, synthetic high-contrast PNGs, real Python 150px & silhouette previews)
npm run cli:run -- --niche "indie bookshop regulars" --slots 2 --dry-run --run-id smoke-test

# 2. Human Triage (generates runs/smoke-test/triage_sheet.html; --auto-approve for non-interactive test)
npm run cli:triage -- smoke-test --auto-approve

# 3. Stage 6A (real Python 7-gate 300 DPI DTG pre-flight -> print_ready_300dpi.png + product_manifest.json)
npm run cli:prep -- smoke-test

# 4. Stage 6B (flat-lay displacement compositor + macro weave crop + dry-run hero WebPs)
npm run cli:stage -- smoke-test --dry-run

# 5. Stage 6C (gemini-omni-1.2-flash 9s two-clip reel_plan.json + ffmpeg stitch command)
npm run cli:reel -- smoke-test
```

## Live Run Example

```bash
npm run cli:run -- --niche "appalachian cryptid folklore" --slots 4 --mode auto --lane auto --blank comfort_colors_1717
npm run cli:triage -- <run-id>
npm run cli:prep -- <run-id>
npm run cli:stage -- <run-id>
npm run cli:reel -- <run-id>
```

## Replacing Seed JSONs

You can swap your verified v1 specs directly into:
- `studio-cli/blanks/comfort_colors_1717.json`
- `studio-cli/studio/lenses_v1.json`
- `studio-cli/studio/modifiers_v1.json`
- `studio-cli/studio/ink_physics_dict.json`
- `studio-cli/studio/ip_blocklist.json`
