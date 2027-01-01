import path from "node:path";
import { getStudioModelConfig } from "../lib/env.js";
import { callStructuredJson } from "../lib/gemini.js";
import {
  readPlaybook,
  readValidatedJson,
  writeValidatedJson,
} from "../lib/io.js";
import { getBlankPath, getStudioFilePath } from "../lib/paths.js";
import { checkIpBlocklist } from "../lib/validators.js";
import {
  BlankSpecSchema,
  ExcavationSchema,
  IpBlocklistSchema,
  LensesFileSchema,
  type Excavation,
  type ExcavationMode,
} from "../schemas.js";

export interface Stage0Options {
  slotDir: string;
  niche: string;
  mode: ExcavationMode | "auto";
  blankId: string;
  slotIndex: number;
  dryRun: boolean;
}

export async function runStage0Excavate(
  options: Stage0Options
): Promise<Excavation> {
  const { slotDir, niche, blankId, slotIndex, dryRun } = options;

  // Verify blank exists & load IP blocklist + lenses
  readValidatedJson(getBlankPath(blankId), BlankSpecSchema);
  const ipBlocklist = readValidatedJson(
    getStudioFilePath("ip_blocklist.json"),
    IpBlocklistSchema
  );
  const lensesFile = readValidatedJson(
    getStudioFilePath("lenses_v1.json"),
    LensesFileSchema
  );

  // Enforce IP Firewall on niche intake immediately
  const intakeIpHits = checkIpBlocklist(niche, ipBlocklist);
  if (intakeIpHits.length > 0) {
    throw new Error(
      `Stage 0 IP Firewall blocked niche "${niche}". Prohibited terms detected: ${intakeIpHits.join(", ")}`
    );
  }

  const resolvedMode: ExcavationMode =
    options.mode === "auto"
      ? slotIndex % 2 === 0
        ? "insider"
        : "lens"
      : options.mode;

  const outPath = path.join(slotDir, "excavation.json");

  if (dryRun) {
    const pickedLenses = [
      lensesFile.lenses[slotIndex % lensesFile.lenses.length].name,
      lensesFile.lenses[(slotIndex + 5) % lensesFile.lenses.length].name,
    ];

    const mock: Excavation = {
      niche,
      mode: resolvedMode,
      blank_id: blankId,
      ip_clearance_notes:
        "Cleared against ip_blocklist.json — zero brand trade dress, trademark parodies, celebrities, or living artists.",
      emotional_lanes: {
        quiet_ritual_longevity: [
          `Early-morning quiet setup practiced by seasoned ${niche} regulars`,
          "Hand-worn tools and notebooks kept in daily rotation for a decade",
        ],
        everyday_friction_absurdity: [
          `Minor, universally recognizable mishaps that happen to every ${niche} practitioner once a month`,
          "Over-engineered improvised fixes held together with masking tape and patience",
        ],
        vulnerable_human_truth: [
          `Finding quiet belonging among strangers who share ${niche} without needing small talk`,
          "Returning to a small personal ritual after a loud, exhausting week",
        ],
        craft_joy_intellectual_artifact: [
          `The exact physical ratio, rule of thumb, or domain law that ${niche} insiders genuinely love mastering`,
          "The unmistakable sensory click when technique and timing finally align",
        ],
      },
      cliche_wall: [
        "Loud generic motivational slogans or sarcasm clichés",
        "Clipart stick-figures or cartoon mascots",
        "Literal 'I love [niche]' novelty badges",
        "Overused skull/lightning/flame tropes unrelated to the subject",
      ],
      insider_data:
        resolvedMode === "insider"
          ? {
              physical_props: [
                "Well-worn brass calipers or pocket ruler",
                "Dog-eared field notebook with pencil margin tallies",
                "Heavy stoneware mug with subtle tea/coffee ring",
                "Woven canvas apron or carry tote with chalk/graphite smudges",
                "Glass apothecary jar holding sorted small spare parts or clippings",
              ],
              micro_behaviors: [
                "Checking weight or balance instinctively before starting",
                "Wiping down the work surface before anyone else arrives",
                "Leaving silent margin marks rather than highlighting",
                "Recognizing a fellow regular by a single worn piece of gear",
                "Pausing mid-task to listen for the right tactile click",
              ],
              space_palette: [
                "Aged unbleached paper & warm parchment",
                "Weathered walnut timber & cast iron",
                "Deep pine needle shadow & olive canvas",
                "Muted kiln-fired terracotta clay",
              ],
            }
          : null,
      lens_data:
        resolvedMode === "lens"
          ? {
              selected_lenses: pickedLenses,
              physical_observations: [
                "Thumb-worn patina concentrated on the left edge of the daily tool",
                "Handwritten tally ticks clustered in the upper corner of a bench card",
                "Quiet ten-minute morning reset before the room fills up",
                "A small improvised rubber-band shim solving a tiny mechanical rattle",
                "Two regulars exchanging a subtle nod over the same weather-worn kit",
              ],
            }
          : null,
    };

    return writeValidatedJson(outPath, ExcavationSchema, mock);
  }

  const playbook = readPlaybook("stage0_excavate.md");
  const { textModel } = getStudioModelConfig();

  const userPrompt = [
    `Niche: "${niche}"`,
    `Mode: "${resolvedMode}"`,
    `Blank ID: "${blankId}"`,
    "",
    "IP Blocklist Policy:",
    JSON.stringify(ipBlocklist, null, 2),
    "",
    resolvedMode === "lens"
      ? `Select exactly 2 pure lenses from lenses_v1.json below and set insider_data to null:\n${JSON.stringify(lensesFile.lenses, null, 2)}`
      : "Mode is insider: populate insider_data (5 physical_props, 5 micro_behaviors, space_palette) and set lens_data to null.",
    "",
    "Return strictly valid JSON matching the schema. Zero art styles, layouts, or design keywords allowed.",
  ].join("\n");

  const result = await callStructuredJson({
    model: textModel,
    systemInstruction: playbook,
    userPrompt,
    schema: ExcavationSchema,
  });

  // Post-check IP firewall on generated excavation
  const postHits = checkIpBlocklist(JSON.stringify(result), ipBlocklist);
  if (postHits.length > 0) {
    throw new Error(
      `Stage 0 output failed post-generation IP firewall: ${postHits.join(", ")}`
    );
  }

  return writeValidatedJson(outPath, ExcavationSchema, result);
}
