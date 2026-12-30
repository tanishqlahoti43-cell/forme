import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, LogOut, X, Save } from "lucide-react";
import {
  checkAdminSession,
  loginAdmin,
  logoutAdmin,
  createMovie,
  updateMovie,
  deleteMovie,
} from "../api.js";
import { MAIN_GENRES } from "../constants.js";

const EMPTY_FORM = {
  title: "",
  year: new Date().getFullYear(),
  genres: ["Drama"],
  subgenre: "",
  director: "",
  runtime: "",
  posterUrl: "",
  synopsis: "",
  personalRecommendation: "",
  whyTanixRecommends: "",
  rating: 8.0,
  watched: true,
  recommended: true,
  hiddenGem: false,
  topPick: false,
  featured: false,
};

export function AdminPage({ movies, onMoviesChanged }) {
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [notice, setNotice] = useState(null); // { type: 'ok' | 'err', text: string }

  const [editingId, setEditingId] = useState(null); // null = closed, 'new' = add, movie.id = edit
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let active = true;
    checkAdminSession()
      .then((res) => {
        if (active) setAuthenticated(Boolean(res?.authenticated));
      })
      .catch(() => {
        if (active) setAuthenticated(false);
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const flash = (type, text) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4500);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError("");
    try {
      await loginAdmin(password);
      setAuthenticated(true);
      setPassword("");
    } catch (err) {
      if (err.status === 404 || err.status === 405) {
        setAuthError(
          "Admin edits require the local Express backend (run `npm start` on your laptop). Static deployments like Vercel are read-only."
        );
      } else {
        setAuthError(err.message || "Sign-in failed.");
      }
    }
  };

  const handleLogout = async () => {
    try {
      await logoutAdmin();
    } finally {
      setAuthenticated(false);
      setEditingId(null);
    }
  };

  const openNew = () => {
    setForm(EMPTY_FORM);
    setEditingId("new");
  };

  const openEdit = (movie) => {
    setForm({
      title: movie.title || "",
      year: movie.year || new Date().getFullYear(),
      genres: Array.isArray(movie.genres) && movie.genres.length ? movie.genres : ["Drama"],
      subgenre: movie.subgenre || "",
      director: movie.director || "",
      runtime: movie.runtime ?? "",
      posterUrl: movie.posterUrl || "",
      synopsis: movie.synopsis || "",
      personalRecommendation: movie.personalRecommendation || "",
      whyTanixRecommends: movie.whyTanixRecommends || "",
      rating: movie.rating ?? 8.0,
      watched: Boolean(movie.watched),
      recommended: Boolean(movie.recommended),
      hiddenGem: Boolean(movie.hiddenGem),
      topPick: Boolean(movie.topPick),
      featured: Boolean(movie.featured),
    });
    setEditingId(movie.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const toggleGenreInForm = (genre) => {
    setForm((prev) => {
      const exists = prev.genres.includes(genre);
      const next = exists
        ? prev.genres.filter((g) => g !== genre)
        : [...prev.genres, genre];
      return { ...prev, genres: next };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.genres.length === 0) {
      flash("err", "Select at least one main genre before saving.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        year: Number(form.year),
        rating: Number(form.rating),
        runtime: form.runtime === "" ? null : Number(form.runtime),
      };
      if (editingId === "new") {
        const created = await createMovie(payload);
        flash("ok", `Added "${created.title}" to data/movies.json.`);
      } else {
        const updated = await updateMovie(editingId, payload);
        flash("ok", `Saved changes to "${updated.title}".`);
      }
      setEditingId(null);
      await onMoviesChanged();
    } catch (err) {
      if (err.status === 401) {
        setAuthenticated(false);
        setAuthError("Session expired. Sign in again.");
      } else {
        flash("err", err.message || "Could not save movie.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (movie, field) => {
    try {
      await updateMovie(movie.id, { [field]: !movie[field] });
      await onMoviesChanged();
    } catch (err) {
      if (err.status === 401) {
        setAuthenticated(false);
        setAuthError("Session expired. Sign in again.");
      } else {
        flash("err", err.message || "Update failed.");
      }
    }
  };

  const handleDelete = async (movie) => {
    const ok = window.confirm(
      `Delete "${movie.title}" (${movie.year}) from the local archive? This cannot be undone.`
    );
    if (!ok) return;
    try {
      await deleteMovie(movie.id);
      if (editingId === movie.id) setEditingId(null);
      flash("ok", `Deleted "${movie.title}".`);
      await onMoviesChanged();
    } catch (err) {
      if (err.status === 401) {
        setAuthenticated(false);
        setAuthError("Session expired. Sign in again.");
      } else {
        flash("err", err.message || "Delete failed.");
      }
    }
  };

  const visibleMovies = movies.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      m.title.toLowerCase().includes(q) ||
      (m.director || "").toLowerCase().includes(q) ||
      String(m.year).includes(q)
    );
  });

  if (authLoading) {
    return (
      <div className="charcoal-section" style={{ minHeight: "70vh", padding: "4rem 0" }}>
        <div className="container">
          <p className="editorial-serif" style={{ color: "var(--ink-muted)" }}>
            Checking admin session...
          </p>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="charcoal-section" style={{ minHeight: "72vh", padding: "2rem 1rem" }}>
        <form className="admin-login-box" onSubmit={handleLogin}>
          <h1>Admin desk</h1>
          <p>
            Private access for editing the local movie archive stored in{" "}
            <code>data/movies.json</code>.
          </p>
          {authError && <div className="admin-banner">{authError}</div>}
          <div className="admin-field">
            <label htmlFor="admin-password">Admin password</label>
            <input
              id="admin-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              autoFocus
              required
            />
          </div>
          <button type="submit" className="btn-primary" style={{ width: "100%", marginTop: "0.5rem" }}>
            Sign in
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="charcoal-section" style={{ minHeight: "75vh" }}>
      <section className="collection-header">
        <div
          className="container"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "1rem",
          }}
        >
          <div>
            <h1 className="collection-title">Admin dashboard</h1>
            <p className="collection-desc">
              Changes write directly to <code>data/movies.json</code> on this laptop.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            <button type="button" className="btn-primary" onClick={openNew}>
              <Plus size={16} />
              <span>Add movie</span>
            </button>
            <button type="button" className="btn-outline" onClick={handleLogout}>
              <LogOut size={16} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </section>

      <section className="container" style={{ padding: "2rem var(--gutter) 5rem" }}>
        {notice && (
          <div className={`admin-banner${notice.type === "ok" ? " is-ok" : ""}`}>
            {notice.text}
          </div>
        )}

        {/* Add / Edit Form Panel */}
        {editingId && (
          <form
            onSubmit={handleSubmit}
            style={{
              marginBottom: "2.5rem",
              padding: "1.75rem",
              background: "var(--bg-charcoal-2)",
              border: "1px solid var(--rule-dark-strong)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "1.25rem",
                paddingBottom: "0.85rem",
                borderBottom: "1px solid var(--rule-dark)",
              }}
            >
              <h2 style={{ margin: 0, fontSize: "1.25rem" }}>
                {editingId === "new" ? "Add new movie" : `Editing: ${form.title}`}
              </h2>
              <button
                type="button"
                className="btn-outline"
                style={{ padding: "0.4rem 0.7rem" }}
                onClick={() => setEditingId(null)}
              >
                <X size={16} />
                <span>Cancel</span>
              </button>
            </div>

            <div className="admin-form-grid">
              <div className="admin-field">
                <label htmlFor="f-title">Title *</label>
                <input
                  id="f-title"
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="f-year">Release year *</label>
                <input
                  id="f-year"
                  type="number"
                  min="1888"
                  max="2035"
                  required
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="f-director">Director</label>
                <input
                  id="f-director"
                  type="text"
                  value={form.director}
                  onChange={(e) => setForm({ ...form, director: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="f-subgenre">Subgenre</label>
                <input
                  id="f-subgenre"
                  type="text"
                  placeholder="e.g. Neo-Noir, Dark Fairy Tale"
                  value={form.subgenre}
                  onChange={(e) => setForm({ ...form, subgenre: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="f-rating">Personal rating (0–10) *</label>
                <input
                  id="f-rating"
                  type="number"
                  step="0.1"
                  min="0"
                  max="10"
                  required
                  value={form.rating}
                  onChange={(e) => setForm({ ...form, rating: e.target.value })}
                />
              </div>
              <div className="admin-field">
                <label htmlFor="f-runtime">Runtime (minutes)</label>
                <input
                  id="f-runtime"
                  type="number"
                  min="1"
                  max="1200"
                  value={form.runtime}
                  onChange={(e) => setForm({ ...form, runtime: e.target.value })}
                />
              </div>
            </div>

            <div className="admin-field">
              <label htmlFor="f-poster">Poster URL</label>
              <input
                id="f-poster"
                type="url"
                placeholder="https://..."
                value={form.posterUrl}
                onChange={(e) => setForm({ ...form, posterUrl: e.target.value })}
              />
            </div>

            <div className="admin-field">
              <label>Main genres * (select one or more)</label>
              <div className="admin-checkbox-grid">
                {MAIN_GENRES.map((genre) => (
                  <label key={genre} className="admin-checkbox">
                    <input
                      type="checkbox"
                      checked={form.genres.includes(genre)}
                      onChange={() => toggleGenreInForm(genre)}
                    />
                    <span>{genre}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="admin-field">
              <label htmlFor="f-synopsis">Short synopsis</label>
              <textarea
                id="f-synopsis"
                value={form.synopsis}
                onChange={(e) => setForm({ ...form, synopsis: e.target.value })}
              />
            </div>

            <div className="admin-field">
              <label htmlFor="f-rec">Personal recommendation (one-line verdict)</label>
              <input
                id="f-rec"
                type="text"
                value={form.personalRecommendation}
                onChange={(e) =>
                  setForm({ ...form, personalRecommendation: e.target.value })
                }
              />
            </div>

            <div className="admin-field">
              <label htmlFor="f-why">Why TANIX recommends it</label>
              <textarea
                id="f-why"
                value={form.whyTanixRecommends}
                onChange={(e) =>
                  setForm({ ...form, whyTanixRecommends: e.target.value })
                }
              />
            </div>

            <div className="admin-field">
              <label>Archive flags</label>
              <div className="admin-checkbox-grid">
                {[
                  ["watched", "Watched"],
                  ["recommended", "Recommended"],
                  ["hiddenGem", "Hidden Gem"],
                  ["topPick", "Top Pick"],
                  ["featured", "Featured on Home"],
                ].map(([key, label]) => (
                  <label key={key} className="admin-checkbox">
                    <input
                      type="checkbox"
                      checked={Boolean(form[key])}
                      onChange={(e) =>
                        setForm({ ...form, [key]: e.target.checked })
                      }
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.25rem" }}>
              <button type="submit" className="btn-primary" disabled={saving}>
                <Save size={16} />
                <span>{saving ? "Saving..." : "Save movie"}</span>
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setEditingId(null)}
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Archive Search */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
            marginBottom: "1rem",
          }}
        >
          <input
            type="search"
            className="search-input"
            placeholder="Filter archive table..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <span className="result-count">
            {visibleMovies.length} of {movies.length} entries
          </span>
        </div>

        {/* Movies Table */}
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Year</th>
                <th>Rating</th>
                <th>Genres</th>
                <th>Quick flags</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleMovies.map((movie) => (
                <tr key={movie.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{movie.title}</div>
                    {movie.director && (
                      <div style={{ fontSize: "0.8rem", color: "var(--ink-muted)" }}>
                        {movie.director}
                      </div>
                    )}
                  </td>
                  <td>{movie.year}</td>
                  <td style={{ color: "var(--cinema-red)", fontWeight: 600 }}>
                    {Number(movie.rating || 0).toFixed(1)}
                  </td>
                  <td style={{ maxWidth: 220, fontSize: "0.82rem", color: "var(--ink-muted)" }}>
                    {movie.genres?.join(", ")}
                  </td>
                  <td>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.3rem" }}>
                      <button
                        type="button"
                        className={`admin-toggle-btn${movie.watched ? " is-on" : ""}`}
                        onClick={() => handleQuickToggle(movie, "watched")}
                      >
                        Watched
                      </button>
                      <button
                        type="button"
                        className={`admin-toggle-btn${movie.recommended ? " is-on" : ""}`}
                        onClick={() => handleQuickToggle(movie, "recommended")}
                      >
                        Rec
                      </button>
                      <button
                        type="button"
                        className={`admin-toggle-btn${movie.hiddenGem ? " is-on" : ""}`}
                        onClick={() => handleQuickToggle(movie, "hiddenGem")}
                      >
                        Gem
                      </button>
                      <button
                        type="button"
                        className={`admin-toggle-btn${movie.topPick ? " is-on" : ""}`}
                        onClick={() => handleQuickToggle(movie, "topPick")}
                      >
                        Top
                      </button>
                      <button
                        type="button"
                        className={`admin-toggle-btn${movie.featured ? " is-on" : ""}`}
                        onClick={() => handleQuickToggle(movie, "featured")}
                      >
                        Featured
                      </button>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button
                        type="button"
                        className="admin-toggle-btn"
                        aria-label={`Edit ${movie.title}`}
                        onClick={() => openEdit(movie)}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="admin-toggle-btn"
                        aria-label={`Delete ${movie.title}`}
                        onClick={() => handleDelete(movie)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {visibleMovies.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center", color: "var(--ink-muted)", padding: "2rem" }}>
                    No movies found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
