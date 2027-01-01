import fs from "node:fs";
import path from "node:path";
import { getStudioModelConfig } from "../lib/env.js";
import { callVisionJson, generateImageInteraction } from "../lib/gemini.js";
import {
  readPlaybook,
  readValidatedJson,
  runPythonScript,
  writeDryRunArtworkPng,
  writeValidatedJson,
} from "../lib/io.js";
import { getPythonScriptPath } from "../lib/paths.js";
import {
  RenderQaReportSchema,
  SurfaceSchema,
  VisionQaSchema,
  WinningConceptSchema,
  type RenderQaReport,
  type VisionQaResult,
} from "../schemas.js";

export interface Stage5Options {
  runId: string;
  slot: string;
  slotDir: string;
  dryRun: boolean;
}

function getDryRunDimensions(aspectRatio: "1:1" | "3:4" | "4:5"): [number, number] {
  if (aspectRatio === "1:1") return [1024, 1024];
  if (aspectRatio === "3:4") return [900, 1200];
  return [960, 1200];
}

function runQaPreviewPython(
  rawPath: string,
  preview150Path: string,
  silhouettePath: string,
  knockoutBgHex: string
): void {
  const scriptPath = getPythonScriptPath("qa_preview.py");
  runPythonScript(scriptPath, [
    "--input",
    rawPath,
    "--out-150",
    preview150Path,
    "--out-silhouette",
    silhouettePath,
    "--bg-hex",
    knockoutBgHex,
  ]);
}

function buildDryRunVisionQa(): VisionQaResult {
  return {
    passed: true,
    overall_score: 9.1,
    gates: {
      exact_spelling_zero_gibberish: {
        passed: true,
        notes: "Dry-run verified zero stray characters or hex strings.",
      },
      object_geometry_physical_causality: {
        passed: true,
        notes: "Clean geometric silhouette with zero broken limbs or extra parts.",
      },
      open_letter_counters_overlap: {
        passed: true,
        notes: "Wide negative channels maintain open print clearance.",
      },
      scroll_stop_150px_and_silhouette: {
        passed: true,
        notes: "150px feed thumbnail and solid silhouette read immediately as one cohesive mass.",
      },
      balance_70_30_and_zero_accidental_borders: {
        passed: true,
        notes: "Balanced 70/30 open ground with zero unintended box borders.",
      },
    },
    surgical_fix_instruction: null,
  };
}

/**
 * STAGE 5 — Stateless Render, Python 150px/Silhouette Diagnostics & Vision QA (Agent 4).
 * Max 1 surgical retry (raw_v2.png) if raw_v1.png fails a gate.
 */
export async function runStage5RenderQa(
  options: Stage5Options
): Promise<RenderQaReport> {
  const { runId, slot, slotDir, dryRun } = options;

  const surface = readValidatedJson(
    path.join(slotDir, "surface.json"),
    SurfaceSchema
  );
  const winning = readValidatedJson(
    path.join(slotDir, "winning_concept.json"),
    WinningConceptSchema
  );

  const { imageModel, reasoningModel } = getStudioModelConfig();
  const qaPlaybook = readPlaybook("stage5_vision_qa.md");

  const rawV1Path = path.join(slotDir, "raw_v1.png");
  const preview150Path = path.join(slotDir, "preview_150px.png");
  const silhouettePath = path.join(slotDir, "preview_silhouette.png");

  const renderAttempt = async (promptText: string, outPath: string) => {
    if (dryRun) {
      const [w, h] = getDryRunDimensions(surface.metadata.aspect_ratio);
      const ink1 = surface.metadata.spot_inks[0]?.hex ?? "#EFECE6";
      const ink2 = surface.metadata.spot_inks[1]?.hex ?? ink1;
      writeDryRunArtworkPng(
        outPath,
        w,
        h,
        surface.metadata.knockout_bg_hex,
        ink1,
        ink2
      );
      return;
    }

    const imgBuf = await generateImageInteraction({
      model: imageModel,
      prompt: promptText,
      aspectRatio: surface.metadata.aspect_ratio,
      imageSize: "2K",
    });
    fs.writeFileSync(outPath, imgBuf);
  };

  const evaluateAttempt = async (rawPath: string): Promise<VisionQaResult> => {
    runQaPreviewPython(
      rawPath,
      preview150Path,
      silhouettePath,
      surface.metadata.knockout_bg_hex
    );

    if (dryRun) {
      return buildDryRunVisionQa();
    }

    const prompt = [
      `Expected exact quoted_strings: ${JSON.stringify(surface.metadata.quoted_strings)}`,
      `Container mode: ${winning.container === null ? "NONE (zero boxes or borders permitted)" : winning.container}`,
      `Concept 5-word summary: "${winning.concept.five_word_summary}"`,
      "",
      "Inspect the 3 attached images in order: (1) raw render, (2) 150px mobile feed preview, (3) solid black silhouette.",
      "Score strictly against all 5 gates and return JSON matching VisionQaSchema.",
    ].join("\n");

    return callVisionJson({
      model: reasoningModel,
      systemInstruction: qaPlaybook,
      userPrompt: prompt,
      imagePaths: [rawPath, preview150Path, silhouettePath],
      schema: VisionQaSchema,
    });
  };

  // Attempt 1
  await renderAttempt(surface.image_prompt, rawV1Path);
  const qaV1 = await evaluateAttempt(rawV1Path);

  let attempts = 1;
  let activeRaw = rawV1Path;
  let qaV2: VisionQaResult | null = null;
  let finalQa = qaV1;

  // Max 1 targeted surgical retry on failure
  if (!qaV1.passed) {
    const rawV2Path = path.join(slotDir, "raw_v2.png");
    const fixNote =
      qaV1.surgical_fix_instruction ??
      "Fix spelling fidelity, clean up geometry, open letter counters, and remove any accidental enclosing border.";
    const retryPrompt = `${surface.image_prompt}\n\n[SURGICAL QA CORRECTION]\n${fixNote}`;

    attempts = 2;
    await renderAttempt(retryPrompt, rawV2Path);
    qaV2 = await evaluateAttempt(rawV2Path);
    activeRaw = rawV2Path;
    finalQa = qaV2;
  }

  const report: RenderQaReport = {
    run_id: runId,
    slot,
    status: finalQa.passed ? "ready_for_triage" : "auto_rejected",
    attempts,
    active_raw_image: path.basename(activeRaw),
    preview_150px: path.basename(preview150Path),
    preview_silhouette: path.basename(silhouettePath),
    qa_v1: qaV1,
    qa_v2: qaV2,
    final_score: finalQa.overall_score,
  };

  return writeValidatedJson(
    path.join(slotDir, "qa_report.json"),
    RenderQaReportSchema,
    report
  );
}
