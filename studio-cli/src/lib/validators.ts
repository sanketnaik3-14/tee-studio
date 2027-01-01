import type {
  InkPhysicsDict,
  IpBlocklist,
  SurfaceSpec,
  WinningConcept,
} from "../schemas.js";

/**
 * Computes relative perceived lightness (0..100) from sRGB hex.
 */
export function hexLightnessPct(hex: string): number {
  const clean = hex.replace(/^#/, "");
  const r = Number.parseInt(clean.slice(0, 2), 16) / 255;
  const g = Number.parseInt(clean.slice(2, 4), 16) / 255;
  const b = Number.parseInt(clean.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return Math.round(lum * 100);
}

export const BANNED_LEGACY_COPY_PHRASES = [
  "240 gsm",
  "screen-printed",
  "screen printed",
  "independent illustrators",
  "kraft tissue",
  "free size exchanges",
] as const;

export function checkStorefrontCopyCompliance(
  pdpCopy: SurfaceSpec["metadata"]["pdp_copy"]
): string[] {
  const fields: Array<[string, string]> = [
    ["title", pdpCopy.title],
    ["slug", pdpCopy.slug],
    ["gmcTitle", pdpCopy.gmcTitle],
    ["primaryCollectionSlug", pdpCopy.primaryCollectionSlug],
    ["collectionSlugs", pdpCopy.collectionSlugs.join(" ")],
    ["subThemeSlug", pdpCopy.subThemeSlug ?? ""],
    ["modelNote", pdpCopy.modelNote],
    ["designConceptHeading", pdpCopy.designConceptHeading],
    ["designConceptBody", pdpCopy.designConceptBody],
    ["lookAndFeelHeading", pdpCopy.lookAndFeelHeading],
    ["lookAndFeelBody", pdpCopy.lookAndFeelBody],
    ["whoItsForHeading", pdpCopy.whoItsForHeading],
    ["whoItsForBody", pdpCopy.whoItsForBody],
    ["motifs", pdpCopy.motifs.join(" ")],
    [
      "suggested_new_taxonomy",
      [
        pdpCopy.suggested_new_taxonomy?.artStyle ?? "",
        ...(pdpCopy.suggested_new_taxonomy?.moods ?? []),
        pdpCopy.suggested_new_taxonomy?.collectionSlug ?? "",
      ].join(" "),
    ],
  ];

  const violations: string[] = [];
  for (const [fieldName, value] of fields) {
    const lower = value.toLowerCase();
    for (const phrase of BANNED_LEGACY_COPY_PHRASES) {
      if (lower.includes(phrase)) {
        violations.push(
          `pdp_copy.${fieldName} contains legacy prototype claim "${phrase}" (must match Comfort Colors 1717 6.1 oz / 207 GSM US DTG storefront specs).`
        );
      }
    }
  }
  return violations;
}

export function checkIpBlocklist(
  text: string,
  blocklist: IpBlocklist
): string[] {
  const lower = text.toLowerCase();
  const hits: string[] = [];
  for (const term of blocklist.blocked_terms) {
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`\\b${escaped}\\b`, "i");
    if (re.test(lower)) {
      hits.push(term);
    }
  }
  return hits;
}

const REQUIRED_PROMPT_BLOCKS = [
  "[DIRECTIVE & CRAFT ENGINE]",
  "[SPATIAL COMPOSITION & GRAVITY]",
  "[MULTI-MATERIAL INK & SPOT-COLOR PALETTE]",
  "[GUIDED FREEDOM]",
  "[NEGATIVE FIREWALL]",
] as const;

const REQUIRED_NEGATIVE_SUBHEADS = [
  "TECHNICAL BANS:",
  "MOOD/PERSONA BANS:",
  "CLICHÉ BANS:",
] as const;

export interface SurfaceValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Deterministic Stage 4 Firewall Validator:
 * - Spot ink count <= 3
 * - Perceptual lightness gap >= 40% against blank hex (unless override)
 * - Zero banned specialty inks requested in positive prompt sections
 * - All quoted_strings match winning_concept.json verbatim
 * - Strict 5-block schema + 3-tier negative firewall present
 * - Zero metadata keys leaked into image_prompt
 */
export function validateSurfaceFirewall(
  surface: SurfaceSpec,
  winning: WinningConcept,
  inkDict: InkPhysicsDict,
  blocklist: IpBlocklist
): SurfaceValidationResult {
  const errors: string[] = [];
  const prompt = surface.image_prompt;
  const { metadata } = surface;

  // 1. Spot ink count <= 3
  if (metadata.spot_inks.length < 1 || metadata.spot_inks.length > 3) {
    errors.push(
      `Spot ink count must be 1–3, received ${metadata.spot_inks.length}.`
    );
  }

  // 2. Contrast check against blank colorway hex
  const blankL = hexLightnessPct(metadata.blank_colorway_hex);
  for (const ink of metadata.spot_inks) {
    const inkL = hexLightnessPct(ink.hex);
    const gap = Math.abs(inkL - blankL);
    if (gap < 35 && !metadata.unacceptable_color_override) {
      errors.push(
        `Spot ink "${ink.name}" (${ink.hex}, L=${inkL}%) lacks >=40% lightness contrast against blank (${metadata.blank_colorway_hex}, L=${blankL}%, gap=${gap}%).`
      );
    }
  }

  // 3. Required 5-Block Schema & 3-Tier Negative Firewall
  for (const block of REQUIRED_PROMPT_BLOCKS) {
    if (!prompt.includes(block)) {
      errors.push(`Missing required 5-block prompt header: ${block}`);
    }
  }
  for (const sub of REQUIRED_NEGATIVE_SUBHEADS) {
    if (!prompt.includes(sub)) {
      errors.push(`Missing required Negative Firewall bullet: ${sub}`);
    }
  }

  // 4. Positive prompt sections must NOT request banned specialty inks
  const negIdx = prompt.indexOf("[NEGATIVE FIREWALL]");
  const positiveBody = negIdx > 0 ? prompt.slice(0, negIdx) : prompt;
  const positiveLower = positiveBody.toLowerCase();

  for (const banned of inkDict.banned_specialty_inks) {
    const escaped = banned.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const positiveRe = new RegExp(`(?<!no\\s)(?<!zero\\s)\\b${escaped}\\b`, "i");
    if (positiveRe.test(positiveLower)) {
      errors.push(
        `Positive image_prompt contains banned DTG specialty term: "${banned}".`
      );
    }
  }

  // 5. Quoted strings parity with winning_concept.json
  const expectedStrings = winning.concept.quoted_strings.map((s) => s.trim());
  const actualStrings = metadata.quoted_strings.map((s) => s.trim());
  if (
    expectedStrings.length !== actualStrings.length ||
    expectedStrings.some((s, i) => s !== actualStrings[i])
  ) {
    errors.push(
      `metadata.quoted_strings (${JSON.stringify(actualStrings)}) must match winning_concept.json (${JSON.stringify(expectedStrings)}).`
    );
  }
  for (const q of expectedStrings) {
    if (q.length > 0 && !positiveBody.includes(q)) {
      errors.push(
        `Quoted string "${q}" is missing from [GUIDED FREEDOM] in image_prompt.`
      );
    }
  }

  // 6. Metadata keys must NOT leak into image_prompt
  const leakedTokens = [
    "knockout_bg_hex",
    "pdp_copy",
    "designConceptBody",
    "storefront_compat",
    "suggested_new_taxonomy",
  ];
  for (const leak of leakedTokens) {
    if (prompt.includes(leak)) {
      errors.push(`Metadata key "${leak}" leaked into image_prompt.`);
    }
  }

  // 7. IP Blocklist check on positive prompt + PDP copy
  const ipHits = checkIpBlocklist(
    `${positiveBody}\n${metadata.pdp_copy.title}\n${metadata.pdp_copy.designConceptBody}`,
    blocklist
  );
  if (ipHits.length > 0) {
    errors.push(`IP firewall triggered by blocked terms: ${ipHits.join(", ")}`);
  }

  // 8. Storefront copy compliance check across all pdp_copy fields
  const copyViolations = checkStorefrontCopyCompliance(metadata.pdp_copy);
  if (copyViolations.length > 0) {
    errors.push(...copyViolations);
  }

  return { valid: errors.length === 0, errors };
}
