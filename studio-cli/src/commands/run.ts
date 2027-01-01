import path from "node:path";
import { z } from "zod";
import {
  ensureDir,
  generateRunId,
  writeValidatedJson,
} from "../lib/io.js";
import { getRunDir, getSlotDir } from "../lib/paths.js";
import {
  ExcavationModeSchema,
  OutputLaneSchema,
  type ExcavationMode,
  type OutputLane,
} from "../schemas.js";
import { runStage0Excavate } from "../stages/stage0_excavate.js";
import { runStage1Roll } from "../stages/stage1_roll.js";
import { runStage2Ideate } from "../stages/stage2_ideate.js";
import { runStage3Canvas } from "../stages/stage3_canvas.js";
import { runStage4Surface } from "../stages/stage4_surface.js";
import { runStage5RenderQa } from "../stages/stage5_render_qa.js";

const RunMetaSchema = z.object({
  run_id: z.string(),
  created_at: z.string(),
  niche: z.string(),
  blank_id: z.string(),
  mode: z.string(),
  lane: z.string(),
  slots: z.array(z.string()),
  dry_run: z.boolean(),
});

export interface RunCommandArgs {
  niche: string;
  slots: number;
  mode: ExcavationMode | "auto";
  lane: OutputLane | "auto";
  blankId: string;
  runId?: string;
  dryRun: boolean;
}

export async function executeRunCommand(args: RunCommandArgs): Promise<string> {
  if (!args.niche.trim()) {
    throw new Error("Missing required --niche flag. Example: --niche \"indie bookshop regulars\"");
  }
  if (args.mode !== "auto") {
    ExcavationModeSchema.parse(args.mode);
  }
  if (args.lane !== "auto") {
    OutputLaneSchema.parse(args.lane);
  }

  const slotCount = Math.max(1, Math.min(12, Math.floor(args.slots)));
  const runId = args.runId?.trim() || generateRunId(args.niche);
  const runDir = getRunDir(runId);
  ensureDir(runDir);

  const slotNames = Array.from(
    { length: slotCount },
    (_, i) => `slot_${String(i + 1).padStart(2, "0")}`
  );

  writeValidatedJson(path.join(runDir, "run_meta.json"), RunMetaSchema, {
    run_id: runId,
    created_at: new Date().toISOString(),
    niche: args.niche,
    blank_id: args.blankId,
    mode: args.mode,
    lane: args.lane,
    slots: slotNames,
    dry_run: args.dryRun,
  });

  console.log(
    `\n=== Field & Press Studio CLI — Run ${runId} (${slotCount} slot${slotCount === 1 ? "" : "s"}, ${args.dryRun ? "DRY-RUN" : "LIVE"}) ===`
  );

  const batchCooldownGroups = new Set<string>();
  const summaryRows: Array<{
    slot: string;
    lane: string;
    container: string;
    colorway: string;
    title: string;
    qaStatus: string;
    score: number;
  }> = [];

  for (let i = 0; i < slotNames.length; i += 1) {
    const slot = slotNames[i];
    const slotDir = getSlotDir(runId, slot);
    ensureDir(slotDir);

    console.log(`\n[${slot}] Stage 0 — Excavation & IP Firewall...`);
    await runStage0Excavate({
      slotDir,
      niche: args.niche,
      mode: args.mode,
      blankId: args.blankId,
      slotIndex: i,
      dryRun: args.dryRun,
    });

    console.log(`[${slot}] Stage 1 — Deterministic Constraint Roll...`);
    const constraints = runStage1Roll({
      runId,
      slot,
      slotDir,
      slotIndex: i,
      totalSlots: slotCount,
      lane: args.lane,
      batchCooldownGroups,
    });

    console.log(
      `[${slot}] Stage 2 — Generate 6 (Agent 1A), Kill 5 (Agent 1B)...`
    );
    await runStage2Ideate({
      runId,
      slot,
      slotDir,
      dryRun: args.dryRun,
    });

    console.log(`[${slot}] Stage 3 — Spatial Architecture & Torso Ergonomics...`);
    const canvas = await runStage3Canvas({
      slotDir,
      blankId: args.blankId,
      slotIndex: i,
      dryRun: args.dryRun,
    });

    console.log(`[${slot}] Stage 4 — Ink Physics & 5-Block Prompt Compiler...`);
    const surface = await runStage4Surface({
      slotDir,
      blankId: args.blankId,
      dryRun: args.dryRun,
    });

    console.log(
      `[${slot}] Stage 5 — Render, 150px/Silhouette Diagnostics & Vision QA...`
    );
    const qa = await runStage5RenderQa({
      runId,
      slot,
      slotDir,
      dryRun: args.dryRun,
    });

    summaryRows.push({
      slot,
      lane: constraints.output_lane,
      container: constraints.container ?? "null (unboxed)",
      colorway: canvas.blank_colorway,
      title: surface.metadata.pdp_copy.title,
      qaStatus: qa.status,
      score: qa.final_score,
    });
  }

  console.log("\n--- Run Summary ---");
  for (const r of summaryRows) {
    console.log(
      `  ${r.slot} | ${r.lane.padEnd(17)} | container=${r.container.padEnd(18)} | ${r.colorway.padEnd(15)} | QA=${r.qaStatus} (${r.score}/10) | "${r.title}"`
    );
  }
  console.log(`\nNext step: npm run cli:triage -- ${runId}`);
  return runId;
}
