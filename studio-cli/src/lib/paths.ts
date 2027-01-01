import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** Root of studio-cli/ */
export const CLI_ROOT = path.resolve(__dirname, "..", "..");

/** Repo root (c:\Users\...\tee-studio) */
export const REPO_ROOT = path.resolve(CLI_ROOT, "..");

export const BLANKS_DIR = path.join(CLI_ROOT, "blanks");
export const STUDIO_DIR = path.join(CLI_ROOT, "studio");
export const PLAYBOOKS_DIR = path.join(CLI_ROOT, "playbooks");
export const PY_SCRIPTS_DIR = path.join(CLI_ROOT, "scripts");
export const RUNS_DIR = path.join(CLI_ROOT, "runs");
export const ASSETS_TEMPLATES_DIR = path.join(CLI_ROOT, "assets", "templates");

export function getRunDir(runId: string): string {
  return path.join(RUNS_DIR, runId);
}

export function getSlotDir(runId: string, slot: string): string {
  return path.join(RUNS_DIR, runId, slot);
}

export function getBlankPath(blankId: string): string {
  const filename = blankId.endsWith(".json") ? blankId : `${blankId}.json`;
  return path.join(BLANKS_DIR, filename);
}

export function getStudioFilePath(filename: string): string {
  return path.join(STUDIO_DIR, filename);
}

export function getPlaybookPath(filename: string): string {
  return path.join(PLAYBOOKS_DIR, filename);
}

export function getPythonScriptPath(filename: string): string {
  return path.join(PY_SCRIPTS_DIR, filename);
}

/**
 * Resolves Python executable: prefers studio-cli/.venv, then process.env.PYTHON_BIN, then system python.
 */
export function resolvePythonBin(): string {
  if (process.env.STUDIO_PYTHON_BIN?.trim()) {
    return process.env.STUDIO_PYTHON_BIN.trim();
  }
  const winVenv = path.join(CLI_ROOT, ".venv", "Scripts", "python.exe");
  if (fs.existsSync(winVenv)) return winVenv;
  const posixVenv = path.join(CLI_ROOT, ".venv", "bin", "python");
  if (fs.existsSync(posixVenv)) return posixVenv;
  return process.platform === "win32" ? "python" : "python3";
}
