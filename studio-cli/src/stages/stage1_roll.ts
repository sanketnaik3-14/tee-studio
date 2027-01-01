import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { readValidatedJson, writeValidatedJson } from "../lib/io.js";
import { getStudioFilePath } from "../lib/paths.js";
import {
  ConstraintsSchema,
  ModifiersFileSchema,
  type Constraints,
  type Modifier,
  type OperatingMode,
  type OutputLane,
} from "../schemas.js";

const OUTPUT_LANES: OutputLane[] = [
  "quiet_craft",
  "unboxed_collision",
  "urban_streetwear",
  "minimalist_type",
];

const RecentRunEntrySchema = z.object({
  run_id: z.string(),
  slot: z.string().optional(),
  timestamp: z.string(),
  cooldown_groups: z.array(z.string()),
});
const RecentRunsSchema = z.array(RecentRunEntrySchema);

/** Deterministic PRNG (Mulberry32) */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export interface Stage1Options {
  runId: string;
  slot: string;
  slotDir: string;
  slotIndex: number;
  totalSlots: number;
  lane: OutputLane | "auto";
  batchCooldownGroups?: Set<string>;
}

/**
 * STAGE 1 — 100% Deterministic Constraint Roll (ZERO LLM calls).
 * - Cycles evenly across 4 Output Lanes when lane === "auto"
 * - Rolls Operating Mode (Mode 1: 20%, Mode 2 MAYA Sweet Spot: 65%, Mode 3 Avant-Garde: 15%)
 * - Enforces exact 50% container = null quota across batch slots
 * - Enforces 5-run cooldown on every modifier's cooldown_group via studio/recent_runs.json
 * - Picks 2–3 conflict-free modifiers verifying conflicts_with arrays
 */
export function runStage1Roll(options: Stage1Options): Constraints {
  const { runId, slot, slotDir, slotIndex, lane, batchCooldownGroups } =
    options;

  const modifiersFile = readValidatedJson(
    getStudioFilePath("modifiers_v1.json"),
    ModifiersFileSchema
  );

  const recentRunsPath = getStudioFilePath("recent_runs.json");
  const recentRuns = fs.existsSync(recentRunsPath)
    ? readValidatedJson(recentRunsPath, RecentRunsSchema)
    : [];

  // Last 5 runs enforce cooldown on cooldown_group (except container_none which is always allowed for the 50% null quota)
  const cooldownGroups = new Set<string>();
  for (const entry of recentRuns.slice(-5)) {
    for (const grp of entry.cooldown_groups) {
      if (grp !== "container_none") {
        cooldownGroups.add(grp);
      }
    }
  }
  if (batchCooldownGroups) {
    for (const grp of batchCooldownGroups) {
      if (grp !== "container_none") {
        cooldownGroups.add(grp);
      }
    }
  }

  const seed = hashString(`${runId}:${slot}:${slotIndex}`);
  const rng = createRng(seed);

  // 1. Output Lane assignment (even cycling on auto)
  const outputLane: OutputLane =
    lane === "auto" ? OUTPUT_LANES[slotIndex % OUTPUT_LANES.length] : lane;

  // 2. Operating Mode roll (Mode 1: 20%, Mode 2 MAYA Sweet Spot: 65%, Mode 3 Avant-Garde: 15%)
  const modeRoll = rng();
  let operatingMode: OperatingMode;
  let operatingModeLabel: string;
  if (modeRoll < 0.2) {
    operatingMode = "mode_1";
    operatingModeLabel = "Mode 1 · Accessible Classic";
  } else if (modeRoll < 0.85) {
    operatingMode = "mode_2";
    operatingModeLabel = "Mode 2 · MAYA Sweet Spot (65% weight)";
  } else {
    operatingMode = "mode_3";
    operatingModeLabel = "Mode 3 · Avant-Garde";
  }

  // 3. Enforce 50% container = null quota across batch slots (even indices = null, odd = eligible container or null)
  const forceContainerNull =
    slotIndex % 2 === 0 || outputLane === "unboxed_collision";

  const picked: Modifier[] = [];
  const pickedIds = new Set<string>();
  const pickedCooldowns = new Set<string>();

  const hasConflict = (candidate: Modifier): boolean => {
    if (pickedIds.has(candidate.id)) return true;
    if (
      candidate.cooldown_group !== "container_none" &&
      pickedCooldowns.has(candidate.cooldown_group)
    ) {
      return true;
    }
    for (const existing of picked) {
      if (
        existing.conflicts_with.includes(candidate.id) ||
        candidate.conflicts_with.includes(existing.id)
      ) {
        return true;
      }
    }
    return false;
  };

  // Pick container modifier first
  let containerValue: string | null = null;
  if (forceContainerNull) {
    const floatMod = modifiersFile.modifiers.find(
      (m) => m.sets_container_null === true
    );
    if (floatMod) {
      picked.push(floatMod);
      pickedIds.add(floatMod.id);
      pickedCooldowns.add(floatMod.cooldown_group);
    }
    containerValue = null;
  } else {
    const containerCandidates = modifiersFile.modifiers.filter(
      (m) =>
        m.category === "container" &&
        !m.sets_container_null &&
        m.allowed_lanes.includes(outputLane) &&
        !cooldownGroups.has(m.cooldown_group)
    );
    if (containerCandidates.length > 0) {
      const chosen =
        containerCandidates[Math.floor(rng() * containerCandidates.length)];
      picked.push(chosen);
      pickedIds.add(chosen.id);
      pickedCooldowns.add(chosen.cooldown_group);
      containerValue = chosen.name;
    } else {
      // Fallback cleanly to unboxed float if all container groups are on cooldown
      const floatMod = modifiersFile.modifiers.find(
        (m) => m.sets_container_null === true
      );
      if (floatMod) {
        picked.push(floatMod);
        pickedIds.add(floatMod.id);
        pickedCooldowns.add(floatMod.cooldown_group);
      }
      containerValue = null;
    }
  }

  // Pick 1–2 additional non-container conflict-free modifiers (total 2–3 modifiers)
  const targetTotal = rng() < 0.5 ? 2 : 3;
  const nonContainerPool = modifiersFile.modifiers.filter(
    (m) =>
      m.category !== "container" &&
      m.allowed_lanes.includes(outputLane) &&
      !cooldownGroups.has(m.cooldown_group)
  );

  // Deterministic Fisher-Yates shuffle
  const shuffled = [...nonContainerPool];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  for (const cand of shuffled) {
    if (picked.length >= targetTotal) break;
    if (!hasConflict(cand)) {
      picked.push(cand);
      pickedIds.add(cand.id);
      pickedCooldowns.add(cand.cooldown_group);
    }
  }

  // Fallback if cooldown filtered everything out: relax cooldown for lane-compatible non-conflicting modifiers
  if (picked.length < 2) {
    for (const cand of modifiersFile.modifiers) {
      if (picked.length >= 2) break;
      if (
        cand.category !== "container" &&
        cand.allowed_lanes.includes(outputLane) &&
        !hasConflict(cand)
      ) {
        picked.push(cand);
        pickedIds.add(cand.id);
        pickedCooldowns.add(cand.cooldown_group);
      }
    }
  }

  const unacceptableColorOverride = picked.some(
    (m) => m.id === "mod_accent_unacceptable_pop"
  );

  if (batchCooldownGroups) {
    for (const m of picked) {
      if (m.cooldown_group !== "container_none") {
        batchCooldownGroups.add(m.cooldown_group);
      }
    }
  }

  const constraints: Constraints = {
    run_id: runId,
    slot,
    seed,
    output_lane: outputLane,
    operating_mode: operatingMode,
    operating_mode_label: operatingModeLabel,
    container: containerValue,
    unacceptable_color_override: unacceptableColorOverride,
    modifiers: picked.map((m) => ({
      id: m.id,
      name: m.name,
      category: m.category,
      cooldown_group: m.cooldown_group,
      description: m.description,
    })),
    active_cooldown_groups_avoided: Array.from(cooldownGroups),
  };

  return writeValidatedJson(
    path.join(slotDir, "constraints.json"),
    ConstraintsSchema,
    constraints
  );
}
