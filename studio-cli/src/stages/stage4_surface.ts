import path from "node:path";
import { getStudioModelConfig } from "../lib/env.js";
import { callStructuredJson } from "../lib/gemini.js";
import {
  readPlaybook,
  readValidatedJson,
  slugify,
  writeValidatedJson,
} from "../lib/io.js";
import { getBlankPath, getStudioFilePath } from "../lib/paths.js";
import { hexLightnessPct, validateSurfaceFirewall } from "../lib/validators.js";
import {
  BlankSpecSchema,
  CanvasSchema,
  InkPhysicsDictSchema,
  IpBlocklistSchema,
  SurfaceSchema,
  WinningConceptSchema,
  type ArtStyle,
  type SurfaceSpec,
} from "../schemas.js";

export interface Stage4Options {
  slotDir: string;
  blankId: string;
  dryRun: boolean;
}

/**
 * STAGE 4 — Ink Physics & 5-Block Prompt Compiler (Agent 3).
 * Reads ONLY winning_concept.json + canvas.json + studio/ink_physics_dict.json + blanks/<blank_id>.json
 * Runs deterministic DTG firewall validation before writing surface.json.
 */
export async function runStage4Surface(
  options: Stage4Options
): Promise<SurfaceSpec> {
  const { slotDir, blankId, dryRun } = options;

  const winning = readValidatedJson(
    path.join(slotDir, "winning_concept.json"),
    WinningConceptSchema
  );
  const canvas = readValidatedJson(
    path.join(slotDir, "canvas.json"),
    CanvasSchema
  );
  const inkDict = readValidatedJson(
    getStudioFilePath("ink_physics_dict.json"),
    InkPhysicsDictSchema
  );
  const ipBlocklist = readValidatedJson(
    getStudioFilePath("ip_blocklist.json"),
    IpBlocklistSchema
  );
  const blank = readValidatedJson(getBlankPath(blankId), BlankSpecSchema);

  const outPath = path.join(slotDir, "surface.json");

  if (dryRun) {
    const isLight = canvas.polarity === "light";
    const structuralHex = isLight ? "#1F2421" : "#EFECE6";
    const accentHex = winning.unacceptable_color_override
      ? "#D95D39"
      : isLight
      ? "#7A3B2E"
      : "#C88A55";

    const blankL = hexLightnessPct(canvas.blank_colorway_hex);
    const title = `${winning.concept.working_title} Tee`;
    const slug = slugify(`${title}-${winning.slot}`);

    const artStyle: ArtStyle =
      winning.output_lane === "minimalist_type"
        ? "minimalist-line-art"
        : winning.output_lane === "urban_streetwear"
        ? "retro-70s-90s"
        : "woodblock-engraving";

    const quotedInstruction =
      winning.concept.quoted_strings.length > 0 &&
      canvas.typography_track === "track_b_native"
        ? `Render ONLY the exact verbatim text ${winning.concept.quoted_strings
            .map((s) => `"${s}"`)
            .join(", ")} in bold, widely kerned editorial serif lettering with wide-open interior letter counters (>= 1.0 mm gap). ZERO extra words, subtitles, signatures, or gibberish.`
        : "Render ZERO text, ZERO letters, ZERO numerals, and ZERO signatures anywhere in the artwork.";

    const containerDirective =
      winning.container === null
        ? "Strictly unboxed floating silhouette with ZERO enclosing rectangles, frames, badges, or background boxes."
        : `Integrate open ${winning.container} framing with generous negative-space breaks.`;

    const prompt = [
      "[DIRECTIVE & CRAFT ENGINE]",
      `Flat 2D print-ready graphic t-shirt artwork for ${winning.niche} centered on a 100% solid uniform ${canvas.knockout_bg_hex} knockout background. Crisp matte water-based ink block-print craft with >= 1.6 mm minimum positive strokes and >= 1.0 mm open negative knockout channels. Zero t-shirt mockups, zero fabric folds, zero studio props.`,
      "",
      "[SPATIAL COMPOSITION & GRAVITY]",
      `${winning.concept.visual_description} ${winning.concept.phillips_mcquarrie_fusion} Organize visual mass using invisible ${canvas.payne_armature} gravity (never draw armature lines). Maintain a 70/30 calm-to-detail balance with generous breathing space around the focal anchor. ${containerDirective}`,
      "",
      "[MULTI-MATERIAL INK & SPOT-COLOR PALETTE]",
      `Strictly 2 opaque matte water-based spot inks on bare fabric ground (60% ground / 30% structural / 10% accent): Primary structural ink ${structuralHex} (warm archival matte) and Accent ink ${accentHex}. 100% solid flat shapes with strict binary opacity — zero soft gradients or translucent edges. Use hex values strictly as color references only — NEVER render hex codes, swatches, or color names as text.`,
      "",
      "[GUIDED FREEDOM]",
      quotedInstruction,
      "",
      "[NEGATIVE FIREWALL]",
      "- TECHNICAL BANS: No t-shirt mockup, no human model, no fabric wrinkles, no soft gradients, no translucent smoke, no lens flares, no outer blur, no drop shadows, no specialty inks (no metallic, no foil, no puff, no glitter, no silicone, no discharge).",
      "- MOOD/PERSONA BANS: No generic novelty clip art, no loud corporate promo aesthetic, no overcrowded collage clutter.",
      `- CLICHÉ BANS: ${winning.cliche_wall.join("; ")}. Zero copyrighted brand logos, trade dress, or celebrity likenesses.`,
    ].join("\n");

    const mock: SurfaceSpec = {
      metadata: {
        aspect_ratio: canvas.aspect_ratio,
        knockout_bg_hex: canvas.knockout_bg_hex,
        blank_colorway: canvas.blank_colorway,
        blank_colorway_hex: canvas.blank_colorway_hex,
        unacceptable_color_override: winning.unacceptable_color_override,
        spot_inks: [
          {
            name: isLight ? "Archival Ink Charcoal" : "Unbleached Warm Bone",
            hex: structuralHex,
            role: "structural_30",
            lightness_contrast_gap_pct: Math.abs(
              hexLightnessPct(structuralHex) - blankL
            ),
          },
          {
            name: winning.unacceptable_color_override
              ? "Signal Terracotta"
              : "Kiln Ochre",
            hex: accentHex,
            role: "accent_10",
            lightness_contrast_gap_pct: Math.abs(
              hexLightnessPct(accentHex) - blankL
            ),
          },
        ],
        min_positive_stroke_mm: canvas.polarity === "dark" ? 1.6 : 1.5,
        min_negative_gap_mm: 1.0,
        quoted_strings: winning.concept.quoted_strings,
        pdp_copy: {
          title,
          slug,
          gmcTitle: `${title} — Comfort Colors 1717 6.1 oz Garment-Dyed US Cotton`,
          primaryCollectionSlug: "bookish-shirts",
          collectionSlugs: ["bookish-shirts", "hobbies"],
          subThemeSlug: null,
          designFormat: winning.concept.design_format,
          artStyle,
          moods: ["cozy-wholesome"],
          blankFit: blank.blank_fit_default,
          modelNote: 'Model is 5\'9" wearing size L (Relaxed Unisex)',
          designConceptHeading: winning.concept.working_title,
          designConceptBody: `Rooted in lived ${winning.niche} rituals rather than outsider clichés, this original studio composition pairs ${winning.concept.five_word_summary.toLowerCase()} with clean negative-space craft.`,
          lookAndFeelHeading: "Matte Water-Based Ink on 6.1 oz Garment-Dyed Cotton",
          lookAndFeelBody: `Printed to order in the US on Comfort Colors 1717 (${blank.fabric_spec}), the pigment-dyed ${canvas.blank_colorway.replace(/-/g, " ")} knit arrives softly broken-in with a structured ribbed collar and breathable matte water-based DTG ink.`,
          whoItsForHeading: "Made for Everyday Rituals",
          whoItsForBody: `Designed for ${winning.concept.buyer_persona} — ideal for ${winning.concept.wearing_context}. Pre-shrunk relaxed unisex fit runs true to size; size up one for a roomier drape.`,
          motifs: ["field-notes", "archival-craft", slugify(winning.niche)],
          suggested_new_taxonomy:
            winning.output_lane === "urban_streetwear"
              ? {
                  artStyle: "urban-streetwear-editorial",
                  moods: ["editorial-rebellion"],
                  collectionSlug: null,
                }
              : { artStyle: null, moods: [], collectionSlug: null },
        },
      },
      image_prompt: prompt,
    };

    const check = validateSurfaceFirewall(mock, winning, inkDict, ipBlocklist);
    if (!check.valid) {
      throw new Error(
        `Dry-run Stage 4 firewall validation failed:\n- ${check.errors.join("\n- ")}`
      );
    }

    return writeValidatedJson(outPath, SurfaceSchema, mock);
  }

  const playbook = readPlaybook("stage4_surface.md");
  const { textModel } = getStudioModelConfig();

  const buildPrompt = (retryErrors?: string[]) =>
    [
      "Winning Concept JSON:",
      JSON.stringify(winning, null, 2),
      "",
      "Canvas Spec JSON:",
      JSON.stringify(canvas, null, 2),
      "",
      "Ink Physics Dictionary JSON:",
      JSON.stringify(inkDict, null, 2),
      "",
      "Blank Spec Summary:",
      JSON.stringify(
        {
          blank_id: blank.blank_id,
          fabric_spec: blank.fabric_spec,
          silhouette: blank.silhouette,
          blank_fit_default: blank.blank_fit_default,
          print_method: blank.print_method,
          care_instructions: blank.care_instructions,
        },
        null,
        2
      ),
      retryErrors && retryErrors.length > 0
        ? `\nPREVIOUS ATTEMPT FAILED DETERMINISTIC VALIDATION. FIX ALL ERRORS BELOW:\n- ${retryErrors.join("\n- ")}`
        : "",
      "\nReturn strictly valid JSON matching SurfaceSchema.",
    ].join("\n");

  let surface = await callStructuredJson({
    model: textModel,
    systemInstruction: playbook,
    userPrompt: buildPrompt(),
    schema: SurfaceSchema,
  });

  let validation = validateSurfaceFirewall(
    surface,
    winning,
    inkDict,
    ipBlocklist
  );
  if (!validation.valid) {
    // One deterministic self-correction retry
    surface = await callStructuredJson({
      model: textModel,
      systemInstruction: playbook,
      userPrompt: buildPrompt(validation.errors),
      schema: SurfaceSchema,
    });
    validation = validateSurfaceFirewall(
      surface,
      winning,
      inkDict,
      ipBlocklist
    );
    if (!validation.valid) {
      throw new Error(
        `Stage 4 DTG Firewall rejected output after retry:\n- ${validation.errors.join("\n- ")}`
      );
    }
  }

  return writeValidatedJson(outPath, SurfaceSchema, surface);
}
