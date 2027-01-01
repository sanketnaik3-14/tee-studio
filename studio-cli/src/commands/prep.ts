import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import {
  readValidatedJson,
  runPythonScript,
  writeValidatedJson,
} from "../lib/io.js";
import {
  getBlankPath,
  getPythonScriptPath,
  getRunDir,
  getSlotDir,
  getStudioFilePath,
} from "../lib/paths.js";
import {
  BlankSpecSchema,
  CanvasSchema,
  ConstraintsSchema,
  PreflightReportSchema,
  ProductManifestSchema,
  RenderQaReportSchema,
  SurfaceSchema,
  TriageDecisionSchema,
  WinningConceptSchema,
  type ProductManifest,
} from "../schemas.js";

const LivingLibraryEntrySchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  run_id: z.string(),
  slot: z.string(),
  niche: z.string(),
  output_lane: z.string(),
  blank_id: z.string(),
  default_color: z.string(),
  placement: z.string(),
  approved_at: z.string(),
});
const LivingLibrarySchema = z.array(LivingLibraryEntrySchema);

const RecentRunsSchema = z.array(
  z.object({
    run_id: z.string(),
    slot: z.string().optional(),
    timestamp: z.string(),
    cooldown_groups: z.array(z.string()),
  })
);

export function makeSkuPrefix(slug: string): string {
  return slug
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function buildVariantSku(
  slug: string,
  colorSkuCode: string,
  size: string
): string {
  return `FP-${makeSkuPrefix(slug)}-${colorSkuCode.trim().toUpperCase()}-${size.trim().toUpperCase()}`;
}

export async function executePrepCommand(runId: string): Promise<void> {
  const runDir = getRunDir(runId);
  if (!fs.existsSync(runDir)) {
    throw new Error(`Run directory not found: ${runDir}`);
  }

  const slotEntries = fs
    .readdirSync(runDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith("slot_"))
    .map((d) => d.name)
    .sort();

  const preflightScript = getPythonScriptPath("preflight_7gate.py");
  let processed = 0;

  for (const slot of slotEntries) {
    const slotDir = getSlotDir(runId, slot);
    const triagePath = path.join(slotDir, "triage.json");
    if (!fs.existsSync(triagePath)) continue;

    const triage = readValidatedJson(triagePath, TriageDecisionSchema);
    if (triage.decision !== "approve" && triage.decision !== "manual_fix") {
      console.log(`[${slot}] Skipped (triage=${triage.decision}).`);
      continue;
    }

    const qa = readValidatedJson(
      path.join(slotDir, "qa_report.json"),
      RenderQaReportSchema
    );
    const surface = readValidatedJson(
      path.join(slotDir, "surface.json"),
      SurfaceSchema
    );
    const canvas = readValidatedJson(
      path.join(slotDir, "canvas.json"),
      CanvasSchema
    );
    const constraints = readValidatedJson(
      path.join(slotDir, "constraints.json"),
      ConstraintsSchema
    );
    const winning = readValidatedJson(
      path.join(slotDir, "winning_concept.json"),
      WinningConceptSchema
    );
    const blankPath = getBlankPath(canvas.blank_id);
    const blank = readValidatedJson(blankPath, BlankSpecSchema);

    const manualFixPng = path.join(slotDir, "manual_fixed.png");
    const inputPng =
      triage.decision === "manual_fix" && fs.existsSync(manualFixPng)
        ? manualFixPng
        : path.join(slotDir, qa.active_raw_image);

    const placementSpec = blank.placements[canvas.placement];
    const printReadyOut = path.join(slotDir, "print_ready_300dpi.png");
    const preflightReportPath = path.join(slotDir, "preflight_report.json");

    console.log(
      `\n[${slot}] Stage 6A — Running 7-Gate DTG Pre-Flight (${placementSpec.master_width_px}x${placementSpec.master_height_px} @ ${placementSpec.dpi} DPI)...`
    );

    const pyArgs = [
      "--input",
      inputPng,
      "--output",
      printReadyOut,
      "--report",
      preflightReportPath,
      "--bg-hex",
      surface.metadata.knockout_bg_hex,
      "--blank-json",
      blankPath,
      "--placement",
      canvas.placement,
    ];

    if (
      canvas.typography_track === "track_a_python_ofl" &&
      surface.metadata.quoted_strings.length > 0
    ) {
      pyArgs.push(
        "--track-a-text",
        JSON.stringify(surface.metadata.quoted_strings),
        "--track-a-ink-hex",
        surface.metadata.spot_inks[0]?.hex ?? "#EFECE6"
      );
    }

    runPythonScript(preflightScript, pyArgs);
    const report = readValidatedJson(
      preflightReportPath,
      PreflightReportSchema
    );
    console.log(
      `  -> binaryAlpha=${report.strict_binary_alpha_verified} | dithered=${report.partial_alpha_pixels_dithered} | islandsPruned=${report.islands_pruned_count} | haloPass=${report.halo_check.passed} (${report.halo_check.black_stack_fringe_pct}%)`
    );

    // Build initial storefront-aligned product_manifest.json (1:1 Neon products + product_variants)
    const pdp = surface.metadata.pdp_copy;
    const productId = `prod-${pdp.slug}`;

    // Select compatible polarity colorways with defaultColor first
    const compatibleColorways = [
      ...blank.colorways.filter((c) => c.id === canvas.blank_colorway),
      ...blank.colorways.filter(
        (c) => c.id !== canvas.blank_colorway && c.polarity === canvas.polarity
      ),
    ].slice(0, 3);

    const variants = compatibleColorways.flatMap((cw) =>
      blank.sizes.map((size) => ({
        id: `var-${productId}-${cw.id}-${size.toLowerCase()}`,
        productId,
        shirtColorName: cw.label,
        shirtColorFamily: cw.id,
        shirtColorHex: cw.hex,
        size,
        sku: buildVariantSku(pdp.slug, cw.sku_code, size),
        inStock: true,
      }))
    );

    const manifest: ProductManifest = {
      schema_version: "1.0",
      generated_at: new Date().toISOString(),
      run_id: runId,
      slot,
      printify: {
        blueprint_id: blank.printify_blueprint_id,
        provider_id: blank.printify_provider_id,
        placement: canvas.placement,
        print_ready_300dpi: "print_ready_300dpi.png",
      },
      product: {
        id: productId,
        slug: pdp.slug,
        title: pdp.title,
        gmcTitle: pdp.gmcTitle,
        priceCents: blank.default_price_cents,
        primaryCollectionSlug: pdp.primaryCollectionSlug,
        collectionSlugs: pdp.collectionSlugs,
        subThemeSlug: pdp.subThemeSlug,
        designFormat: pdp.designFormat,
        artStyle: pdp.artStyle,
        moods: pdp.moods,
        blankFit: pdp.blankFit,
        defaultColor: canvas.blank_colorway,
        colors: compatibleColorways.map((c) => c.id),
        sizes: blank.sizes,
        primaryImage: "print_ready_300dpi.png",
        primaryImageAlt: `${pdp.title} graphic tee on ${canvas.blank_colorway.replace(/-/g, " ")} Comfort Colors 1717 cotton`,
        hoverImage: "print_ready_300dpi.png",
        hoverImageAlt: `Close-up water-based DTG ink detail for ${pdp.title}`,
        galleryJson: [],
        videoLoopUrl: null,
        modelNote: pdp.modelNote,
        designConceptHeading: pdp.designConceptHeading,
        designConceptBody: pdp.designConceptBody,
        lookAndFeelHeading: pdp.lookAndFeelHeading,
        lookAndFeelBody: pdp.lookAndFeelBody,
        whoItsForHeading: pdp.whoItsForHeading,
        whoItsForBody: pdp.whoItsForBody,
        specsJson: {
          fabricWeight: blank.fabric_spec,
          silhouette: blank.silhouette,
          printMethod: blank.print_method,
          care: blank.care_instructions,
        },
        status: "draft",
      },
      variants,
      storefront_compat: {
        artStyle: pdp.artStyle,
        moods: pdp.moods,
        designFormat: pdp.designFormat,
        blankFit: pdp.blankFit,
      },
      suggested_new_taxonomy: {
        artStyle: pdp.suggested_new_taxonomy?.artStyle ?? null,
        moods: pdp.suggested_new_taxonomy?.moods ?? [],
        collectionSlug: pdp.suggested_new_taxonomy?.collectionSlug ?? null,
      },
    };

    writeValidatedJson(
      path.join(slotDir, "product_manifest.json"),
      ProductManifestSchema,
      manifest
    );

    // Append to studio/living_library.json (idempotent per run_id + slot)
    const libraryPath = getStudioFilePath("living_library.json");
    const library = fs.existsSync(libraryPath)
      ? readValidatedJson(libraryPath, LivingLibrarySchema)
      : [];
    if (!library.some((e) => e.run_id === runId && e.slot === slot)) {
      library.push({
        id: productId,
        slug: pdp.slug,
        title: pdp.title,
        run_id: runId,
        slot,
        niche: winning.niche,
        output_lane: winning.output_lane,
        blank_id: blank.blank_id,
        default_color: canvas.blank_colorway,
        placement: canvas.placement,
        approved_at: new Date().toISOString(),
      });
      writeValidatedJson(libraryPath, LivingLibrarySchema, library);
    }

    // Update studio/recent_runs.json for 5-run cooldown enforcement
    const recentRunsPath = getStudioFilePath("recent_runs.json");
    const recentRuns = fs.existsSync(recentRunsPath)
      ? readValidatedJson(recentRunsPath, RecentRunsSchema)
      : [];
    if (!recentRuns.some((r) => r.run_id === runId && r.slot === slot)) {
      recentRuns.push({
        run_id: runId,
        slot,
        timestamp: new Date().toISOString(),
        cooldown_groups: constraints.modifiers.map((m) => m.cooldown_group),
      });
      writeValidatedJson(recentRunsPath, RecentRunsSchema, recentRuns);
    }

    processed += 1;
  }

  console.log(`\nStage 6A prep complete (${processed} slot${processed === 1 ? "" : "s"} prepared).`);
  console.log(`Next step: npm run cli:stage -- ${runId}`);
}
