import fs from "node:fs";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { getStudioModelConfig } from "./env.js";

function toGeminiJsonSchema(schema: z.ZodType): Record<string, unknown> {
  const jsonSchema = z.toJSONSchema(schema) as Record<string, unknown>;
  // Strip top-level $schema meta key for broad Gemini structured-output compatibility
  const cleaned: Record<string, unknown> = { ...jsonSchema };
  delete cleaned.$schema;
  return cleaned;
}

function getClient(apiVersion?: "v1" | "v1beta", timeoutMs = 120_000): GoogleGenAI {
  const { apiKey } = getStudioModelConfig();
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is missing in repo root .env.local. Set GEMINI_API_KEY or pass --dry-run to test locally without API calls."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      ...(apiVersion ? { apiVersion } : {}),
      timeout: timeoutMs,
    },
  });
}

function parseJsonFromOutputText(rawText: string | null | undefined): unknown {
  if (!rawText) {
    throw new Error("Gemini Interaction returned empty output_text.");
  }
  const trimmed = rawText.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const candidate = fenced ? fenced[1] : trimmed;
  return JSON.parse(candidate);
}

/**
 * Stateless Structured JSON call strictly via Interactions API (`client.interactions.create`).
 * Zero tools attached (Grounding OFF), store: false.
 */
export async function callStructuredJson<T>(options: {
  model: string;
  systemInstruction: string;
  userPrompt: string;
  schema: z.ZodType<T>;
}): Promise<T> {
  const client = getClient("v1", 120_000);
  const interaction = await client.interactions.create({
    model: options.model,
    system_instruction: options.systemInstruction,
    input: options.userPrompt,
    store: false,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: toGeminiJsonSchema(options.schema),
    },
  });

  const parsed = parseJsonFromOutputText(interaction.output_text);
  return options.schema.parse(parsed);
}

/**
 * Stateless Multimodal Vision QA call strictly via Interactions API (`client.interactions.create`).
 */
export async function callVisionJson<T>(options: {
  model: string;
  systemInstruction: string;
  userPrompt: string;
  imagePaths: string[];
  schema: z.ZodType<T>;
}): Promise<T> {
  const client = getClient("v1", 120_000);

  const contentParts: Array<
    | { type: "image"; mime_type: string; data: string }
    | { type: "text"; text: string }
  > = options.imagePaths.map((imgPath) => {
    const ext = imgPath.toLowerCase().endsWith(".webp")
      ? "image/webp"
      : imgPath.toLowerCase().endsWith(".jpg") ||
        imgPath.toLowerCase().endsWith(".jpeg")
      ? "image/jpeg"
      : "image/png";
    const data = fs.readFileSync(imgPath).toString("base64");
    return {
      type: "image",
      mime_type: ext,
      data,
    };
  });

  contentParts.push({ type: "text", text: options.userPrompt });

  const interaction = await client.interactions.create({
    model: options.model,
    system_instruction: options.systemInstruction,
    input: contentParts,
    store: false,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: toGeminiJsonSchema(options.schema),
    },
  });

  const parsed = parseJsonFromOutputText(interaction.output_text);
  return options.schema.parse(parsed);
}

/**
 * Stateless Image Generation / Multi-Image Staging strictly via Interactions API
 * (`gemini-nano-banana-3`, v1beta, Grounding OFF, Image Search OFF, NEVER passes max_output_tokens).
 */
export async function generateImageInteraction(options: {
  model: string;
  prompt: string;
  aspectRatio: "1:1" | "3:4" | "4:5" | "9:16";
  referenceImages?: Array<{ path: string; mimeType?: string }>;
  imageSize?: "1K" | "2K" | "4K";
}): Promise<Buffer> {
  const client = getClient("v1beta", 300_000);

  const inputPayload =
    options.referenceImages && options.referenceImages.length > 0
      ? [
          ...options.referenceImages.map((ref) => ({
            type: "image" as const,
            mime_type: ref.mimeType ?? "image/png",
            data: fs.readFileSync(ref.path).toString("base64"),
          })),
          { type: "text" as const, text: options.prompt },
        ]
      : options.prompt;

  const interaction = await client.interactions.create({
    model: options.model,
    input: inputPayload,
    store: false,
    // ZERO tools => Grounding OFF, Image Search OFF
    // NEVER pass max_output_tokens to gemini-nano-banana-3
    generation_config: {
      thinking_level: "medium",
    },
    response_format: {
      type: "image",
      mime_type: "image/png",
      aspect_ratio: options.aspectRatio,
      image_size: options.imageSize ?? "2K",
    },
  });

  const b64 = interaction.output_image?.data;
  if (!b64) {
    throw new Error(
      `Gemini image model (${options.model}) did not return output_image.data.`
    );
  }
  return Buffer.from(b64, "base64");
}
