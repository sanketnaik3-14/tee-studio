import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { buildVariantSku, makeSkuPrefix } from "./commands/prep.js";
import {
  readValidatedJson,
  runPythonScript,
  writeDryRunArtworkPng,
} from "./lib/io.js";
import {
  getBlankPath,
  getPythonScriptPath,
  getStudioFilePath,
} from "./lib/paths.js";
import {
  BANNED_LEGACY_COPY_PHRASES,
  checkIpBlocklist,
  checkStorefrontCopyCompliance,
  validateSurfaceFirewall,
} from "./lib/validators.js";
import {
  BlankSpecSchema,
  InkPhysicsDictSchema,
  IpBlocklistSchema,
  ModifiersFileSchema,
  PreflightReportSchema,
  type SurfaceSpec,
  type WinningConcept,
} from "./schemas.js";
import { runStage0Excavate } from "./stages/stage0_excavate.js";
import { runStage1Roll } from "./stages/stage1_roll.js";

const inkDict = readValidatedJson(
  getStudioFilePath("ink_physics_dict.json"),
  InkPhysicsDictSchema
);
const ipBlocklist = readValidatedJson(
  getStudioFilePath("ip_blocklist.json"),
  IpBlocklistSchema
);
const modifiersFile = readValidatedJson(
  getStudioFilePath("modifiers_v1.json"),
  ModifiersFileSchema
);
const blank = readValidatedJson(
  getBlankPath("comfort_colors_1717"),
  BlankSpecSchema
);

function makeTmpDir(): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), "tee-studio-test-"));
}

function makeBaseWinning(): WinningConcept {
  return {
    run_id: "unit-test",
    slot: "slot_01",
    niche: "indie bookshop regulars",
    output_lane: "quiet_craft",
    operating_mode: "mode_2",
    container: null,
    unacceptable_color_override: false,
    cliche_wall: ["cheap clip art"],
    concept: {
      candidate_id: "cand_1",
      working_title: "Quiet Ledger Emblem",
      five_word_summary: "Open ledger fused with fern",
      buyer_persona: "Bookshop regular",
      wearing_context: "weekend bookstore",
      emotional_lane_used: "craft_joy_intellectual_artifact",
      maya_anchor: "Archival specimen emblem",
      maya_novelty_levers: ["Single fused ledger spine"],
      ideation_mechanic: "craft_joy_axiom",
      barthes_text_role: "anchorage",
      quoted_strings: ["QUIET FIELD NOTES"],
      subject_mandate: "single_subject",
      phillips_mcquarrie_fusion: "Ledger fused with botanical stem",
      visual_description: "Centered unboxed ledger emblem",
      design_format: "graphic_and_text",
    },
    critic_score: 9.2,
    critic_rationale: "Passes Pride & Blank Tee test.",
    killed_summary: [],
  };
}

function makeValidSurface(): SurfaceSpec {
  return {
    metadata: {
      aspect_ratio: "4:5",
      knockout_bg_hex: "#000000",
      blank_colorway: "washed-black",
      blank_colorway_hex: "#18181B",
      unacceptable_color_override: false,
      spot_inks: [
        {
          name: "Warm Bone",
          hex: "#EFECE6",
          role: "structural_30",
          lightness_contrast_gap_pct: 84,
        },
        {
          name: "Kiln Ochre",
          hex: "#C88A55",
          role: "accent_10",
          lightness_contrast_gap_pct: 52,
        },
      ],
      min_positive_stroke_mm: 1.6,
      min_negative_gap_mm: 1.0,
      quoted_strings: ["QUIET FIELD NOTES"],
      pdp_copy: {
        title: "Quiet Ledger Emblem Tee",
        slug: "quiet-ledger-emblem-tee",
        gmcTitle: "Quiet Ledger Emblem Tee — Comfort Colors 1717",
        primaryCollectionSlug: "bookish-shirts",
        collectionSlugs: ["bookish-shirts", "hobbies"],
        subThemeSlug: null,
        designFormat: "graphic_and_text",
        artStyle: "woodblock-engraving",
        moods: ["cozy-wholesome"],
        blankFit: "relaxed-unisex",
        modelNote: 'Model is 5\'9" wearing size L',
        designConceptHeading: "Quiet Ledger",
        designConceptBody: "Original botanical ledger study.",
        lookAndFeelHeading: "Matte Ink on 6.1 oz Cotton",
        lookAndFeelBody:
          "Printed to order in the US on 6.1 oz (207 GSM) Comfort Colors 1717 garment-dyed cotton with water-based DTG ink.",
        whoItsForHeading: "For Readers",
        whoItsForBody: "For quiet weekend bookstore regulars.",
        motifs: ["field-notes"],
      },
    },
    image_prompt: [
      "[DIRECTIVE & CRAFT ENGINE]",
      "Flat 2D print-ready t-shirt graphic on solid #000000 knockout background.",
      "[SPATIAL COMPOSITION & GRAVITY]",
      "Unboxed floating mass using invisible inverted_v_taper gravity.",
      "[MULTI-MATERIAL INK & SPOT-COLOR PALETTE]",
      "2 opaque matte water-based spot inks (#EFECE6 and #C88A55). Color values only — never render hex codes as text.",
      "[GUIDED FREEDOM]",
      'Render ONLY exact verbatim text "QUIET FIELD NOTES".',
      "[NEGATIVE FIREWALL]",
      "- TECHNICAL BANS: No mockup, no gradients, no drop shadows, no specialty inks.",
      "- MOOD/PERSONA BANS: No cheap clip art.",
      "- CLICHÉ BANS: No outsider stereotypes.",
    ].join("\n"),
  };
}

test("Stage 0 IP Firewall blocks copyrighted/brand niches immediately", async () => {
  const tmp = makeTmpDir();
  try {
    await assert.rejects(
      () =>
        runStage0Excavate({
          slotDir: tmp,
          niche: "Star Wars coffee lovers",
          mode: "insider",
          blankId: "comfort_colors_1717",
          slotIndex: 0,
          dryRun: true,
        }),
      /IP Firewall blocked/i
    );
    assert.deepEqual(checkIpBlocklist("Inspired by Banksy", ipBlocklist), [
      "banksy",
    ]);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("Stage 1 enforces 4-lane cycling, >=50% container=null quota, cooldown avoidance, and conflicts_with rules", () => {
  const tmp = makeTmpDir();
  try {
    const modById = new Map(modifiersFile.modifiers.map((m) => [m.id, m]));

    // Seed explicit cooldown groups to verify Stage 1 actively avoids them
    const cooledGroups = new Set<string>(["frame_arch", "wavy_line"]);
    const results = [0, 1, 2, 3].map((idx) => {
      const slotDir = path.join(tmp, `slot_0${idx + 1}`);
      return runStage1Roll({
        runId: "determinism-check",
        slot: `slot_0${idx + 1}`,
        slotDir,
        slotIndex: idx,
        totalSlots: 4,
        lane: "auto",
        batchCooldownGroups: cooledGroups,
      });
    });

    assert.deepEqual(
      results.map((r) => r.output_lane),
      ["quiet_craft", "unboxed_collision", "urban_streetwear", "minimalist_type"]
    );
    const nullCount = results.filter((r) => r.container === null).length;
    assert.ok(
      nullCount >= 2,
      `Expected >= 50% container=null across 4 slots, got ${nullCount}/4`
    );

    // Slot 1 must record and avoid seeded cooldown groups
    assert.ok(results[0].active_cooldown_groups_avoided.includes("frame_arch"));
    assert.ok(results[0].active_cooldown_groups_avoided.includes("wavy_line"));

    for (const r of results) {
      assert.ok(r.modifiers.length >= 2 && r.modifiers.length <= 3);

      // Verify zero conflicts_with violations and zero duplicate non-null cooldown groups inside each slot
      const seenGroups = new Set<string>();
      for (let i = 0; i < r.modifiers.length; i += 1) {
        const mA = modById.get(r.modifiers[i].id);
        assert.ok(mA, `Unknown modifier ${r.modifiers[i].id}`);
        if (mA.cooldown_group !== "container_none") {
          assert.equal(
            seenGroups.has(mA.cooldown_group),
            false,
            `Duplicate cooldown_group ${mA.cooldown_group} in ${r.slot}`
          );
          seenGroups.add(mA.cooldown_group);
        }
        for (let j = i + 1; j < r.modifiers.length; j += 1) {
          const mB = modById.get(r.modifiers[j].id);
          assert.ok(mB);
          assert.equal(
            mA.conflicts_with.includes(mB.id) ||
              mB.conflicts_with.includes(mA.id),
            false,
            `Conflicting modifiers picked together: ${mA.id} & ${mB.id}`
          );
        }
      }
    }

    // Verify slot 0 didn't pick frame_arch or wavy_line
    for (const m of results[0].modifiers) {
      assert.notEqual(m.cooldown_group, "frame_arch");
      assert.notEqual(m.cooldown_group, "wavy_line");
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("Stage 4 DTG + Copy Compliance Firewall rejects banned inks, leaks, low contrast, quote mismatch, and legacy copy claims", () => {
  const winning = makeBaseWinning();

  // Valid baseline passes
  const baseline = validateSurfaceFirewall(
    makeValidSurface(),
    winning,
    inkDict,
    ipBlocklist
  );
  assert.equal(baseline.valid, true, baseline.errors.join("; "));

  // 1. Banned specialty ink ("puff ink" & "gold foil") in positive section
  const badInk = makeValidSurface();
  badInk.image_prompt = badInk.image_prompt.replace(
    "2 opaque matte water-based spot inks",
    "2 opaque gold foil and puff ink spot colors"
  );
  const resInk = validateSurfaceFirewall(badInk, winning, inkDict, ipBlocklist);
  assert.equal(resInk.valid, false);
  assert.ok(resInk.errors.some((e) => /banned DTG specialty/i.test(e)));

  // 2. Metadata key leak into image_prompt
  const leak = makeValidSurface();
  leak.image_prompt = `${leak.image_prompt}\nknockout_bg_hex: #000000`;
  const resLeak = validateSurfaceFirewall(leak, winning, inkDict, ipBlocklist);
  assert.equal(resLeak.valid, false);
  assert.ok(resLeak.errors.some((e) => /leaked into image_prompt/i.test(e)));

  // 3. Mismatched quoted_strings
  const badQuote = makeValidSurface();
  badQuote.metadata.quoted_strings = ["WRONG TEXT"];
  const resQuote = validateSurfaceFirewall(
    badQuote,
    winning,
    inkDict,
    ipBlocklist
  );
  assert.equal(resQuote.valid, false);
  assert.ok(resQuote.errors.some((e) => /quoted_strings/i.test(e)));

  // 4. Low contrast dark-on-dark ink without override
  const lowContrast = makeValidSurface();
  lowContrast.metadata.spot_inks[0].hex = "#202024";
  const resContrast = validateSurfaceFirewall(
    lowContrast,
    winning,
    inkDict,
    ipBlocklist
  );
  assert.equal(resContrast.valid, false);
  assert.ok(resContrast.errors.some((e) => /lightness contrast/i.test(e)));

  // 5. Missing 5-block header
  const missingBlock = makeValidSurface();
  missingBlock.image_prompt = missingBlock.image_prompt.replace(
    "[GUIDED FREEDOM]",
    ""
  );
  const resBlock = validateSurfaceFirewall(
    missingBlock,
    winning,
    inkDict,
    ipBlocklist
  );
  assert.equal(resBlock.valid, false);
  assert.ok(resBlock.errors.some((e) => /\[GUIDED FREEDOM\]/.test(e)));

  // 6. Legacy prototype copy compliance rejection (case-insensitive across all pdp_copy fields)
  const sampleCases: Array<{
    phrase: (typeof BANNED_LEGACY_COPY_PHRASES)[number];
    inject: (s: SurfaceSpec) => void;
  }> = [
    {
      phrase: "240 gsm",
      inject: (s) => {
        s.metadata.pdp_copy.lookAndFeelBody = "Heavyweight 240 GSM combed cotton.";
      },
    },
    {
      phrase: "screen-printed",
      inject: (s) => {
        s.metadata.pdp_copy.gmcTitle = "Quiet Ledger Screen-Printed Tee";
      },
    },
    {
      phrase: "screen printed",
      inject: (s) => {
        s.metadata.pdp_copy.lookAndFeelHeading = "Hand Screen Printed Finish";
      },
    },
    {
      phrase: "independent illustrators",
      inject: (s) => {
        s.metadata.pdp_copy.designConceptBody =
          "Created with Independent Illustrators in small batches.";
      },
    },
    {
      phrase: "kraft tissue",
      inject: (s) => {
        s.metadata.pdp_copy.whoItsForBody = "Arrives wrapped in archival Kraft Tissue.";
      },
    },
    {
      phrase: "free size exchanges",
      inject: (s) => {
        s.metadata.pdp_copy.modelNote = "Backed by Free Size Exchanges anytime.";
      },
    },
  ];

  for (const tc of sampleCases) {
    const candidate = makeValidSurface();
    tc.inject(candidate);
    const directHits = checkStorefrontCopyCompliance(candidate.metadata.pdp_copy);
    assert.ok(
      directHits.length > 0,
      `Expected checkStorefrontCopyCompliance to flag "${tc.phrase}"`
    );
    const firewallRes = validateSurfaceFirewall(
      candidate,
      winning,
      inkDict,
      ipBlocklist
    );
    assert.equal(
      firewallRes.valid,
      false,
      `Expected validateSurfaceFirewall to reject "${tc.phrase}"`
    );
  }
});

test("Blank spec locks verified Printify Blueprint 706 / Provider 99 dimensions & SKUs derive from full normalized slug", () => {
  assert.equal(blank.printify_blueprint_id, 706);
  assert.equal(blank.printify_provider_id, 99);
  assert.deepEqual(blank.supported_placements, ["front", "back"]);
  assert.deepEqual(blank.sizes, ["S", "M", "L", "XL", "2XL"]);
  assert.equal(blank.placements.front.master_width_px, 4494);
  assert.equal(blank.placements.front.master_height_px, 5097);
  assert.equal(blank.placements.back.master_width_px, 4494);
  assert.equal(blank.placements.back.master_height_px, 5097);
  assert.equal(blank.placements.front.size_placeholders_px?.S.width, 3703);
  assert.equal(blank.placements.front.size_placeholders_px?.S.height, 4200);
  assert.deepEqual(
    blank.colorways.map((c) => c.id),
    [
      "washed-black",
      "washed-charcoal",
      "warm-cream",
      "forest-green",
      "navy",
      "rust",
      "faded-espresso",
    ]
  );

  // Full-slug SKU derivation prevents collisions for long slugs sharing identical prefixes
  const slugA = "pacific-northwest-botanical-field-guide-edition-alpha-tee";
  const slugB = "pacific-northwest-botanical-field-guide-edition-beta-tee";
  const skuA = buildVariantSku(slugA, "BLK", "L");
  const skuB = buildVariantSku(slugB, "BLK", "L");
  assert.notEqual(skuA, skuB);
  assert.equal(
    skuA,
    `FP-${makeSkuPrefix(slugA)}-BLK-L`
  );
  assert.ok(skuA.includes("EDITION-ALPHA-TEE"));
  assert.ok(skuB.includes("EDITION-BETA-TEE"));
});

test("Stage 6A preflight_7gate.py reads blank JSON dimensions, dithers partial alpha to strict binary, and catches halos", () => {
  const tmp = makeTmpDir();
  try {
    // Create a compact test blank JSON to verify --blank-json + --placement drives exact output dimensions
    const testBlankPath = path.join(tmp, "test_blank.json");
    fs.writeFileSync(
      testBlankPath,
      JSON.stringify({
        blank_id: "test_blank",
        placements: {
          front: {
            master_width_px: 880,
            master_height_px: 998,
            dpi: 300,
          },
        },
      }),
      "utf-8"
    );

    // 1. Clean artwork WITH deliberate anti-aliased partial-alpha ring -> must dither to strict {0,255} & pass halo check
    const partialPng = path.join(tmp, "partial_alpha_raw.png");
    const cleanOutPng = path.join(tmp, "print_ready_clean.png");
    const cleanReportPath = path.join(tmp, "preflight_clean.json");
    runPythonScript("-c", [
      [
        "import sys; import numpy as np; from PIL import Image",
        "h, w = 400, 360",
        "arr = np.zeros((h, w, 4), dtype=np.uint8)",
        "arr[:, :, :3] = (0, 0, 0); arr[:, :, 3] = 255",
        "yy, xx = np.ogrid[:h, :w]; d = np.sqrt((xx - w/2)**2 + (yy - h/2)**2)",
        "solid = d <= 105",
        "feather = (d > 105) & (d <= 125)",
        "arr[solid] = (239, 236, 230, 255)",
        "arr[feather, :3] = (239, 236, 230)",
        "arr[feather, 3] = np.clip((125 - d[feather]) / 20.0 * 255, 1, 254).astype(np.uint8)",
        "Image.fromarray(arr, 'RGBA').save(sys.argv[1])",
      ].join("\n"),
      partialPng,
    ]);

    runPythonScript(getPythonScriptPath("preflight_7gate.py"), [
      "--input",
      partialPng,
      "--output",
      cleanOutPng,
      "--report",
      cleanReportPath,
      "--bg-hex",
      "#000000",
      "--blank-json",
      testBlankPath,
      "--placement",
      "front",
    ]);

    const cleanReport = readValidatedJson(cleanReportPath, PreflightReportSchema);
    assert.equal(cleanReport.passed, true);
    assert.equal(cleanReport.target_dimensions_px.width, 880);
    assert.equal(cleanReport.target_dimensions_px.height, 998);
    assert.equal(cleanReport.dpi, 300);
    assert.equal(cleanReport.strict_binary_alpha_verified, true);
    assert.ok(
      cleanReport.partial_alpha_pixels_dithered > 0,
      "Expected partial-alpha pixels to be detected and Floyd-Steinberg dithered"
    );
    assert.equal(cleanReport.halo_check.passed, true);

    // Inspect actual output PNG pixel alpha & DPI metadata directly
    const inspectOut = runPythonScript("-c", [
      [
        "import json, sys; import numpy as np; from PIL import Image",
        "im = Image.open(sys.argv[1])",
        "alphas = sorted(set(np.unique(np.array(im)[:, :, 3]).tolist()))",
        "dpi = im.info.get('dpi', (0, 0))",
        "print(json.dumps({'size': list(im.size), 'alphas': alphas, 'dpi': [round(dpi[0]), round(dpi[1])]}))",
      ].join("\n"),
      cleanOutPng,
    ]);
    const meta = JSON.parse(inspectOut.stdout) as {
      size: [number, number];
      alphas: number[];
      dpi: [number, number];
    };
    assert.deepEqual(meta.size, [880, 998]);
    assert.deepEqual(meta.alphas, [0, 255]);
    assert.deepEqual(meta.dpi, [300, 300]);

    // 2. Deliberate dark-fringe halo ring (#161616 around #EFECE6 on #000000) -> MUST fail halo_check
    const haloPng = path.join(tmp, "halo_raw.png");
    const haloOutPng = path.join(tmp, "print_ready_halo.png");
    const haloReportPath = path.join(tmp, "preflight_halo.json");
    runPythonScript("-c", [
      [
        "import sys; import numpy as np; from PIL import Image",
        "h, w = 400, 360",
        "arr = np.zeros((h, w, 4), dtype=np.uint8)",
        "arr[:, :, :3] = (0, 0, 0); arr[:, :, 3] = 255",
        "yy, xx = np.ogrid[:h, :w]; d = np.sqrt((xx - w/2)**2 + (yy - h/2)**2)",
        "arr[d <= 118] = (22, 22, 22, 255)",
        "arr[d <= 105] = (239, 236, 230, 255)",
        "Image.fromarray(arr, 'RGBA').save(sys.argv[1])",
      ].join("\n"),
      haloPng,
    ]);

    runPythonScript(getPythonScriptPath("preflight_7gate.py"), [
      "--input",
      haloPng,
      "--output",
      haloOutPng,
      "--report",
      haloReportPath,
      "--bg-hex",
      "#000000",
      "--blank-json",
      testBlankPath,
      "--placement",
      "front",
    ]);

    const haloReport = readValidatedJson(haloReportPath, PreflightReportSchema);
    assert.equal(haloReport.strict_binary_alpha_verified, true);
    assert.equal(
      haloReport.halo_check.passed,
      false,
      `Expected halo_check to fail on #161616 fringe, got fringe=${haloReport.halo_check.black_stack_fringe_pct}%`
    );
    assert.equal(haloReport.passed, false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test("Stage 6B mockup_compositor.py exports flatlay_studio.webp and macro_weave.webp at 896x1200 (<=130 KB)", () => {
  const tmp = makeTmpDir();
  try {
    const rawPng = path.join(tmp, "raw.png");
    const printPng = path.join(tmp, "print_ready.png");
    const reportPath = path.join(tmp, "preflight.json");
    const flatlayWebp = path.join(tmp, "flatlay_studio.webp");
    const macroWebp = path.join(tmp, "macro_weave.webp");

    writeDryRunArtworkPng(rawPng, 500, 625, "#000000", "#EFECE6", "#C88A55");
    runPythonScript(getPythonScriptPath("preflight_7gate.py"), [
      "--input",
      rawPng,
      "--output",
      printPng,
      "--report",
      reportPath,
      "--bg-hex",
      "#000000",
      "--target-width",
      "900",
      "--target-height",
      "1020",
      "--dpi",
      "300",
    ]);

    runPythonScript(getPythonScriptPath("mockup_compositor.py"), [
      "--print-png",
      printPng,
      "--out-flatlay",
      flatlayWebp,
      "--out-macro",
      macroWebp,
      "--blank-hex",
      "#18181B",
    ]);

    const dimsOut = runPythonScript("-c", [
      [
        "import json, sys; from pathlib import Path; from PIL import Image",
        "res = []",
        "for p in sys.argv[1:]:",
        "  im = Image.open(p)",
        "  res.append({'size': list(im.size), 'bytes': Path(p).stat().st_size, 'format': im.format})",
        "print(json.dumps(res))",
      ].join("\n"),
      flatlayWebp,
      macroWebp,
    ]);
    const assets = JSON.parse(dimsOut.stdout) as Array<{
      size: [number, number];
      bytes: number;
      format: string;
    }>;

    for (const asset of assets) {
      assert.equal(asset.format, "WEBP");
      assert.deepEqual(asset.size, [896, 1200]);
      assert.ok(
        asset.bytes <= 130 * 1024,
        `Expected WebP <= 130 KB, got ${(asset.bytes / 1024).toFixed(1)} KB`
      );
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
