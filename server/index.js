import fs from "node:fs";
import path from "node:path";
import express from "express";
import cors from "cors";
import {
  PORT,
  ALLOWED_ORIGIN,
  DIST_DIR,
  MAIN_GENRES,
  SESSION_COOKIE_NAME,
} from "./config.js";
import {
  checkRateLimit,
  recordFailedAttempt,
  clearAttempts,
  verifyPassword,
  createSessionToken,
  verifySessionToken,
  parseCookies,
  setSessionCookie,
  clearSessionCookie,
  requireAdmin,
} from "./auth.js";
import {
  readMovies,
  writeMovies,
  validateMovieInput,
  createMovieRecord,
} from "./store.js";

const app = express();

// Trust single proxy hop (useful behind Tailscale Serve / Funnel)
app.set("trust proxy", 1);

// Basic security headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});

if (ALLOWED_ORIGIN) {
  app.use(
    cors({
      origin: ALLOWED_ORIGIN,
      credentials: true,
    })
  );
}

app.use(express.json({ limit: "256kb" }));

// ---------- PUBLIC READ-ONLY API ----------

app.get("/api/health", (req, res) => {
  res.json({ ok: true, storage: "local-json", genres: MAIN_GENRES.length });
});

app.get("/api/genres", (req, res) => {
  res.json({ genres: MAIN_GENRES });
});

app.get("/api/movies", (req, res) => {
  try {
    const movies = readMovies();
    res.json({ movies });
  } catch (err) {
    console.error("Failed to read movies:", err);
    res.status(500).json({ error: "Could not read local movie archive." });
  }
});

app.get("/api/movies/:id", (req, res) => {
  try {
    const movies = readMovies();
    const movie = movies.find((m) => m.id === req.params.id);
    if (!movie) {
      return res.status(404).json({ error: "Movie not found." });
    }
    res.json({ movie });
  } catch (err) {
    console.error("Failed to read movie:", err);
    res.status(500).json({ error: "Could not read movie record." });
  }
});

app.put("/api/movies/:id/watched", (req, res) => {
  try {
    const movies = readMovies();
    const idx = movies.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: "Movie not found." });
    }
    if (typeof req.body?.watched !== "boolean") {
      return res.status(400).json({ error: "watched must be true or false." });
    }
    movies[idx] = {
      ...movies[idx],
      watched: req.body.watched,
      updatedAt: new Date().toISOString(),
    };
    writeMovies(movies);
    return res.json({ movie: movies[idx] });
  } catch (err) {
    console.error("Failed to update watched state:", err);
    return res.status(500).json({ error: "Could not save watched state." });
  }
});

// ---------- ADMIN AUTH API ----------

app.get("/api/admin/session", (req, res) => {
  const cookies = parseCookies(req);
  const session = verifySessionToken(cookies[SESSION_COOKIE_NAME]);
  if (!session) {
    return res.json({ authenticated: false });
  }
  return res.json({ authenticated: true, expiresAt: session.exp });
});

app.post("/api/admin/login", (req, res) => {
  const limit = checkRateLimit(req);
  if (!limit.allowed) {
    return res.status(429).json({
      error: `Too many login attempts. Try again in ${limit.retryAfterSec} seconds.`,
    });
  }

  const password = req.body?.password;
  if (!verifyPassword(password)) {
    recordFailedAttempt(limit.ip);
    return res.status(401).json({ error: "Incorrect admin password." });
  }

  clearAttempts(limit.ip);
  const token = createSessionToken();
  setSessionCookie(res, token);
  return res.json({ authenticated: true });
});

app.post("/api/admin/logout", (req, res) => {
  clearSessionCookie(res);
  return res.json({ authenticated: false });
});

// ---------- PROTECTED ADMIN WRITE API ----------

app.post("/api/admin/movies", requireAdmin, (req, res) => {
  const { errors, data } = validateMovieInput(req.body || {});
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(" "), errors });
  }

  try {
    const movies = readMovies();
    const created = createMovieRecord(data, movies);
    movies.unshift(created);
    writeMovies(movies);
    return res.status(201).json({ movie: created });
  } catch (err) {
    console.error("Failed to create movie:", err);
    return res.status(500).json({ error: "Could not save movie to local file." });
  }
});

app.put("/api/admin/movies/:id", requireAdmin, (req, res) => {
  const { errors, data } = validateMovieInput(req.body || {}, { partial: true });
  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(" "), errors });
  }

  try {
    const movies = readMovies();
    const idx = movies.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: "Movie not found." });
    }
    const updated = {
      ...movies[idx],
      ...data,
      id: movies[idx].id,
      createdAt: movies[idx].createdAt,
      updatedAt: new Date().toISOString(),
    };
    movies[idx] = updated;
    writeMovies(movies);
    return res.json({ movie: updated });
  } catch (err) {
    console.error("Failed to update movie:", err);
    return res.status(500).json({ error: "Could not update movie in local file." });
  }
});

app.delete("/api/admin/movies/:id", requireAdmin, (req, res) => {
  try {
    const movies = readMovies();
    const idx = movies.findIndex((m) => m.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: "Movie not found." });
    }
    const [removed] = movies.splice(idx, 1);
    writeMovies(movies);
    return res.json({ deleted: removed.id });
  } catch (err) {
    console.error("Failed to delete movie:", err);
    return res.status(500).json({ error: "Could not delete movie from local file." });
  }
});

// Unknown API routes return JSON 404
app.use("/api", (req, res) => {
  res.status(404).json({ error: "API route not found." });
});

// Serve built frontend in production
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.method === "GET" && !req.path.startsWith("/api")) {
      return res.sendFile(path.join(DIST_DIR, "index.html"));
    }
    next();
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`TANIX Film Archive API listening on http://localhost:${PORT}`);
  console.log(`Local database: ${path.resolve("data/movies.json")}`);
});
