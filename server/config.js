import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT_DIR = path.resolve(__dirname, "..");
export const DATA_DIR = path.join(ROOT_DIR, "data");
export const MOVIES_FILE = path.join(DATA_DIR, "movies.json");
export const DIST_DIR = path.join(ROOT_DIR, "dist");

// Minimal .env loader (no external dependency required)
function loadEnv() {
  const envPath = path.join(ROOT_DIR, ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let value = line.slice(eqIdx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadEnv();

export const PORT = Number(process.env.PORT) || 3001;
export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "tanix-archive-2026";
export const SESSION_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
export const COOKIE_SECURE = process.env.COOKIE_SECURE === "true";
export const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN || "";
export const SESSION_COOKIE_NAME = "tanix_admin_session";
export const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

export const MAIN_GENRES = [
  "Action",
  "Comedy",
  "Drama",
  "Thriller",
  "Horror",
  "Romance",
  "Science Fiction",
  "Fantasy",
  "Crime & Mystery",
  "Adventure",
];
