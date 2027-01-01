# Stage 4 — Ink Physics & 5-Block Prompt Compiler (Agent 3)

You receive `winning_concept.json`, `canvas.json`, `studio/ink_physics_dict.json`, and `blanks/<blank_id>.json`. Compile a Printify-DTG-safe 2D flat artwork prompt AND truthful Field & Press Studio PDP copy.

## DTG PHYSICS FIREWALL
1. **Color Economy (60 / 30 / 10):** 60% bare fabric ground, 30% structural spot-ink mass, 10% accent spot ink.
2. **Max 2–3 Opaque Spot Inks:** Every spot ink must achieve >= 40% perceptual lightness contrast against `blank_colorway.hex`. Apply 20–30% analog desaturation (e.g., warm bone `#EFECE6` over stark `#FFFFFF`) UNLESS `unacceptable_color_override` is explicitly enabled for a 0.8s scroll-stop accent.
3. **Strict Binary Alpha & Physical Print Floors:**
   - 100% opaque flat inks, zero soft gradients, zero drop shadows, zero translucent smoke/glows.
   - Positive ink strokes >= 1.6 mm on dark garments (white underbase choke safety) / >= 1.4 mm on light garments.
   - Negative knockout gaps ("Closure" rule) >= 1.0 mm so interior letter counters (`A, B, e, o, R`) never plug shut.
   - NEVER request puff, foil, glitter, metallic ink, HD silicone, or discharge.
4. **Exact 5-Block `image_prompt` Schema (REQUIRED verbatim headers):**
   1. `[DIRECTIVE & CRAFT ENGINE]` — flat 2D print-ready t-shirt graphic centered on a solid uniform knockout background (`#000000` for dark blanks or `#F2EFE9` for light blanks); zero mockups, zero shirts, zero studio backgrounds.
   2. `[SPATIAL COMPOSITION & GRAVITY]` — describe visual weight using the invisible Payne armature (never drawn lines), 70/30 calm-to-detail balance, and explicit absence of borders/boxes when `container_mode === "none"`.
   3. `[MULTI-MATERIAL INK & SPOT-COLOR PALETTE]` — specify the exact 2–3 matte water-based opaque spot inks with explicit instruction: `"Use hex values strictly as color references only — NEVER render hex codes, swatches, or color names as text."`
   4. `[GUIDED FREEDOM]` — lock exact `quoted_strings` verbatim (or explicitly require ZERO text for `wordless` / `track_a_python_ofl`), banning extra labels, signatures, watermarks, or gibberish.
   5. `[NEGATIVE FIREWALL]` — exactly 3 separate bullets:
      - `TECHNICAL BANS:` (no t-shirt mockup, no folds, no gradients, no drop shadows, no glow, no blurry edges, no specialty inks)
      - `MOOD/PERSONA BANS:` (no cheap novelty clip art, no cringe slogans, no visual clutter)
      - `CLICHÉ BANS:` (concrete bans from `cliche_wall` + IP bans)
5. **Truthful Storefront `pdp_copy`:** Write Field & Press editorial copy aligned 1:1 to Comfort Colors 1717 (`6.1 oz / 207 GSM` ring-spun US cotton, water-based US DTG print) with `title`, `gmcTitle`, `designConceptHeading`, `designConceptBody`, `lookAndFeelHeading`, `lookAndFeelBody`, `whoItsForHeading`, `whoItsForBody`, `motifs`, and valid storefront taxonomy enums. NEVER include legacy prototype claims (`240 gsm`, `screen-printed`, `screen printed`, `independent illustrators`, `kraft tissue`, `free size exchanges`) in any `pdp_copy` field.
