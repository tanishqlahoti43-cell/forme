import fs from "node:fs";
import crypto from "node:crypto";
import { DATA_DIR, MOVIES_FILE, MAIN_GENRES } from "./config.js";

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(MOVIES_FILE)) {
    fs.writeFileSync(MOVIES_FILE, JSON.stringify([], null, 2), "utf8");
  }
}

export function readMovies() {
  ensureDataFile();
  const raw = fs.readFileSync(MOVIES_FILE, "utf8");
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("Local movies database is corrupted (expected an array).");
  }
  return parsed;
}

export function writeMovies(movies) {
  ensureDataFile();
  const tmpFile = `${MOVIES_FILE}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(movies, null, 2), "utf8");
  fs.renameSync(tmpFile, MOVIES_FILE);
}

function cleanString(value, maxLen = 2000) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function sanitizePosterUrl(url) {
  const cleaned = cleanString(url, 1000);
  if (!cleaned) return "";
  if (cleaned.startsWith("/")) return cleaned;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return "";
  } catch {
    return "";
  }
}

function slugify(title, year) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const suffix = year ? `-${year}` : "";
  return `${base || "movie"}${suffix}`;
}

export function validateMovieInput(input, { partial = false } = {}) {
  const errors = [];
  const data = {};

  if (!partial || input.title !== undefined) {
    const title = cleanString(input.title, 200);
    if (!title) errors.push("Title is required.");
    data.title = title;
  }

  if (!partial || input.year !== undefined) {
    const year = Number(input.year);
    if (!Number.isInteger(year) || year < 1888 || year > 2035) {
      errors.push("Release year must be an integer between 1888 and 2035.");
    }
    data.year = year;
  }

  if (!partial || input.genres !== undefined) {
    const rawGenres = Array.isArray(input.genres) ? input.genres : [];
    const genres = [...new Set(rawGenres.filter((g) => MAIN_GENRES.includes(g)))];
    if (genres.length === 0) {
      errors.push("Select at least one main genre.");
    }
    data.genres = genres;
  }

  if (!partial || input.subgenre !== undefined) {
    data.subgenre = cleanString(input.subgenre, 120);
  }

  if (!partial || input.director !== undefined) {
    data.director = cleanString(input.director, 160);
  }

  if (!partial || input.runtime !== undefined) {
    if (input.runtime === "" || input.runtime === null || input.runtime === undefined) {
      data.runtime = null;
    } else {
      const runtime = Number(input.runtime);
      if (!Number.isInteger(runtime) || runtime < 1 || runtime > 1200) {
        errors.push("Runtime must be between 1 and 1200 minutes.");
      } else {
        data.runtime = runtime;
      }
    }
  }

  if (!partial || input.posterUrl !== undefined) {
    const posterUrl = sanitizePosterUrl(input.posterUrl);
    if (input.posterUrl && !posterUrl) {
      errors.push("Poster URL must start with http://, https://, or /.");
    }
    data.posterUrl = posterUrl;
  }

  if (!partial || input.synopsis !== undefined) {
    data.synopsis = cleanString(input.synopsis, 2000);
  }

  if (!partial || input.personalRecommendation !== undefined) {
    data.personalRecommendation = cleanString(input.personalRecommendation, 600);
  }

  if (!partial || input.whyTanixRecommends !== undefined) {
    data.whyTanixRecommends = cleanString(input.whyTanixRecommends, 3000);
  }

  if (!partial || input.rating !== undefined) {
    const rating = Number(input.rating);
    if (Number.isNaN(rating) || rating < 0 || rating > 10) {
      errors.push("Rating must be a number between 0 and 10.");
    }
    data.rating = Math.round(rating * 10) / 10;
  }

  for (const boolField of ["watched", "recommended", "hiddenGem", "topPick", "featured"]) {
    if (!partial || input[boolField] !== undefined) {
      data[boolField] = Boolean(input[boolField]);
    }
  }

  return { errors, data };
}

export function createMovieRecord(validData, existingMovies) {
  const baseId = slugify(validData.title, validData.year);
  let id = baseId;
  let counter = 2;
  const existingIds = new Set(existingMovies.map((m) => m.id));
  while (existingIds.has(id)) {
    id = `${baseId}-${counter}`;
    counter += 1;
  }
  const now = new Date().toISOString();
  return {
    id,
    ...validData,
    createdAt: now,
    updatedAt: now,
  };
}
