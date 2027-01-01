import path from "node:path";
import { getStudioModelConfig } from "../lib/env.js";
import { callStructuredJson } from "../lib/gemini.js";
import {
  readPlaybook,
  readValidatedJson,
  writeValidatedJson,
} from "../lib/io.js";
import { getBlankPath } from "../lib/paths.js";
import {
  BlankSpecSchema,
  CanvasSchema,
  WinningConceptSchema,
  type CanvasSpec,
} from "../schemas.js";

export interface Stage3Options {
  slotDir: string;
  blankId: string;
  slotIndex: number;
  dryRun: boolean;
}

/**
 * STAGE 3 — Spatial Architecture & Torso Ergonomics (Agent 2).
 * Reads ONLY winning_concept.json + blanks/<blank_id>.json -> canvas.json.
 */
export async function runStage3Canvas(
  options: Stage3Options
): Promise<CanvasSpec> {
  const { slotDir, blankId, slotIndex, dryRun } = options;

  const winning = readValidatedJson(
    path.join(slotDir, "winning_concept.json"),
    WinningConceptSchema
  );
  const blank = readValidatedJson(getBlankPath(blankId), BlankSpecSchema);
  const outPath = path.join(slotDir, "canvas.json");

  if (dryRun) {
    // Rotate dark and light blank colorways cleanly across slots in dry-run
    const preferredIds = ["washed-black", "warm-cream", "forest-green", "navy"];
    const targetId = preferredIds[slotIndex % preferredIds.length];
    const cw =
      blank.colorways.find((c) => c.id === targetId) ?? blank.colorways[0];

    const placement = blank.supported_placements[0];
    const isHorizontal = winning.concept.design_format === "text_only";
    const wordCount = winning.concept.quoted_strings
      .join(" ")
      .trim()
      .split(/\s+/)
      .filter(Boolean).length;

    const mock: CanvasSpec = {
      blank_id: blank.blank_id,
      blank_colorway: cw.id,
      blank_colorway_hex: cw.hex,
      polarity: cw.polarity,
      knockout_bg_hex: cw.knockout_bg_hex,
      placement,
      print_width_in: isHorizontal ? 10.5 : 10.0,
      print_height_in: isHorizontal ? 10.5 : 12.5,
      collar_drop_in: 3.0,
      aspect_ratio: isHorizontal ? "1:1" : "4:5",
      payne_armature:
        winning.output_lane === "urban_streetwear"
          ? "suspended_steelyard"
          : "inverted_v_taper",
      payne_armature_notes:
        "Invisible visual gravity tapering gently from upper shoulders toward lower chest—never drawn as literal lines.",
      poore_removal_test: {
        elements_considered: [
          "Outer rectangular poster border",
          "Corner flourish stars",
          "Background halftone box",
        ],
        elements_cut: [
          "Outer rectangular poster border",
          "Corner flourish stars",
          "Background halftone box",
        ],
        justification:
          "Cut all non-essential frames so the floating silhouette breathes on bare 6.1 oz garment-dyed cotton.",
      },
      calm_to_detail_ratio: "70% calm open cotton & bold mass / 30% focal detail",
      anti_design_guardrails_applied:
        winning.output_lane === "urban_streetwear"
          ? [
              "Break at most 1 alignment rule tied directly to concept meaning",
              "Preserve 1 unmistakable focal anchor with razor-clean print edges",
            ]
          : ["Standard editorial gallery restraint"],
      typography_track:
        wordCount > 6 ? "track_a_python_ofl" : "track_b_native",
      track_a_font_family: wordCount > 6 ? "Fraunces" : null,
      layout_notes: `Centered ${placement} chest print (${isHorizontal ? "1:1" : "4:5"}) anchored 3.0 in below collar seam so graphic never drops onto the stomach.`,
    };

    return writeValidatedJson(outPath, CanvasSchema, mock);
  }

  const playbook = readPlaybook("stage3_canvas.md");
  const { textModel } = getStudioModelConfig();

  const userPrompt = [
    "Winning Concept JSON:",
    JSON.stringify(winning, null, 2),
    "",
    "Garment Blank Spec JSON:",
    JSON.stringify(blank, null, 2),
    "",
    `Lock placement strictly from ${JSON.stringify(blank.supported_placements)} and blank_colorway strictly from ${JSON.stringify(blank.colorways.map((c) => c.id))}.`,
    "Return strictly valid JSON matching the schema.",
  ].join("\n");

  const canvas = await callStructuredJson({
    model: textModel,
    systemInstruction: playbook,
    userPrompt,
    schema: CanvasSchema,
  });

  // Enforce blank colorway parity deterministically
  const matchedCw = blank.colorways.find((c) => c.id === canvas.blank_colorway);
  if (!matchedCw) {
    throw new Error(
      `Stage 3 selected unsupported blank_colorway "${canvas.blank_colorway}".`
    );
  }
  if (!blank.supported_placements.includes(canvas.placement)) {
    throw new Error(
      `Stage 3 selected unsupported placement "${canvas.placement}" for ${blank.blank_id}.`
    );
  }

  const normalized: CanvasSpec = {
    ...canvas,
    blank_id: blank.blank_id,
    blank_colorway_hex: matchedCw.hex,
    polarity: matchedCw.polarity,
    knockout_bg_hex: matchedCw.knockout_bg_hex,
  };

  return writeValidatedJson(outPath, CanvasSchema, normalized);
}
