import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

export const ROOT = process.cwd();
export const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, "data");
export const TEMPLATES_DIR = process.env.TEMPLATES_DIR || path.join(DATA_DIR, "templates");
export const FONT_INDIC = path.join(ROOT, "public", "fonts", "NotoSansDevanagari-Regular.ttf");
export const FONT_LATIN = path.join(ROOT, "public", "fonts", "NotoSans-Regular.ttf");
export const PUBLIC_BASE_URL = (process.env.PUBLIC_BASE_URL || "http://localhost:3000").replace(/\/$/, "");
export const IS_PRODUCTION = process.env.NODE_ENV === "production";

let cachedSecrets: { sessionSecret: string; dataKey: Buffer } | null = null;

function randomB64url() {
  return crypto.randomBytes(32).toString("base64url");
}

function persistDevSecret(name: string, value: string) {
  // Persist dev-generated secrets into .env so restarts keep the same keys.
  try {
    const envPath = path.join(ROOT, ".env");
    let env = "";
    try { env = readFileSync(envPath, "utf8"); } catch {}
    if (env.includes(`${name}=`)) return value;
    const sep = env.endsWith("\n") || env.length === 0 ? "" : "\n";
    writeFileSync(envPath, `${env}${sep}${name}=${value}\n`);
  } catch {
    // best effort — fall back to process-global
  }
}

function readEnvFile(): Record<string, string> {
  try {
    const txt = readFileSync(path.join(ROOT, ".env"), "utf8");
    const out: Record<string, string> = {};
    for (const line of txt.split("\n")) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
    return out;
  } catch {
    return {};
  }
}

export function getSecrets(): { sessionSecret: string; dataKey: Buffer } {
  if (cachedSecrets) return cachedSecrets;

  const fileEnv = readEnvFile();
  let sessionSecret = process.env.SESSION_SECRET || fileEnv.SESSION_SECRET;
  let dataKeyB64 = process.env.DATA_ENCRYPTION_KEY || fileEnv.DATA_ENCRYPTION_KEY;

  if (!sessionSecret) {
    if (IS_PRODUCTION) throw new Error("SESSION_SECRET is required in production");
    sessionSecret = randomB64url();
    persistDevSecret("SESSION_SECRET", sessionSecret);
    process.env.SESSION_SECRET = sessionSecret;
  }
  if (!dataKeyB64) {
    if (IS_PRODUCTION) throw new Error("DATA_ENCRYPTION_KEY is required in production");
    dataKeyB64 = randomB64url();
    persistDevSecret("DATA_ENCRYPTION_KEY", dataKeyB64);
    process.env.DATA_ENCRYPTION_KEY = dataKeyB64;
  }

  const dataKey = Buffer.from(dataKeyB64!, "base64");
  if (dataKey.length !== 32) {
    throw new Error("DATA_ENCRYPTION_KEY must be a base64-encoded 32-byte value");
  }
  cachedSecrets = { sessionSecret, dataKey };
  return cachedSecrets;
}

/** Clears the cached secrets (used by tests only). */
export function _resetSecretsCache() {
  cachedSecrets = null;
}

export function defaultAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || "admin@easytofill.in").trim().toLowerCase();
}

export function publicBaseUrl(reqOrigin?: string): string {
  if (reqOrigin && /^https?:\/\//i.test(reqOrigin)) return reqOrigin.replace(/\/$/, "");
  return PUBLIC_BASE_URL;
}

export function FORCE_HTTPS(): boolean {
  return process.env.FORCE_HTTPS === "true";
}
