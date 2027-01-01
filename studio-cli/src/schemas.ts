import { z } from "zod";

// --- Shared Storefront-Aligned Enums (1:1 with src/lib/catalog-types.ts & src/db/schema.ts) ---

export const ShirtColorFamilySchema = z.enum([
  "washed-black",
  "warm-cream",
  "forest-green",
  "navy",
  "rust",
  "washed-charcoal",
  "faded-espresso",
]);
export type ShirtColorFamily = z.infer<typeof ShirtColorFamilySchema>;

export const DesignFormatSchema = z.enum([
  "graphic_only",
  "graphic_and_text",
  "text_only",
]);
export type DesignFormat = z.infer<typeof DesignFormatSchema>;

export const ArtStyleSchema = z.enum([
  "botanical-field-guide",
  "woodblock-engraving",
  "retro-70s-90s",
  "minimalist-line-art",
]);
export type ArtStyle = z.infer<typeof ArtStyleSchema>;

export const MoodSchema = z.enum([
  "cozy-wholesome",
  "dry-humor",
  "dark-folklore",
]);
export type Mood = z.infer<typeof MoodSchema>;

export const BlankFitSchema = z.enum(["boxy-heavyweight", "relaxed-unisex"]);
export type BlankFit = z.infer<typeof BlankFitSchema>;

export const SizeCodeSchema = z.enum(["S", "M", "L", "XL", "2XL"]);
export type SizeCode = z.infer<typeof SizeCodeSchema>;

export const OutputLaneSchema = z.enum([
  "quiet_craft",
  "unboxed_collision",
  "urban_streetwear",
  "minimalist_type",
]);
export type OutputLane = z.infer<typeof OutputLaneSchema>;

export const OperatingModeSchema = z.enum(["mode_1", "mode_2", "mode_3"]);
export type OperatingMode = z.infer<typeof OperatingModeSchema>;

export const ExcavationModeSchema = z.enum(["insider", "lens"]);
export type ExcavationMode = z.infer<typeof ExcavationModeSchema>;

export const PlacementSchema = z.enum(["front", "back"]);
export type Placement = z.infer<typeof PlacementSchema>;

export const AspectRatioSchema = z.enum(["1:1", "3:4", "4:5"]);
export type AspectRatio = z.infer<typeof AspectRatioSchema>;

export const PayneArmatureSchema = z.enum([
  "inverted_v_taper",
  "suspended_steelyard",
  "s_curve",
  "grouped_mass",
  "balance_scale",
  "bento_grid",
]);

export const TypographyTrackSchema = z.enum([
  "track_b_native",
  "track_a_python_ofl",
]);

export const BarthesRoleSchema = z.enum([
  "anchorage",
  "relay",
  "ironic_disjunction",
  "wordless",
]);

export const IdeationMechanicSchema = z.enum([
  "goldenberg_template",
  "conceptual_blending",
  "orthogonal_bouba_kiki",
  "craft_joy_axiom",
]);

export const MultiSubjectMandateSchema = z.enum([
  "single_subject",
  "conceptual_fusion",
  "heraldic_symmetry",
  "mccloud_masking",
  "deliberate_bento_grid",
  "front_back_split",
]);

// --- Blank Spec & Studio Seed Schemas ---

export const BlankColorwaySchema = z.object({
  id: ShirtColorFamilySchema,
  label: z.string(),
  sku_code: z.string(),
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  polarity: z.enum(["dark", "light"]),
  knockout_bg_hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  surface_notes: z.string(),
});

export const BlankSpecSchema = z.object({
  blank_id: z.string(),
  display_name: z.string(),
  printify_blueprint_id: z.number().int(),
  printify_provider_id: z.number().int(),
  printify_provider_name: z.string(),
  fabric_spec: z.string(),
  silhouette: z.string(),
  blank_fit_default: BlankFitSchema,
  print_method: z.string(),
  care_instructions: z.string(),
  default_price_cents: z.number().int(),
  sizes: z.array(SizeCodeSchema),
  supported_placements: z.array(PlacementSchema),
  placements: z.record(
    PlacementSchema,
    z.object({
      label: z.string(),
      master_width_px: z.number().int(),
      master_height_px: z.number().int(),
      dpi: z.number().int(),
      size_placeholders_px: z
        .record(
          SizeCodeSchema,
          z.object({
            width: z.number().int(),
            height: z.number().int(),
          })
        )
        .optional(),
      max_print_width_in: z.number(),
      max_print_height_in: z.number(),
      recommended_width_in: z.object({ min: z.number(), max: z.number() }),
      collar_drop_in: z.record(
        z.string(),
        z.object({ min: z.number(), max: z.number() })
      ),
      allowed_aspect_ratios: z.array(AspectRatioSchema),
    })
  ),
  colorways: z.array(BlankColorwaySchema).min(1),
});
export type BlankSpec = z.infer<typeof BlankSpecSchema>;

export const ModifierSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  cooldown_group: z.string(),
  conflicts_with: z.array(z.string()),
  allowed_lanes: z.array(OutputLaneSchema),
  sets_container_null: z.boolean().optional(),
  description: z.string(),
});
export type Modifier = z.infer<typeof ModifierSchema>;

export const ModifiersFileSchema = z.object({
  version: z.string(),
  description: z.string().optional(),
  modifiers: z.array(ModifierSchema).min(1),
});

export const LensesFileSchema = z.object({
  version: z.string(),
  description: z.string().optional(),
  lenses: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        prompt_angle: z.string(),
      })
    )
    .min(2),
});

export const InkPhysicsDictSchema = z.object({
  version: z.string(),
  engine: z.string(),
  rules: z.record(z.string(), z.unknown()),
  banned_specialty_inks: z.array(z.string()),
});
export type InkPhysicsDict = z.infer<typeof InkPhysicsDictSchema>;

export const IpBlocklistSchema = z.object({
  version: z.string(),
  policy: z.string(),
  banned_categories: z.array(z.string()),
  blocked_terms: z.array(z.string()),
});
export type IpBlocklist = z.infer<typeof IpBlocklistSchema>;

// --- Stage 0: Excavation ---

export const ExcavationSchema = z.object({
  niche: z.string(),
  mode: ExcavationModeSchema,
  blank_id: z.string(),
  ip_clearance_notes: z.string(),
  emotional_lanes: z.object({
    quiet_ritual_longevity: z.array(z.string()).min(2),
    everyday_friction_absurdity: z.array(z.string()).min(2),
    vulnerable_human_truth: z.array(z.string()).min(2),
    craft_joy_intellectual_artifact: z.array(z.string()).min(2),
  }),
  cliche_wall: z.array(z.string()).min(4),
  insider_data: z
    .object({
      physical_props: z.array(z.string()).length(5),
      micro_behaviors: z.array(z.string()).length(5),
      space_palette: z.array(z.string()).min(3),
    })
    .nullable(),
  lens_data: z
    .object({
      selected_lenses: z.array(z.string()).length(2),
      physical_observations: z.array(z.string()).length(5),
    })
    .nullable(),
});
export type Excavation = z.infer<typeof ExcavationSchema>;

// --- Stage 1: Deterministic Constraint Roll ---

export const ConstraintsSchema = z.object({
  run_id: z.string(),
  slot: z.string(),
  seed: z.number().int(),
  output_lane: OutputLaneSchema,
  operating_mode: OperatingModeSchema,
  operating_mode_label: z.string(),
  container: z.string().nullable(),
  unacceptable_color_override: z.boolean(),
  modifiers: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      category: z.string(),
      cooldown_group: z.string(),
      description: z.string(),
    })
  ),
  active_cooldown_groups_avoided: z.array(z.string()),
});
export type Constraints = z.infer<typeof ConstraintsSchema>;

// --- Stage 2: Ideation & Critic Culling ---

export const ConceptCandidateSchema = z.object({
  candidate_id: z.string(),
  working_title: z.string(),
  five_word_summary: z.string(),
  buyer_persona: z.string(),
  wearing_context: z.string(),
  emotional_lane_used: z.enum([
    "quiet_ritual_longevity",
    "everyday_friction_absurdity",
    "vulnerable_human_truth",
    "craft_joy_intellectual_artifact",
  ]),
  maya_anchor: z.string(),
  maya_novelty_levers: z.array(z.string()).min(1).max(2),
  ideation_mechanic: IdeationMechanicSchema,
  barthes_text_role: BarthesRoleSchema,
  quoted_strings: z.array(z.string()),
  subject_mandate: MultiSubjectMandateSchema,
  phillips_mcquarrie_fusion: z.string(),
  visual_description: z.string(),
  design_format: DesignFormatSchema,
});
export type ConceptCandidate = z.infer<typeof ConceptCandidateSchema>;

export const IdeationBatchSchema = z.object({
  candidates: z.array(ConceptCandidateSchema).length(6),
});
export type IdeationBatch = z.infer<typeof IdeationBatchSchema>;

export const CriticEvaluationSchema = z.object({
  candidate_id: z.string(),
  gate1_pride_and_blank_tee: z.number().min(1).max(10),
  gate2_five_word_clarity: z.number().min(1).max(10),
  gate3_maya_scroll_stop: z.number().min(1).max(10),
  gate4_subject_zero_cliche: z.number().min(1).max(10),
  gate5_ip_publicity_safe: z.boolean(),
  total_score: z.number(),
  verdict: z.enum(["winner", "runner_up", "killed"]),
  rationale: z.string(),
});

export const CriticOutputSchema = z.object({
  winner_id: z.string(),
  runner_up_id: z.string(),
  evaluations: z.array(CriticEvaluationSchema).length(6),
});
export type CriticOutput = z.infer<typeof CriticOutputSchema>;

export const WinningConceptSchema = z.object({
  run_id: z.string(),
  slot: z.string(),
  niche: z.string(),
  output_lane: OutputLaneSchema,
  operating_mode: OperatingModeSchema,
  container: z.string().nullable(),
  unacceptable_color_override: z.boolean(),
  cliche_wall: z.array(z.string()),
  concept: ConceptCandidateSchema,
  critic_score: z.number(),
  critic_rationale: z.string(),
  killed_summary: z.array(
    z.object({
      candidate_id: z.string(),
      working_title: z.string(),
      verdict: z.enum(["runner_up", "killed"]),
      rationale: z.string(),
    })
  ),
});
export type WinningConcept = z.infer<typeof WinningConceptSchema>;

// --- Stage 3: Spatial Architecture & Torso Ergonomics ---

export const CanvasSchema = z.object({
  blank_id: z.string(),
  blank_colorway: ShirtColorFamilySchema,
  blank_colorway_hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  polarity: z.enum(["dark", "light"]),
  knockout_bg_hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  placement: PlacementSchema,
  print_width_in: z.number().min(4).max(14),
  print_height_in: z.number().min(4).max(16),
  collar_drop_in: z.number().min(2).max(5.5),
  aspect_ratio: AspectRatioSchema,
  payne_armature: PayneArmatureSchema,
  payne_armature_notes: z.string(),
  poore_removal_test: z.object({
    elements_considered: z.array(z.string()),
    elements_cut: z.array(z.string()),
    justification: z.string(),
  }),
  calm_to_detail_ratio: z.string(),
  anti_design_guardrails_applied: z.array(z.string()),
  typography_track: TypographyTrackSchema,
  track_a_font_family: z.string().nullable(),
  layout_notes: z.string(),
});
export type CanvasSpec = z.infer<typeof CanvasSchema>;

// --- Stage 4: Ink Physics, 5-Block Prompt & PDP Copy ---

export const SpotInkSchema = z.object({
  name: z.string(),
  hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  role: z.enum(["structural_30", "accent_10", "secondary_detail"]),
  lightness_contrast_gap_pct: z.number(),
});

export const PdpCopySchema = z.object({
  title: z.string(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  gmcTitle: z.string(),
  primaryCollectionSlug: z.string(),
  collectionSlugs: z.array(z.string()).min(1),
  subThemeSlug: z.string().nullable(),
  designFormat: DesignFormatSchema,
  artStyle: ArtStyleSchema,
  moods: z.array(MoodSchema).min(1),
  blankFit: BlankFitSchema,
  modelNote: z.string(),
  designConceptHeading: z.string(),
  designConceptBody: z.string(),
  lookAndFeelHeading: z.string(),
  lookAndFeelBody: z.string(),
  whoItsForHeading: z.string(),
  whoItsForBody: z.string(),
  motifs: z.array(z.string()).min(1),
  suggested_new_taxonomy: z
    .object({
      artStyle: z.string().nullable(),
      moods: z.array(z.string()),
      collectionSlug: z.string().nullable(),
    })
    .optional(),
});

export const SurfaceSchema = z.object({
  metadata: z.object({
    aspect_ratio: AspectRatioSchema,
    knockout_bg_hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    blank_colorway: ShirtColorFamilySchema,
    blank_colorway_hex: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
    unacceptable_color_override: z.boolean(),
    spot_inks: z.array(SpotInkSchema).min(1).max(3),
    min_positive_stroke_mm: z.number().min(1.4),
    min_negative_gap_mm: z.number().min(1.0),
    quoted_strings: z.array(z.string()),
    pdp_copy: PdpCopySchema,
  }),
  image_prompt: z.string().min(100),
});
export type SurfaceSpec = z.infer<typeof SurfaceSchema>;

// --- Stage 5: Vision QA & Triage ---

export const VisionQaGateSchema = z.object({
  passed: z.boolean(),
  notes: z.string(),
});

export const VisionQaSchema = z.object({
  passed: z.boolean(),
  overall_score: z.number().min(1).max(10),
  gates: z.object({
    exact_spelling_zero_gibberish: VisionQaGateSchema,
    object_geometry_physical_causality: VisionQaGateSchema,
    open_letter_counters_overlap: VisionQaGateSchema,
    scroll_stop_150px_and_silhouette: VisionQaGateSchema,
    balance_70_30_and_zero_accidental_borders: VisionQaGateSchema,
  }),
  surgical_fix_instruction: z.string().nullable(),
});
export type VisionQaResult = z.infer<typeof VisionQaSchema>;

export const RenderQaReportSchema = z.object({
  run_id: z.string(),
  slot: z.string(),
  status: z.enum(["ready_for_triage", "auto_rejected"]),
  attempts: z.number().int().min(1).max(2),
  active_raw_image: z.string(),
  preview_150px: z.string(),
  preview_silhouette: z.string(),
  qa_v1: VisionQaSchema,
  qa_v2: VisionQaSchema.nullable(),
  final_score: z.number(),
});
export type RenderQaReport = z.infer<typeof RenderQaReportSchema>;

export const TriageDecisionSchema = z.object({
  run_id: z.string(),
  slot: z.string(),
  decision: z.enum(["approve", "manual_fix", "kill"]),
  notes: z.string(),
  decided_at: z.string(),
});
export type TriageDecision = z.infer<typeof TriageDecisionSchema>;

// --- Stage 6A: Preflight ---

export const PreflightReportSchema = z.object({
  passed: z.boolean(),
  input_image: z.string(),
  output_image: z.string(),
  knockout_bg_hex: z.string(),
  target_dimensions_px: z.object({ width: z.number().int(), height: z.number().int() }),
  dpi: z.number().int(),
  partial_alpha_pixels_dithered: z.number().int(),
  strict_binary_alpha_verified: z.boolean(),
  islands_pruned_count: z.number().int(),
  halo_check: z.object({
    passed: z.boolean(),
    black_stack_fringe_pct: z.number(),
    neon_red_stack_fringe_pct: z.number(),
    diagnostic_black_path: z.string(),
    diagnostic_red_path: z.string(),
  }),
  track_a_text_applied: z.boolean(),
  warnings: z.array(z.string()),
});
export type PreflightReport = z.infer<typeof PreflightReportSchema>;

// --- Stage 6B: Staging ---

export const StagingAuditSchema = z.object({
  passed: z.boolean(),
  spelling_intact: z.boolean(),
  collar_drop_accurate: z.boolean(),
  colorway_and_finish_accurate: z.boolean(),
  notes: z.string(),
});
export type StagingAudit = z.infer<typeof StagingAuditSchema>;

export const StagingReportSchema = z.object({
  run_id: z.string(),
  slot: z.string(),
  hero_4x5_webp: z.string(),
  hero_9x16_webp: z.string(),
  flatlay_4x5_webp: z.string(),
  macro_4x5_webp: z.string(),
  vision_audit: StagingAuditSchema,
});
export type StagingReport = z.infer<typeof StagingReportSchema>;

// --- Stage 6C: Reel Plan ---

export const ReelPlanSchema = z.object({
  run_id: z.string(),
  slot: z.string(),
  video_model: z.string(),
  source_still_9x16: z.string(),
  source_still_4x5: z.string(),
  status: z.enum(["planned_stub", "rendered"]),
  target_duration_sec: z.number(),
  clips: z.array(
    z.object({
      clip_index: z.number().int(),
      start_sec: z.number(),
      end_sec: z.number(),
      camera_direction: z.string(),
      prompt: z.string(),
      torso_safe_guard: z.string(),
    })
  ),
  ffmpeg_stitch_command: z.string(),
  vision_frame_integrity_timestamps_sec: z.array(z.number()),
  planned_video_output: z.string(),
});
export type ReelPlan = z.infer<typeof ReelPlanSchema>;

// --- Final Storefront-Ready Product Manifest (1:1 Neon products + product_variants) ---

export const ProductManifestSchema = z.object({
  schema_version: z.literal("1.0"),
  generated_at: z.string(),
  run_id: z.string(),
  slot: z.string(),
  printify: z.object({
    blueprint_id: z.number().int(),
    provider_id: z.number().int(),
    placement: PlacementSchema,
    print_ready_300dpi: z.string(),
  }),
  product: z.object({
    id: z.string(),
    slug: z.string(),
    title: z.string(),
    gmcTitle: z.string(),
    priceCents: z.number().int(),
    primaryCollectionSlug: z.string(),
    collectionSlugs: z.array(z.string()),
    subThemeSlug: z.string().nullable(),
    designFormat: DesignFormatSchema,
    artStyle: ArtStyleSchema,
    moods: z.array(MoodSchema),
    blankFit: BlankFitSchema,
    defaultColor: ShirtColorFamilySchema,
    colors: z.array(ShirtColorFamilySchema),
    sizes: z.array(SizeCodeSchema),
    primaryImage: z.string(),
    primaryImageAlt: z.string(),
    hoverImage: z.string(),
    hoverImageAlt: z.string(),
    galleryJson: z.array(
      z.object({
        src: z.string(),
        alt: z.string(),
        kind: z.enum(["on-model", "fit-loop", "macro", "detail"]),
        caption: z.string().optional(),
      })
    ),
    videoLoopUrl: z.string().nullable(),
    modelNote: z.string(),
    designConceptHeading: z.string(),
    designConceptBody: z.string(),
    lookAndFeelHeading: z.string(),
    lookAndFeelBody: z.string(),
    whoItsForHeading: z.string(),
    whoItsForBody: z.string(),
    specsJson: z.object({
      fabricWeight: z.string(),
      silhouette: z.string(),
      printMethod: z.string(),
      care: z.string(),
    }),
    status: z.enum(["draft", "active"]),
  }),
  variants: z.array(
    z.object({
      id: z.string(),
      productId: z.string(),
      shirtColorName: z.string(),
      shirtColorFamily: ShirtColorFamilySchema,
      shirtColorHex: z.string(),
      size: SizeCodeSchema,
      sku: z.string(),
      inStock: z.boolean(),
    })
  ),
  storefront_compat: z.object({
    artStyle: ArtStyleSchema,
    moods: z.array(MoodSchema),
    designFormat: DesignFormatSchema,
    blankFit: BlankFitSchema,
  }),
  suggested_new_taxonomy: z.object({
    artStyle: z.string().nullable(),
    moods: z.array(z.string()),
    collectionSlug: z.string().nullable(),
  }),
});
export type ProductManifest = z.infer<typeof ProductManifestSchema>;
