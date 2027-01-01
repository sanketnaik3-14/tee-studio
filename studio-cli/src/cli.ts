#!/usr/bin/env node
import { loadStudioEnv } from "./lib/env.js";
import { executePrepCommand } from "./commands/prep.js";
import { executeReelCommand } from "./commands/reel.js";
import { executeRunCommand } from "./commands/run.js";
import { executeStageCommand } from "./commands/stage.js";
import { executeTriageCommand } from "./commands/triage.js";
import type { ExcavationMode, OutputLane } from "./schemas.js";

function printHelp(): void {
  console.log(`
Field & Press Studio — Stateless 7-Stage Graphic Tee Pipeline CLI (tee-studio)

Usage:
  tsx src/cli.ts <command> [options]

Commands:
  run      Run Stages 0–5 (Excavate -> Roll -> Ideate/Kill -> Canvas -> Surface -> Render/QA)
           Options:
             --niche "<text>"      Required target niche (e.g. "indie bookshop regulars")
             --slots <N>           Number of batch slots (default: 2, max: 12)
             --mode <mode>         insider | lens | auto (default: auto)
             --lane <lane>         auto | quiet_craft | unboxed_collision | urban_streetwear | minimalist_type
             --blank <blank_id>    Blank JSON id in blanks/ (default: comfort_colors_1717)
             --run-id <id>         Optional custom run ID
             --dry-run             Mock Gemini calls locally (runs real Python imaging & validators)

  triage   Generate runs/<run-id>/triage_sheet.html and record approve | manual_fix | kill
           Usage: tsx src/cli.ts triage <run-id> [--auto-approve] [--decision slot_01=approve]

  prep     Stage 6A — Run deterministic 7-gate 300 DPI Printify pre-flight on approved slots
           Usage: tsx src/cli.ts prep <run-id>

  stage    Stage 6B — Render hero on-model editorials + flat-lay & macro weave WebP mockups
           Usage: tsx src/cli.ts stage <run-id> [--dry-run]

  reel     Stage 6C — Build 5–10s gemini-omni-1.2-flash reel plan & ffmpeg stitcher stub
           Usage: tsx src/cli.ts reel <run-id>
`);
}

function parseFlags(argv: string[]): {
  positional: string[];
  flags: Record<string, string | boolean | string[]>;
} {
  const positional: string[] = [];
  const flags: Record<string, string | boolean | string[]> = {};

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        flags[key] = true;
      } else {
        i += 1;
        const existing = flags[key];
        if (existing === undefined) {
          flags[key] = next;
        } else if (Array.isArray(existing)) {
          existing.push(next);
        } else {
          flags[key] = [String(existing), next];
        }
      }
    } else {
      positional.push(token);
    }
  }
  return { positional, flags };
}

function getStringFlag(
  flags: Record<string, string | boolean | string[]>,
  key: string
): string | undefined {
  const val = flags[key];
  if (typeof val === "string") return val;
  if (Array.isArray(val)) return val[val.length - 1];
  return undefined;
}

async function main(): Promise<void> {
  loadStudioEnv();
  const [, , command, ...rest] = process.argv;

  if (!command || command === "--help" || command === "-h" || command === "help") {
    printHelp();
    return;
  }

  const { positional, flags } = parseFlags(rest);

  switch (command) {
    case "run": {
      const niche = getStringFlag(flags, "niche") ?? positional[0] ?? "";
      const slotsRaw = getStringFlag(flags, "slots");
      const slots = slotsRaw ? Number.parseInt(slotsRaw, 10) : 2;
      const mode = (getStringFlag(flags, "mode") ?? "auto") as
        | ExcavationMode
        | "auto";
      const lane = (getStringFlag(flags, "lane") ?? "auto") as
        | OutputLane
        | "auto";
      const blankId = getStringFlag(flags, "blank") ?? "comfort_colors_1717";
      const runId = getStringFlag(flags, "run-id");
      const dryRun = Boolean(flags["dry-run"]);

      await executeRunCommand({
        niche,
        slots: Number.isFinite(slots) ? slots : 2,
        mode,
        lane,
        blankId,
        runId,
        dryRun,
      });
      return;
    }

    case "triage": {
      const runId = positional[0] ?? getStringFlag(flags, "run-id");
      if (!runId) {
        throw new Error("Usage: triage <run-id> [--auto-approve]");
      }
      const autoApprove = Boolean(flags["auto-approve"]);
      const decisionRaw = flags["decision"];
      let decisions: Record<string, "approve" | "manual_fix" | "kill"> | undefined;
      if (decisionRaw) {
        const list = Array.isArray(decisionRaw)
          ? decisionRaw
          : [String(decisionRaw)];
        decisions = {};
        for (const pair of list) {
          const [slot, act] = pair.split("=");
          if (
            slot &&
            (act === "approve" || act === "manual_fix" || act === "kill")
          ) {
            decisions[slot] = act;
          }
        }
      }
      await executeTriageCommand({ runId, autoApprove, decisions });
      return;
    }

    case "prep": {
      const runId = positional[0] ?? getStringFlag(flags, "run-id");
      if (!runId) {
        throw new Error("Usage: prep <run-id>");
      }
      await executePrepCommand(runId);
      return;
    }

    case "stage": {
      const runId = positional[0] ?? getStringFlag(flags, "run-id");
      if (!runId) {
        throw new Error("Usage: stage <run-id> [--dry-run]");
      }
      const dryRun = Boolean(flags["dry-run"]);
      await executeStageCommand({ runId, dryRun });
      return;
    }

    case "reel": {
      const runId = positional[0] ?? getStringFlag(flags, "run-id");
      if (!runId) {
        throw new Error("Usage: reel <run-id>");
      }
      await executeReelCommand(runId);
      return;
    }

    default:
      console.error(`Unknown command: ${command}`);
      printHelp();
      process.exit(1);
  }
}

main().catch((err) => {
  console.error(`\n[tee-studio error] ${(err as Error).message}`);
  process.exit(1);
});
