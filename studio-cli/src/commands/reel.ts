import fs from "node:fs";
import path from "node:path";
import { getStudioModelConfig } from "../lib/env.js";
import { readValidatedJson, writeValidatedJson } from "../lib/io.js";
import { getRunDir, getSlotDir } from "../lib/paths.js";
import {
  CanvasSchema,
  ProductManifestSchema,
  ReelPlanSchema,
  StagingReportSchema,
  WinningConceptSchema,
  type ReelPlan,
} from "../schemas.js";

/**
 * Builds an ffmpeg two-clip concat command ready for local stitching once Clip 1 & Clip 2 are rendered.
 */
export function buildFfmpegTwoClipStitchCommand(
  clip1Path: string,
  clip2Path: string,
  outputPath: string
): string {
  return `ffmpeg -y -i "${clip1Path}" -i "${clip2Path}" -filter_complex "[0:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1[v0];[1:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1[v1];[v0][v1]concat=n=2:v=1:a=0[v]" -map "[v]" -c:v libx264 -pix_fmt yuv420p -movflags +faststart "${outputPath}"`;
}

/**
 * STAGE 6C — 5–10s Model Video Stub (`gemini-omni-1.2-flash`).
 * Validates approved Stage 6B stills, writes `reel_plan.json` (Clip 1 0.0–4.5s + Clip 2 4.5–9.0s),
 * scaffolds the ffmpeg stitcher and 0.0s / 2.5s / 5.0s Vision frame-integrity checkpoints,
 * and maps `fit-loop` + `videoLoopUrl` into `product_manifest.json`.
 */
export async function executeReelCommand(runId: string): Promise<void> {
  const runDir = getRunDir(runId);
  if (!fs.existsSync(runDir)) {
    throw new Error(`Run directory not found: ${runDir}`);
  }

  const { videoModel } = getStudioModelConfig();
  const slotEntries = fs
    .readdirSync(runDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith("slot_"))
    .map((d) => d.name)
    .sort();

  let plannedCount = 0;

  for (const slot of slotEntries) {
    const slotDir = getSlotDir(runId, slot);
    const stagingPath = path.join(slotDir, "staging_report.json");
    const manifestPath = path.join(slotDir, "product_manifest.json");
    if (!fs.existsSync(stagingPath) || !fs.existsSync(manifestPath)) continue;

    const staging = readValidatedJson(stagingPath, StagingReportSchema);
    const manifest = readValidatedJson(manifestPath, ProductManifestSchema);
    const canvas = readValidatedJson(
      path.join(slotDir, "canvas.json"),
      CanvasSchema
    );
    const winning = readValidatedJson(
      path.join(slotDir, "winning_concept.json"),
      WinningConceptSchema
    );

    const still9x16 = path.join(slotDir, staging.hero_9x16_webp);
    const still4x5 = path.join(slotDir, staging.hero_4x5_webp);
    if (!fs.existsSync(still9x16) || !fs.existsSync(still4x5)) {
      throw new Error(
        `[${slot}] Missing Stage 6B verified stills (${staging.hero_9x16_webp} / ${staging.hero_4x5_webp}). Run stage first.`
      );
    }
    if (!staging.vision_audit.passed) {
      console.log(
        `[${slot}] Skipped reel plan because Stage 6B Vision audit did not pass.`
      );
      continue;
    }

    const clip1File = "reel_clip1.mp4";
    const clip2File = "reel_clip2.mp4";
    const finalReelFile = "fit_loop_9s.mp4";

    const reelPlan: ReelPlan = {
      run_id: runId,
      slot,
      video_model: videoModel,
      source_still_9x16: staging.hero_9x16_webp,
      source_still_4x5: staging.hero_4x5_webp,
      status: "planned_stub",
      target_duration_sec: 9.0,
      clips: [
        {
          clip_index: 1,
          start_sec: 0.0,
          end_sec: 4.5,
          camera_direction: "Locked slow push-in (3% zoom), steady chest framing",
          prompt: `Natural daylight lifestyle clip starting from the attached still in ${winning.concept.wearing_context}. Model shifts weight subtly while breathing naturally; fabric drapes gently without warping or distorting the ${canvas.placement} chest artwork. Silent ambient motion, editorial film grain.`,
          torso_safe_guard:
            "Keep print area front-facing and flat (<10 deg rotation) so text and linework remain razor-sharp.",
        },
        {
          clip_index: 2,
          start_sec: 4.5,
          end_sec: 9.0,
          camera_direction:
            canvas.placement === "back"
              ? "Slow quarter-turn revealing full back artwork"
              : "Gentle natural step and shoulder drape in warm window light",
          prompt: `Continuation clip showing natural 6.1 oz garment-dyed Comfort Colors 1717 cotton weight and relaxed unisex silhouette movement in ${winning.concept.wearing_context}. Preserve exact print geometry and matte water-based ink finish.`,
          torso_safe_guard:
            "Zero extreme fabric folds across print zone; smooth natural tempo for seamless PDP loop.",
        },
      ],
      ffmpeg_stitch_command: buildFfmpegTwoClipStitchCommand(
        clip1File,
        clip2File,
        finalReelFile
      ),
      vision_frame_integrity_timestamps_sec: [0.0, 2.5, 5.0],
      planned_video_output: finalReelFile,
    };

    writeValidatedJson(
      path.join(slotDir, "reel_plan.json"),
      ReelPlanSchema,
      reelPlan
    );

    // Insert Slot #2 fit-loop entry & videoLoopUrl into product_manifest.json (idempotent)
    const nonLoopGallery = manifest.product.galleryJson.filter(
      (g) => g.kind !== "fit-loop"
    );
    const onModel = nonLoopGallery.find((g) => g.kind === "on-model");
    const rest = nonLoopGallery.filter((g) => g.kind !== "on-model");

    const fitLoopSlot = {
      src: staging.hero_9x16_webp,
      alt: `5–9s lifestyle fit loop preview showing ${manifest.product.title} drape in ${winning.concept.wearing_context}`,
      kind: "fit-loop" as const,
    };

    const nextGallery = onModel
      ? [onModel, fitLoopSlot, ...rest]
      : [fitLoopSlot, ...rest];

    writeValidatedJson(manifestPath, ProductManifestSchema, {
      ...manifest,
      generated_at: new Date().toISOString(),
      product: {
        ...manifest.product,
        galleryJson: nextGallery,
        videoLoopUrl: finalReelFile,
      },
    });

    console.log(
      `[${slot}] Stage 6C — Wrote reel_plan.json (${videoModel}, 2x4.5s clips, Vision checks @ 0.0s/2.5s/5.0s) & updated product_manifest.json.`
    );
    plannedCount += 1;
  }

  console.log(
    `\nStage 6C reel planning complete (${plannedCount} slot${plannedCount === 1 ? "" : "s"} planned).`
  );
}
