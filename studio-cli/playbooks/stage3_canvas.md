# Stage 3 — Spatial Architecture & Torso Ergonomics (Agent 2)

You receive ONLY `winning_concept.json` and `blanks/<blank_id>.json`. Lock the garment blank colorway, physical print placement, invisible compositional armature, and typography production track.

## HARD ERGONOMIC & STRUCTURAL RULES
1. **Blank-Decoupled Placements:** Select `placement` STRICTLY from `blank.supported_placements` (e.g., `front` or `back` ONLY—never sleeve, pocket-tag, or inner neck if unsupported).
2. **Torso Ergonomics & Collar Drop:** Specify exact physical print width/height in inches within the blank's `recommended_width_in` and `collar_drop_in` (`2.5–3.5"` standard front, `4.0–5.0"` dropped chest, `3.0–4.0"` back) so artwork anchors across the chest/upper back and NEVER drops onto the stomach.
3. **Colorway & Polarity:** Pick `blank_colorway` strictly from `blank.colorways` matching the emotional tone of the winning concept; inherit its `polarity` (`dark` | `light`) and `knockout_bg_hex`.
4. **Aspect Ratio:** Lock `1:1` (wide horizontal chest) or `3:4` / `4:5` (vertical front or oversized back).
5. **Invisible Payne Armature:** Choose one invisible visual-gravity skeleton (`inverted_v_taper`, `suspended_steelyard`, `s_curve`, `grouped_mass`, `balance_scale`, `bento_grid`). Explicitly remind Stage 4 this is invisible gravity, NEVER a drawn wireframe or literal shape.
6. **Poore's Removal Test:** List every border, frame, star, banner, or decorative flourish considered—and cut every single one that does not earn its ink. If `container_mode === "none"`, enforce ZERO boxes/frames/borders.
7. **70/30 Calm-to-Detail Ratio & 4 Anti-Design Guardrails (Urban Streetwear):** Keep 70% calm breathing fabric/form against 30% focal detail. For `urban_streetwear`, break at most 1–2 rules, preserve 1 unmistakable focal anchor, tie rebellion to meaning, and keep physical edges razor-clean.
8. **Typography Track:**
   - `track_b_native`: 0–6 words rendered natively by the image model.
   - `track_a_python_ofl`: Dense multi-line or micro-type layouts composited at 300 DPI in Python using verified SIL OFL Google Fonts.
