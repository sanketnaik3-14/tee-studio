import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { spawnSync } from "node:child_process";
import type { z } from "zod";
import { getPlaybookPath, resolvePythonBin } from "./paths.js";

export function ensureDir(dirPath: string): void {
  fs.mkdirSync(dirPath, { recursive: true });
}

export function readValidatedJson<T>(
  filePath: string,
  schema: z.ZodType<T>
): T {
  if (!fs.existsSync(filePath)) {
    throw new Error(`Required JSON contract missing: ${filePath}`);
  }
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8")) as unknown;
  return schema.parse(raw);
}

export function writeValidatedJson<T>(
  filePath: string,
  schema: z.ZodType<T>,
  data: T
): T {
  const validated = schema.parse(data);
  ensureDir(path.dirname(filePath));
  fs.writeFileSync(filePath, JSON.stringify(validated, null, 2) + "\n", "utf8");
  return validated;
}

export function readPlaybook(filename: string): string {
  const p = getPlaybookPath(filename);
  if (!fs.existsSync(p)) {
    throw new Error(`Playbook not found: ${p}`);
  }
  return fs.readFileSync(p, "utf8");
}

export function generateRunId(niche: string): string {
  const now = new Date();
  const stamp = [
    now.getUTCFullYear(),
    String(now.getUTCMonth() + 1).padStart(2, "0"),
    String(now.getUTCDate()).padStart(2, "0"),
    "-",
    String(now.getUTCHours()).padStart(2, "0"),
    String(now.getUTCMinutes()).padStart(2, "0"),
    String(now.getUTCSeconds()).padStart(2, "0"),
  ].join("");
  const slug = niche
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 24);
  return `${stamp}-${slug || "studio-run"}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function runPythonScript(
  scriptPath: string,
  args: string[]
): { stdout: string; stderr: string } {
  const pythonBin = resolvePythonBin();
  const result = spawnSync(pythonBin, [scriptPath, ...args], {
    encoding: "utf8",
    maxBuffer: 10 * 1024 * 1024,
  });
  if (result.error) {
    throw new Error(
      `Failed to invoke Python (${pythonBin}) on ${scriptPath}: ${result.error.message}`
    );
  }
  if (result.status !== 0) {
    throw new Error(
      `Python script ${path.basename(scriptPath)} exited with code ${result.status}.\nSTDOUT: ${result.stdout}\nSTDERR: ${result.stderr}`
    );
  }
  return { stdout: result.stdout ?? "", stderr: result.stderr ?? "" };
}

// --- Pure-Node Minimal PNG Generator for --dry-run Mode ---

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace(/^#/, "");
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

/**
 * Writes a crisp synthetic RGB PNG containing a centered geometric graphic emblem
 * rendered in the requested spot inks on the exact knockout background hex.
 * Used strictly in --dry-run mode so Python QA/preflight/mockup scripts run against real PNGs.
 */
export function writeDryRunArtworkPng(
  outPath: string,
  width: number,
  height: number,
  knockoutBgHex: string,
  primaryInkHex: string,
  accentInkHex: string
): void {
  const bg = hexToRgb(knockoutBgHex);
  const ink1 = hexToRgb(primaryInkHex);
  const ink2 = hexToRgb(accentInkHex);

  const stride = width * 3 + 1;
  const raw = Buffer.alloc(stride * height);

  const cx = width / 2;
  const cy = height * 0.46;
  const rOuter = Math.min(width, height) * 0.28;
  const rInner = rOuter * 0.56;
  const rAccent = rOuter * 0.22;

  for (let y = 0; y < height; y += 1) {
    const rowStart = y * stride;
    raw[rowStart] = 0; // filter None
    for (let x = 0; x < width; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.hypot(dx, dy);

      let rgb = bg;
      // Ring emblem + horizontal structural bar + accent core (high-contrast binary edges)
      const inOuterRing = dist <= rOuter && dist >= rInner;
      const inVerticalStem =
        Math.abs(dx) <= rOuter * 0.14 &&
        y >= cy - rOuter * 1.15 &&
        y <= cy + rOuter * 1.35;
      const inFooterBar =
        Math.abs(dx) <= rOuter * 0.85 &&
        y >= cy + rOuter * 1.12 &&
        y <= cy + rOuter * 1.3;
      const inAccentDot = dist <= rAccent;

      if (inAccentDot) {
        rgb = ink2;
      } else if (inOuterRing || inVerticalStem || inFooterBar) {
        rgb = ink1;
      }

      const px = rowStart + 1 + x * 3;
      raw[px] = rgb[0];
      raw[px + 1] = rgb[1];
      raw[px + 2] = rgb[2];
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 6 });
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);

  ensureDir(path.dirname(outPath));
  fs.writeFileSync(outPath, png);
}
