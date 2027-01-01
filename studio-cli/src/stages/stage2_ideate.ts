import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { getStudioModelConfig } from "../lib/env.js";
import { callStructuredJson } from "../lib/gemini.js";
import {
  readPlaybook,
  readValidatedJson,
  writeValidatedJson,
} from "../lib/io.js";
import { getRunDir, getStudioFilePath } from "../lib/paths.js";
import {
  ConceptCandidateSchema,
  ConstraintsSchema,
  CriticOutputSchema,
  ExcavationSchema,
  IdeationBatchSchema,
  IpBlocklistSchema,
  WinningConceptSchema,
  type ConceptCandidate,
  type CriticOutput,
  type IdeationBatch,
  type WinningConcept,
} from "../schemas.js";

const BacklogFileSchema = z.array(
  z.object({
    run_id: z.string(),
    slot: z.string(),
    saved_at: z.string(),
    niche: z.string(),
    output_lane: z.string(),
    runner_up: ConceptCandidateSchema,
    critic_rationale: z.string(),
  })
);

export interface Stage2Options {
  runId: string;
  slot: string;
  slotDir: string;
  dryRun: boolean;
}

function buildDryRunCandidates(
  niche: string,
  outputLane: string
): IdeationBatch {
  const isWordless = outputLane === "unboxed_collision";
  const isTypeOnly = outputLane === "minimalist_type";

  const makeCand = (
    idx: number,
    title: string,
    summary: string,
    lane:
      | "quiet_ritual_longevity"
      | "everyday_friction_absurdity"
      | "vulnerable_human_truth"
      | "craft_joy_intellectual_artifact",
    role: "anchorage" | "relay" | "ironic_disjunction" | "wordless",
    strings: string[],
    format: "graphic_only" | "graphic_and_text" | "text_only"
  ): ConceptCandidate => ({
    candidate_id: `cand_${idx}`,
    working_title: title,
    five_word_summary: summary,
    buyer_persona: `Design-conscious ${niche} enthusiast who prefers understated museum-shop apparel`,
    wearing_context: "weekend indie bookstore and neighborhood coffee walk",
    emotional_lane_used: lane,
    maya_anchor: "Classic archival botanical/field-guide chest emblem",
    maya_novelty_levers: [
      `Subtle ${niche} insider ritual fused into a single sculptural silhouette`,
    ],
    ideation_mechanic:
      idx % 2 === 0 ? "craft_joy_axiom" : "conceptual_blending",
    barthes_text_role: role,
    quoted_strings: strings,
    subject_mandate: "single_subject",
    phillips_mcquarrie_fusion:
      "Fuses an open clothbound field ledger with a brass pocket caliper into one unified silhouette.",
    visual_description: `Single centered sculptural emblem for ${niche} fusing a worn hardcover spine with native botanical stems and clean negative-space channels.`,
    design_format: format,
  });

  const primaryFormat = isTypeOnly
    ? "text_only"
    : isWordless
    ? "graphic_only"
    : "graphic_and_text";
  const primaryRole = isWordless ? "wordless" : "anchorage";
  const primaryStrings = isWordless ? [] : ["QUIET FIELD NOTES"];

  return {
    candidates: [
      makeCand(
        1,
        "Quiet Field Notes Ledger Emblem",
        "Open ledger fused with flora",
        "craft_joy_intellectual_artifact",
        primaryRole,
        primaryStrings,
        primaryFormat
      ),
      makeCand(
        2,
        "Six AM Bench Ritual",
        "Warm mug and brass ruler",
        "quiet_ritual_longevity",
        "relay",
        ["BEFORE THE ROOM WAKES"],
        "graphic_and_text"
      ),
      makeCand(
        3,
        "Margin Tally Specimen",
        "Pencil ticks along curved spine",
        "everyday_friction_absurdity",
        "ironic_disjunction",
        ["NOTE TO SELF"],
        "graphic_and_text"
      ),
      makeCand(
        4,
        "Silent Regulars Crest",
        "Unboxed emblem for quiet clubs",
        "vulnerable_human_truth",
        "wordless",
        [],
        "graphic_only"
      ),
      makeCand(
        5,
        "Ratio & Patience Formula",
        "Minimalist domain law colophon",
        "craft_joy_intellectual_artifact",
        "anchorage",
        ["RATIO OVER RUSH"],
        "text_only"
      ),
      makeCand(
        6,
        "Pocket Inventory Study",
        "Brass clip and folded tag",
        "quiet_ritual_longevity",
        "wordless",
        [],
        "graphic_only"
      ),
    ],
  };
}

/**
 * STAGE 2 — Two Strictly Separate Stateless LLM Calls:
 * - Agent 1A (Ideator): reads ONLY excavation.json + constraints.json -> 6 candidates
 * - Agent 1B (Detached Critic): reads ONLY the 6 candidates + cliche_wall + ip_blocklist.json -> kills 5
 */
export async function runStage2Ideate(
  options: Stage2Options
): Promise<WinningConcept> {
  const { runId, slot, slotDir, dryRun } = options;

  const excavation = readValidatedJson(
    path.join(slotDir, "excavation.json"),
    ExcavationSchema
  );
  const constraints = readValidatedJson(
    path.join(slotDir, "constraints.json"),
    ConstraintsSchema
  );
  const ipBlocklist = readValidatedJson(
    getStudioFilePath("ip_blocklist.json"),
    IpBlocklistSchema
  );

  let ideationBatch: IdeationBatch;
  let criticOutput: CriticOutput;

  if (dryRun) {
    ideationBatch = buildDryRunCandidates(
      excavation.niche,
      constraints.output_lane
    );
    criticOutput = {
      winner_id: "cand_1",
      runner_up_id: "cand_2",
      evaluations: ideationBatch.candidates.map((c, idx) => ({
        candidate_id: c.candidate_id,
        gate1_pride_and_blank_tee: idx === 0 ? 9.4 : idx === 1 ? 8.6 : 6.8,
        gate2_five_word_clarity: idx === 0 ? 9.5 : 8.0,
        gate3_maya_scroll_stop: idx === 0 ? 9.2 : 7.8,
        gate4_subject_zero_cliche: idx === 0 ? 9.5 : 8.0,
        gate5_ip_publicity_safe: true,
        total_score: idx === 0 ? 9.4 : idx === 1 ? 8.5 : 7.2,
        verdict: idx === 0 ? "winner" : idx === 1 ? "runner_up" : "killed",
        rationale:
          idx === 0
            ? "Passes Pride Test and Blank Tee Test cleanly with a cohesive single-subject fusion."
            : idx === 1
            ? "Strong atmospheric second choice; saved to backlog for future drops."
            : "Weaker 0.8s silhouette distinction compared to #1 survivor.",
      })),
    };
  } else {
    const { reasoningModel } = getStudioModelConfig();

    // --- CALL 1: Agent 1A (Ideator) — ONLY excavation.json + constraints.json ---
    const ideatorPlaybook = readPlaybook("stage2_ideate_1a.md");
    const ideatorPrompt = [
      "Excavation JSON:",
      JSON.stringify(excavation, null, 2),
      "",
      "Constraints JSON:",
      JSON.stringify(constraints, null, 2),
      "",
      "Generate exactly 6 distinct, wearable candidates strictly obeying constraints.json and excavation.cliche_wall.",
    ].join("\n");

    ideationBatch = await callStructuredJson({
      model: reasoningModel,
      systemInstruction: ideatorPlaybook,
      userPrompt: ideatorPrompt,
      schema: IdeationBatchSchema,
    });

    // --- CALL 2: Agent 1B (Detached Critic) — Fresh stateless call, ONLY 6 candidates + cliche_wall + ip_blocklist ---
    const criticPlaybook = readPlaybook("stage2_critic_1b.md");
    const criticPrompt = [
      "Candidates to Evaluate (Kill 5, Pick 1 Winner + 1 Runner-Up):",
      JSON.stringify(ideationBatch.candidates, null, 2),
      "",
      "Banned Cliché Wall:",
      JSON.stringify(excavation.cliche_wall, null, 2),
      "",
      "IP Blocklist Policy:",
      JSON.stringify(ipBlocklist, null, 2),
    ].join("\n");

    criticOutput = await callStructuredJson({
      model: reasoningModel,
      systemInstruction: criticPlaybook,
      userPrompt: criticPrompt,
      schema: CriticOutputSchema,
    });
  }

  // Persist intermediate stateless artifacts for full inspectability
  writeValidatedJson(
    path.join(slotDir, "ideation_candidates.json"),
    IdeationBatchSchema,
    ideationBatch
  );
  writeValidatedJson(
    path.join(slotDir, "critic_scores.json"),
    CriticOutputSchema,
    criticOutput
  );

  const winnerCand =
    ideationBatch.candidates.find(
      (c) => c.candidate_id === criticOutput.winner_id
    ) ?? ideationBatch.candidates[0];
  const winnerEval = criticOutput.evaluations.find(
    (e) => e.candidate_id === winnerCand.candidate_id
  );

  const runnerUpCand =
    ideationBatch.candidates.find(
      (c) => c.candidate_id === criticOutput.runner_up_id
    ) ??
    ideationBatch.candidates.find(
      (c) => c.candidate_id !== winnerCand.candidate_id
    )!;
  const runnerUpEval = criticOutput.evaluations.find(
    (e) => e.candidate_id === runnerUpCand.candidate_id
  );

  const winningConcept: WinningConcept = {
    run_id: runId,
    slot,
    niche: excavation.niche,
    output_lane: constraints.output_lane,
    operating_mode: constraints.operating_mode,
    container: constraints.container,
    unacceptable_color_override: constraints.unacceptable_color_override,
    cliche_wall: excavation.cliche_wall,
    concept: winnerCand,
    critic_score: winnerEval?.total_score ?? 9.0,
    critic_rationale:
      winnerEval?.rationale ?? "Selected as top survivor across all 5 gates.",
    killed_summary: ideationBatch.candidates
      .filter((c) => c.candidate_id !== winnerCand.candidate_id)
      .map((c) => {
        const ev = criticOutput.evaluations.find(
          (e) => e.candidate_id === c.candidate_id
        );
        return {
          candidate_id: c.candidate_id,
          working_title: c.working_title,
          verdict:
            c.candidate_id === runnerUpCand.candidate_id
              ? ("runner_up" as const)
              : ("killed" as const),
          rationale: ev?.rationale ?? "Eliminated by detached critic.",
        };
      }),
  };

  // Append #2 runner-up to runs/<run_id>/backlog.json
  const backlogPath = path.join(getRunDir(runId), "backlog.json");
  const existingBacklog = fs.existsSync(backlogPath)
    ? readValidatedJson(backlogPath, BacklogFileSchema)
    : [];
  existingBacklog.push({
    run_id: runId,
    slot,
    saved_at: new Date().toISOString(),
    niche: excavation.niche,
    output_lane: constraints.output_lane,
    runner_up: runnerUpCand,
    critic_rationale:
      runnerUpEval?.rationale ?? "Runner-up concept preserved for future drop.",
  });
  writeValidatedJson(backlogPath, BacklogFileSchema, existingBacklog);

  return writeValidatedJson(
    path.join(slotDir, "winning_concept.json"),
    WinningConceptSchema,
    winningConcept
  );
}
