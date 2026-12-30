import { useEffect, useState } from "react";
import { X, ExternalLink, Clock, Globe, Check } from "lucide-react";
import { GENRE_SLUGS, SLUG_TO_COLLECTION, formatRuntime } from "../constants.js";

export function MovieModal({
  movie,
  allMovies,
  onClose,
  onSelectGenre,
  onSelectCollection,
  onSelectMovie,
  onToggleWatched,
}) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [movie?.id]);

  useEffect(() => {
    if (!movie) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [movie, onClose]);

  if (!movie) return null;

  const runtimeLabel = formatRuntime(movie.runtime);
  const displayRating = movie.imdbRating ?? movie.rating ?? null;
  const related = (allMovies || [])
    .filter(
      (m) =>
        m.id !== movie.id &&
        m.genres?.some((g) => movie.genres?.includes(g))
    )
    .sort((a, b) => (b.imdbRating || b.rating || 0) - (a.imdbRating || a.rating || 0))
    .slice(0, 3);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="movie-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-sheet">
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close movie details"
        >
          <X size={18} />
        </button>

        <div className="modal-grid">
          <div className="modal-poster">
            {!movie.posterUrl || imgError ? (
              <div className="poster-fallback">
                <span className="poster-fallback-year">{movie.year}</span>
                <span className="poster-fallback-title">{movie.title}</span>
                <span className="poster-fallback-dir">
                  {movie.director || "Archive Entry"}
                </span>
              </div>
            ) : (
              <img
                src={movie.posterUrl}
                alt={`${movie.title} poster`}
                onError={() => setImgError(true)}
              />
            )}
          </div>

          <div>
            <h2 id="movie-modal-title" className="modal-title">
              {movie.title}
            </h2>

            <div className="modal-meta">
              <span className="modal-rating">
                IMDb {displayRating !== null ? Number(displayRating).toFixed(1) : "—"} / 10
              </span>
              {movie.imdbVotes && (
                <span>{Number(movie.imdbVotes).toLocaleString()} votes</span>
              )}
              <span>{movie.year}</span>
              {movie.director && <span>Dir. {movie.director}</span>}
              {runtimeLabel && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                  <Clock size={13} />
                  {runtimeLabel}
                </span>
              )}
            </div>

            <button
              type="button"
              className={`watched-toggle modal-watched-toggle${movie.watched ? " is-watched" : ""}`}
              onClick={() => onToggleWatched?.(movie)}
              aria-pressed={Boolean(movie.watched)}
            >
              <Check size={14} strokeWidth={2.4} />
              <span>{movie.watched ? "Watched" : "Mark watched"}</span>
            </button>

            <div className="modal-flags">
              {movie.industry && <span>{movie.industry}</span>}
              {(movie.country || movie.language) && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                  <Globe size={13} />
                  {[movie.country, movie.language].filter(Boolean).join(" · ")}
                </span>
              )}
              {movie.recognitionLevel && (
                <span style={{ textTransform: "capitalize" }}>
                  {movie.recognitionLevel}
                </span>
              )}
              {movie.ratingVerifiedAt && (
                <span>Verified {movie.ratingVerifiedAt}</span>
              )}
            </div>

            {movie.synopsis && (
              <>
                <h3 className="modal-section-label">Synopsis</h3>
                <p className="modal-body-text">{movie.synopsis}</p>
              </>
            )}

            {(movie.whyTanixRecommends || movie.personalRecommendation) && (
              <>
                <h3 className="modal-section-label">Why watch</h3>
                <p className="modal-body-text">
                  {movie.whyTanixRecommends || movie.personalRecommendation}
                </p>
              </>
            )}

            {movie.genres?.length > 0 && (
              <div className="modal-genre-links">
                {movie.genres.map((genre) => (
                  <button
                    key={genre}
                    type="button"
                    className="modal-genre-btn"
                    onClick={() => {
                      onClose();
                      onSelectGenre(GENRE_SLUGS[genre]);
                    }}
                  >
                    {genre}
                  </button>
                ))}
              </div>
            )}

            {movie.collections?.length > 0 && (
              <div className="modal-genre-links" style={{ marginTop: "0.6rem" }}>
                {movie.collections.map((slug) => {
                  const col = SLUG_TO_COLLECTION[slug];
                  if (!col) return null;
                  return (
                    <button
                      key={slug}
                      type="button"
                      className="modal-genre-btn"
                      style={{ borderColor: "rgba(224, 35, 28, 0.45)", color: "var(--ink-ivory)" }}
                      onClick={() => {
                        onClose();
                        onSelectCollection?.(slug);
                      }}
                    >
                      {col.label}
                    </button>
                  );
                })}
              </div>
            )}

            {(movie.imdbUrl || movie.tmdbUrl) && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "1.5rem" }}>
                {movie.imdbUrl && (
                  <a
                    href={movie.imdbUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary"
                    style={{ padding: "0.55rem 1rem", fontSize: "0.84rem" }}
                  >
                    <span>IMDb</span>
                    <ExternalLink size={14} />
                  </a>
                )}
                {movie.tmdbUrl && (
                  <a
                    href={movie.tmdbUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-outline"
                    style={{ padding: "0.55rem 1rem", fontSize: "0.84rem" }}
                  >
                    <span>TMDb</span>
                    <ExternalLink size={14} />
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {related.length > 0 && (
          <div
            style={{
              marginTop: "2.25rem",
              paddingTop: "1.5rem",
              borderTop: "1px solid var(--rule-light)",
            }}
          >
            <h3
              style={{
                margin: "0 0 1rem",
                fontSize: "0.9rem",
                fontWeight: 600,
                color: "var(--ink-dark)",
              }}
            >
              More from the same shelf
            </h3>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                gap: "1rem",
              }}
            >
              {related.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectMovie(item)}
                  style={{
                    textAlign: "left",
                    padding: "0.75rem 0.9rem",
                    background: "transparent",
                    border: "1px solid var(--rule-light-strong)",
                    color: "var(--ink-dark)",
                  }}
                >
                  <div style={{ fontWeight: 600, fontSize: "0.92rem" }}>
                    {item.title}
                  </div>
                  <div
                    style={{
                      fontFamily: "var(--font-serif)",
                      fontSize: "0.86rem",
                      color: "var(--ink-dark-muted)",
                      marginTop: "0.2rem",
                    }}
                  >
                    {item.year} · IMDb {Number(item.imdbRating || item.rating || 0).toFixed(1)}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
