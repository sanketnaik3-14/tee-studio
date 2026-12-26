# AGENTS.md — Graphic Tee Studio Storefront

## Visual & Design Governance
- Read `DESIGN.md` in the repository root before creating or modifying any UI component, layout, or CSS.
- Never hardcode raw hex colors or arbitrary spacing values in TSX files; reference semantic Tailwind tokens generated from `DESIGN.md`.
- After editing `DESIGN.md`, validate with `npx -p @google/design.md designmd lint DESIGN.md` and re-export Tailwind theme tokens if changed.
- Every UI change must pass `npx tsc --noEmit` and be visually verified on desktop (1440px) and mobile (390px) via the Chrome DevTools plugin before finishing.

## Tech Stack & Architecture
- **Framework:** Next.js (App Router, TypeScript strict mode, Tailwind CSS, `shadcn/ui` primitives, native `<dialog>` where appropriate).
- **Database:** PostgreSQL with `pgvector` (768-dim embeddings from `gemini-embedding-2` for semantic search and visually similar products).
- **Taxonomy (2-Tier Flat URLs):**
  - Parent Hubs (`parent_id IS NULL`) and Niche Collections (`parent_id IS NOT NULL`) live in one `collections` table and resolve at flat `/collections/[slug]` URLs.
  - Products resolve at flat `/products/[slug]` URLs and map to collections via the many-to-many `product_collections` join table.
  - Only collections with `status = 'live'` and `>= 6` active products may appear in navigation, hub tiles, or `app/sitemap.ts`.
- **Faceted Filtering & SEO:**
  - Controlled product enums: `design_format` (`graphic_only`, `graphic_and_text`, `text_only`), `shirt_color_family`, `aesthetics[]`, `moods[]`, `blank_fit`.
  - Multi-filter query strings (`?format=...&color=...&mood=...`) must output `<link rel="canonical" href="/collections/[slug]" />` and `<meta name="robots" content="noindex, follow" />` to prevent crawl-budget bloat.
  - Disable filter options whose live Postgres facet count is `0`.
- **Google Merchant Center Readiness:**
  - Generate `/api/feeds/google-shopping.xml` dynamically from PostgreSQL with `identifier_exists=no`, exact price/availability parity with product pages, and optional `[video_link]` for hero Omni loops.
  - Emit valid `Product` + `Offer` JSON-LD on every `/products/[slug]` page.

## Apparel Conversion & Trust Rules (Baymard Standards)
- **PDP Gallery:** Slot #1 = verified on-model fit photograph (priority LCP); Slot #2 = optional muted, lazy-loaded 5s Omni lifestyle video loop with play/pause control; Slot #3+ = close-up artwork detail and fabric texture.
- **Buy Box:** Visible clickable size buttons (`S`–`2XL`, no `<select>` dropdowns), `Size Guide` modal trigger right beside sizes (inches + cm + flat garment measurements + model height/size), upfront shipping cost + real estimated delivery date range, and express wallet buttons (Apple Pay / Google Pay / Link) with Guest Checkout default.
- **Product Copy Structure:** Always render structured sections for *The Design Concept*, *Who It's For & Fit*, and *Fabric & Care Specs*.

## Gemini API & Agent Conventions
- Before writing Gemini API code, consult the `geminiDocs` MCP server or `https://aistudio.google.com/llms.txt`.
- Always use the current Google GenAI SDK (`@google/genai` for TypeScript, `google-genai` for Python) and the **Interactions API** (`client.interactions.create`). Never use legacy `generateContent` or deprecated SDKs (`@google/generative-ai`, `google-generativeai`).
- **Models:**
  - Default text/JSON tagging & structured outputs: `gemini-helium` (with Zod/Pydantic JSON Schema) or `gemini-3.5-flash-lite` for high-volume extraction.
  - Complex coding/architecture: `gemini-4-neon` (escalate to `gemini-4-carbon` only for hard root-cause debugging).
  - Print artwork & transparent cutouts: `gemini-nano-banana-3` (never pass `max_output_tokens`).
  - Lifestyle video loops (5–6s): `gemini-omni-1.2-flash`.
  - Multimodal catalog search: `gemini-embedding-2` (`output_dimensionality=768`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
