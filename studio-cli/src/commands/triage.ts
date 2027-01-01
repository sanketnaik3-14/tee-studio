import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { readValidatedJson, writeValidatedJson } from "../lib/io.js";
import { getRunDir, getSlotDir } from "../lib/paths.js";
import {
  CanvasSchema,
  RenderQaReportSchema,
  SurfaceSchema,
  TriageDecisionSchema,
  WinningConceptSchema,
  type TriageDecision,
} from "../schemas.js";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export interface TriageCommandArgs {
  runId: string;
  autoApprove?: boolean;
  decisions?: Record<string, "approve" | "manual_fix" | "kill">;
}

export async function executeTriageCommand(
  args: TriageCommandArgs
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

  const cardsHtml: string[] = [];
  const survivingSlots: Array<{
    slot: string;
    slotDir: string;
    title: string;
    score: number;
    colorway: string;
    status: string;
  }> = [];

  for (const slot of slotEntries) {
    const slotDir = getSlotDir(args.runId, slot);
    const qaPath = path.join(slotDir, "qa_report.json");
    const surfacePath = path.join(slotDir, "surface.json");
    const canvasPath = path.join(slotDir, "canvas.json");
    const winningPath = path.join(slotDir, "winning_concept.json");

    if (
      !fs.existsSync(qaPath) ||
      !fs.existsSync(surfacePath) ||
      !fs.existsSync(canvasPath) ||
      !fs.existsSync(winningPath)
    ) {
      continue;
    }

    const qa = readValidatedJson(qaPath, RenderQaReportSchema);
    const surface = readValidatedJson(surfacePath, SurfaceSchema);
    const canvas = readValidatedJson(canvasPath, CanvasSchema);
    const winning = readValidatedJson(winningPath, WinningConceptSchema);

    survivingSlots.push({
      slot,
      slotDir,
      title: surface.metadata.pdp_copy.title,
      score: qa.final_score,
      colorway: canvas.blank_colorway,
      status: qa.status,
    });

    cardsHtml.push(`
      <article class="card">
        <header>
          <span class="eyebrow">${escapeHtml(slot.toUpperCase())} · ${escapeHtml(winning.output_lane)} · ${escapeHtml(canvas.blank_colorway)} (${escapeHtml(canvas.placement)})</span>
          <h2>${escapeHtml(surface.metadata.pdp_copy.title)}</h2>
          <p class="meta">Vision QA: <strong>${qa.final_score.toFixed(1)}/10</strong> (${escapeHtml(qa.status)}) · Critic: <strong>${winning.critic_score.toFixed(1)}/10</strong> · Attempts: ${qa.attempts}</p>
        </header>
        <div class="views">
          <figure>
            <img src="./${escapeHtml(slot)}/${escapeHtml(qa.active_raw_image)}" alt="Raw render" />
            <figcaption>Raw Render (${escapeHtml(qa.active_raw_image)})</figcaption>
          </figure>
          <figure class="small">
            <img src="./${escapeHtml(slot)}/${escapeHtml(qa.preview_150px)}" alt="150px scroll test" />
            <figcaption>150px Scroll-Stop</figcaption>
          </figure>
          <figure>
            <img src="./${escapeHtml(slot)}/${escapeHtml(qa.preview_silhouette)}" alt="Silhouette test" />
            <figcaption>20–30ft Silhouette</figcaption>
          </figure>
        </div>
        <p class="summary"><strong>5-Word Summary:</strong> ${escapeHtml(winning.concept.five_word_summary)} — <strong>Wearing Context:</strong> ${escapeHtml(winning.concept.wearing_context)}</p>
      </article>
    `);
  }

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Field &amp; Press Triage Sheet — ${escapeHtml(args.runId)}</title>
  <style>
    body { margin: 0; padding: 32px; background: #FAF9F6; color: #18181B; font-family: system-ui, -apple-system, sans-serif; }
    h1 { margin: 0 0 8px; font-weight: 600; }
    .sub { color: #52525B; margin: 0 0 28px; }
    .grid { display: grid; grid-template-columns: 1fr; gap: 24px; max-width: 1200px; }
    .card { background: #FFFFFF; border: 1px solid #E4E0D8; border-radius: 6px; padding: 20px; }
    .eyebrow { font-size: 12px; letter-spacing: 0.06em; text-transform: uppercase; color: #8C3B2B; font-weight: 600; }
    h2 { margin: 4px 0 6px; font-size: 20px; }
    .meta { margin: 0 0 16px; font-size: 13px; color: #52525B; }
    .views { display: grid; grid-template-columns: 2fr 1fr 1.5fr; gap: 16px; align-items: start; }
    figure { margin: 0; background: #F2EFE9; border: 1px solid #E4E0D8; border-radius: 4px; padding: 10px; text-align: center; }
    img { max-width: 100%; height: auto; display: block; margin: 0 auto; }
    figure.small img { width: 150px; }
    figcaption { margin-top: 8px; font-size: 12px; color: #52525B; }
    .summary { margin: 14px 0 0; font-size: 14px; color: #52525B; }
  </style>
</head>
<body>
  <h1>Field &amp; Press — Human Triage Sheet</h1>
  <p class="sub">Run ID: <code>${escapeHtml(args.runId)}</code> · Inspect raw render, 150px mobile thumbnail, and 20–30ft silhouette before tagging approve / manual_fix / kill.</p>
  <main class="grid">
    ${cardsHtml.join("\n")}
  </main>
</body>
</html>
`;

  const htmlPath = path.join(runDir, "triage_sheet.html");
  fs.writeFileSync(htmlPath, html, "utf8");
  console.log(`\nGenerated triage sheet: ${htmlPath}`);

  const rl =
    !args.autoApprove && !args.decisions
      ? readline.createInterface({ input, output })
      : null;

  try {
    for (const item of survivingSlots) {
      let decision: "approve" | "manual_fix" | "kill";
      let notes = "";

      if (args.decisions && args.decisions[item.slot]) {
        decision = args.decisions[item.slot];
        notes = "Tagged via CLI --decision flag.";
      } else if (args.autoApprove) {
        decision = item.status === "ready_for_triage" ? "approve" : "kill";
        notes =
          decision === "approve"
            ? "Auto-approved via --auto-approve."
            : "Auto-killed (failed Stage 5 Vision QA).";
      } else if (rl) {
        console.log(
          `\n[${item.slot}] "${item.title}" | ${item.colorway} | QA: ${item.score}/10 (${item.status})`
        );
        const answer = (
          await rl.question("  Decision [approve / manual_fix / kill]: ")
        )
          .trim()
          .toLowerCase();
        if (answer === "approve" || answer === "a") {
          decision = "approve";
        } else if (answer === "manual_fix" || answer === "m") {
          decision = "manual_fix";
          notes =
            "Flagged for 30-second PS/AI surgery; place edited PNG as manual_fixed.png before running prep.";
        } else {
          decision = "kill";
        }
      } else {
        decision = "kill";
      }

      const record: TriageDecision = {
        run_id: args.runId,
        slot: item.slot,
        decision,
        notes,
        decided_at: new Date().toISOString(),
      };
      writeValidatedJson(
        path.join(item.slotDir, "triage.json"),
        TriageDecisionSchema,
        record
      );
      console.log(`  -> ${item.slot}: ${decision}`);
    }
  } finally {
    rl?.close();
  }

  console.log(`\nNext step: npm run cli:prep -- ${args.runId}`);
}
