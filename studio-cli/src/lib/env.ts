import fs from "node:fs";
import path from "node:path";
import { CLI_ROOT, REPO_ROOT } from "./paths.js";

function loadEnvFile(filePath: string): void {
  if (!fs.existsSync(filePath)) return;
  const raw = fs.readFileSync(filePath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

let envLoaded = false;

export function loadStudioEnv(): void {
  if (envLoaded) return;
  // Repo root .env.local takes priority per architecture rules, then studio-cli/.env fallback
  loadEnvFile(path.join(REPO_ROOT, ".env.local"));
  loadEnvFile(path.join(CLI_ROOT, ".env.local"));
  loadEnvFile(path.join(CLI_ROOT, ".env"));
  envLoaded = true;
}

export interface StudioModelConfig {
  textModel: string;
  reasoningModel: string;
  imageModel: string;
  videoModel: string;
  apiKey: string | undefined;
}

export function getStudioModelConfig(): StudioModelConfig {
  loadStudioEnv();
  return {
    textModel: process.env.STUDIO_TEXT_MODEL?.trim() || "gemini-helium",
    reasoningModel:
      process.env.STUDIO_REASONING_MODEL?.trim() || "gemini-4-neon",
    imageModel:
      process.env.STUDIO_IMAGE_MODEL?.trim() || "gemini-nano-banana-3",
    videoModel:
      process.env.STUDIO_VIDEO_MODEL?.trim() || "gemini-omni-1.2-flash",
    apiKey: process.env.GEMINI_API_KEY?.trim() || undefined,
  };
}
