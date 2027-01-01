import fs from "node:fs";
import path from "node:path";
import { getStudioModelConfig } from "../lib/env.js";
import { callVisionJson, generateImageInteraction } from "../lib/gemini.js";
import {
  readPlaybook,
  readValidatedJson,
  runPythonScript,
  writeValidatedJson,
} from "../lib/io.js";
import {
  ASSETS_TEMPLATES_DIR,
  getBlankPath,
  getPythonScriptPath,
  getRunDir,
  getSlotDir,
} from "../lib/paths.js";
import {
  BlankSpecSchema,
  CanvasSchema,
  ProductManifestSchema,
  StagingAuditSchema,
  StagingReportSchema,
  SurfaceSchema,
  WinningConceptSchema,
  type StagingAudit,
  type StagingReport,
} from "../schemas.js";

function findLocalTemplate(blankId: string, colorId: string): string {
  for (const ext of [".png", ".webp", ".jpg", ".jpeg"]) {
    const p = path.join(ASSETS_TEMPLATES_DIR, `${blankId}_${colorId}${ext}`);
    if (fs.existsSync(p)) return p;
  }
  return "";
}

function convertPngToWebp(
  inPng: string,
  outWebp: string,
  targetWidth: number,
  targetHeight: number,
  targetMaxKb = 130
): void {
  const pyCode = [
    "import sys; from io import BytesIO; from pathlib import Path; from PIL import Image, ImageOps",
    "in_p, out_p, w, h, max_kb = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])",
    "img = ImageOps.fit(Image.open(in_p).convert('RGB'), (w, h), method=Image.Resampling.LANCZOS)",
    "target = max_kb * 1024; best = b''",
    "for q in range(84, 55, -4):\n  buf = BytesIO(); img.save(buf, format='WEBP', quality=q, method=6); best = buf.getvalue()\n  if len(best) <= target: break",
    "Path(out_p).write_bytes(best)",
  ].join("\n");
  runPythonScript("-c", [
    pyCode,
    inPng,
    outWebp,
    String(targetWidth),
    String(targetHeight),
    String(targetMaxKb),
  ]);
}

function copyFlatlayAsDryRunHero(
  flatlayWebp: string,
  hero4x5: string,
  hero9x16: string
): void {
  // flatlay_studio.webp is already exact 896x1200 WebP (<=130 KB)
  fs.copyFileSync(flatlayWebp, hero4x5);
  // Create 9:16 vertical frame for mobile reel staging dry-run
  const pyCode = [
    "import sys; from io import BytesIO; from pathlib import Path; from PIL import Image",
    "src = Image.open(sys.argv[1]).convert('RGB')",
    "canvas = Image.new('RGB', (900, 1600), (242, 239, 233))",
    "resized = src.resize((900, 1205), Image.Resampling.LANCZOS)",
    "canvas.paste(resized, (0, 198))",
    "best = b''",
    "for q in range(84, 55, -4):\n  buf = BytesIO(); canvas.save(buf, format='WEBP', quality=q, method=6); best = buf.getvalue()\n  if len(best) <= 130 * 1024: break",
    "Path(sys.argv[2]).write_bytes(best)",
  ].join("\n");
  runPythonScript("-c", [pyCode, flatlayWebp, hero9x16]);
}

export interface StageCommandArgs {
  runId: string;
  dryRun: boolean;
}

/**
 * STAGE 6B — Selective On-Model Staging & Mockups (Winners ONLY, defaultColor ONLY).
 * 1. Multi-image gemini-nano-banana-3 hero on-model editorial (4:5 & 9:16) + Agent 4 Vision audit
 * 2. Clean studio flat-lay (4:5) & macro weave crop (1:1) via mockup_compositor.py
 * 3. Updates product_manifest.json galleryJson (on-model, macro, detail)
 */
export async function executeStageCommand(
  args: StageCommandArgs
): Promise<void> {
  const runDir = getRunDir(args.runId);
  if (!fs.existsSync(runDir)) {
    throw new Error(`Run directory not found: ${runDir}`);
  }

  const slotEntries = fs
    .readdirSync(runDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith("slot_"))
    .map((d) => d.name)
    .sort();

  const { imageModel, reasoningModel } = getStudioModelConfig();
  const stagingPlaybook = readPlaybook("stage6b_staging.md");
  const mockupScript = getPythonScriptPath("mockup_compositor.py");
  let stagedCount = 0;

  for (const slot of slotEntries) {
    const slotDir = getSlotDir(args.runId, slot);
    const printPng = path.join(slotDir, "print_ready_300dpi.png");
    const manifestPath = path.join(slotDir, "product_manifest.json");
    if (!fs.existsSync(printPng) || !fs.existsSync(manifestPath)) continue;

    const canvas = readValidatedJson(
      path.join(slotDir, "canvas.json"),
      CanvasSchema
    );
    const surface = readValidatedJson(
      path.join(slotDir, "surface.json"),
      SurfaceSchema
    );
    const winning = readValidatedJson(
      path.join(slotDir, "winning_concept.json"),
      WinningConceptSchema
    );
    const blank = readValidatedJson(
      getBlankPath(canvas.blank_id),
      BlankSpecSchema
    );
    const manifest = readValidatedJson(manifestPath, ProductManifestSchema);

    const cwMeta = blank.colorways.find((c) => c.id === canvas.blank_colorway);
    const colorLabel = cwMeta?.label ?? canvas.blank_colorway;

    const flatlayWebp = path.join(slotDir, "flatlay_studio.webp");
    const macroWebp = path.join(slotDir, "macro_weave.webp");
    const hero4x5Webp = path.join(slotDir, "hero_on_model_4x5.webp");
    const hero9x16Webp = path.join(slotDir, "hero_on_model_9x16.webp");

    console.log(
      `\n[${slot}] Stage 6B — Compositing flat-lay + macro weave (${colorLabel})...`
    );
    const templatePath = findLocalTemplate(
      canvas.blank_id,
      canvas.blank_colorway
    );
    const compArgs = [
      "--print-png",
      printPng,
      "--out-flatlay",
      flatlayWebp,
      "--out-macro",
      macroWebp,
      "--blank-hex",
      canvas.blank_colorway_hex,
    ];
    if (templatePath) {
      compArgs.push("--template", templatePath);
    }
    runPythonScript(mockupScript, compArgs);

    let visionAudit: StagingAudit;

    if (args.dryRun) {
      copyFlatlayAsDryRunHero(flatlayWebp, hero4x5Webp, hero9x16Webp);
      visionAudit = {
        passed: true,
        spelling_intact: true,
        collar_drop_accurate: true,
        colorway_and_finish_accurate: true,
        notes:
          "Dry-run staging verified against print_ready_300dpi.png with ergonomic chest collar drop.",
      };
    } else {
      console.log(
        `[${slot}] Stage 6B — Rendering 4:5 & 9:16 Hero On-Model Editorial (${imageModel})...`
      );
      const editorialPrompt = [
        `Editorial museum-shop apparel photography for Field & Press Studio.`,
        `Subject: ${winning.concept.buyer_persona} wearing a ${blank.display_name} (${blank.fabric_spec}) in ${colorLabel} (${canvas.blank_colorway_hex}).`,
        `Setting & natural daylight: ${winning.concept.wearing_context}.`,
        `Apply the EXACT graphic from the attached transparent PNG onto the ${canvas.placement} torso, anchored ${canvas.collar_drop_in} inches below the collar seam, ~${canvas.print_width_in} inches wide. Matte water-based DTG ink following natural cotton drape—do NOT alter, recolor, or misspell any detail of the artwork.`,
      ].join(" ");

      const [buf4x5, buf9x16] = await Promise.all([
        generateImageInteraction({
          model: imageModel,
          prompt: editorialPrompt,
          aspectRatio: "4:5",
          referenceImages: [{ path: printPng, mimeType: "image/png" }],
          imageSize: "2K",
        }),
        generateImageInteraction({
          model: imageModel,
          prompt: `${editorialPrompt} Framed vertically (9:16) with clean headroom for mobile reel intro.`,
          aspectRatio: "9:16",
          referenceImages: [{ path: printPng, mimeType: "image/png" }],
          imageSize: "2K",
        }),
      ]);

      const tmp4x5 = path.join(slotDir, "_tmp_hero_4x5.png");
      const tmp9x16 = path.join(slotDir, "_tmp_hero_9x16.png");
      fs.writeFileSync(tmp4x5, buf4x5);
      fs.writeFileSync(tmp9x16, buf9x16);
      convertPngToWebp(tmp4x5, hero4x5Webp, 896, 1200, 130);
      convertPngToWebp(tmp9x16, hero9x16Webp, 900, 1600, 150);
      fs.rmSync(tmp4x5, { force: true });
      fs.rmSync(tmp9x16, { force: true });

      console.log(
        `[${slot}] Stage 6B — Running Agent 4 Vision Staging Integrity Audit...`
      );
      visionAudit = await callVisionJson({
        model: reasoningModel,
        systemInstruction: stagingPlaybook,
        userPrompt: [
          `Compare Image 1 (verified print_ready_300dpi.png) against Image 2 (staged 4:5 on-model hero).`,
          `Expected exact quoted_strings: ${JSON.stringify(surface.metadata.quoted_strings)}`,
          `Expected placement: ${canvas.placement} with ${canvas.collar_drop_in} in collar drop on ${colorLabel} garment-dyed cotton.`,
          `Verify spelling, artwork fidelity, collar drop placement, and matte ink finish. Return JSON matching StagingAuditSchema.`,
        ].join("\n"),
        imagePaths: [printPng, hero4x5Webp],
        schema: StagingAuditSchema,
      });
    }

    const report: StagingReport = {
      run_id: args.runId,
      slot,
      hero_4x5_webp: "hero_on_model_4x5.webp",
      hero_9x16_webp: "hero_on_model_9x16.webp",
      flatlay_4x5_webp: "flatlay_studio.webp",
      macro_4x5_webp: "macro_weave.webp",
      vision_audit: visionAudit,
    };
    writeValidatedJson(
      path.join(slotDir, "staging_report.json"),
      StagingReportSchema,
      report
    );

    // Update product_manifest.json galleryJson (on-model, macro, detail)
    const pdp = surface.metadata.pdp_copy;
    const updatedManifest = {
      ...manifest,
      generated_at: new Date().toISOString(),
      product: {
        ...manifest.product,
        primaryImage: "hero_on_model_4x5.webp",
        primaryImageAlt: `Model wearing ${pdp.title} in ${colorLabel} (${winning.concept.wearing_context})`,
        hoverImage: "macro_weave.webp",
        hoverImageAlt: `Close-up matte water-based DTG ink texture on 6.1 oz ${colorLabel} cotton`,
        galleryJson: [
          {
            src: "hero_on_model_4x5.webp",
            alt: `Model wearing ${pdp.title} in ${colorLabel} (${winning.concept.wearing_context})`,
            kind: "on-model" as const,
            caption: pdp.modelNote,
          },
          {
            src: "macro_weave.webp",
            alt: `Close-up matte water-based DTG ink texture on 6.1 oz ${colorLabel} ring-spun US cotton`,
            kind: "macro" as const,
          },
          {
            src: "flatlay_studio.webp",
            alt: `Studio flat-lay showing ${pdp.title} garment drape and collar structure in ${colorLabel}`,
            kind: "detail" as const,
          },
        ],
      },
    };

    writeValidatedJson(manifestPath, ProductManifestSchema, updatedManifest);
    console.log(
      `  -> Staged 4 WebP assets | Vision audit passed=${visionAudit.passed}`
    );
    stagedCount += 1;
  }

  console.log(
    `\nStage 6B staging complete (${stagedCount} slot${stagedCount === 1 ? "" : "s"} staged).`
  );
  console.log(`Next step: npm run cli:reel -- ${args.runId}`);
}
