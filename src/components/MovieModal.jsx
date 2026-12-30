import { useEffect, useState } from "react";
import { X, Check, Star, Sparkles, Eye, Clock } from "lucide-react";
import { GENRE_SLUGS, formatRuntime } from "../constants.js";

export function MovieModal({ movie, allMovies, onClose, onSelectGenre, onSelectMovie }) {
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
  const related = (allMovies || [])
    .filter(
      (m) =>
        m.id !== movie.id &&
        m.genres?.some((g) => movie.genres?.includes(g))
    )
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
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
                {Number(movie.rating || 0).toFixed(1)} / 10
              </span>
              <span>{movie.year}</span>
              {movie.director && <span>Dir. {movie.director}</span>}
              {runtimeLabel && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                  <Clock size={13} />
                  {runtimeLabel}
                </span>
              )}
              {movie.subgenre && <span>{movie.subgenre}</span>}
            </div>

            <div className="modal-flags">
              <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                {movie.watched ? <Eye size={14} /> : <Check size={14} />}
                {movie.watched ? "Watched" : "On Watchlist"}
              </span>
              {movie.recommended && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                  <Check size={14} /> Recommended
                </span>
              )}
              {movie.topPick && (
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.3rem",
                    color: "var(--cinema-red)",
                    fontWeight: 500,
                  }}
                >
                  <Star size={14} /> Top Pick
                </span>
              )}
              {movie.hiddenGem && (
                <span style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                  <Sparkles size={14} /> Hidden Gem
                </span>
              )}
            </div>

            {movie.personalRecommendation && (
              <blockquote className="modal-verdict">
                &ldquo;{movie.personalRecommendation}&rdquo;
              </blockquote>
            )}

            {movie.synopsis && (
              <>
                <h3 className="modal-section-label">Synopsis</h3>
                <p className="modal-body-text">{movie.synopsis}</p>
              </>
            )}

            {movie.whyTanixRecommends && (
              <>
                <h3 className="modal-section-label">Why TANIX recommends it</h3>
                <p className="modal-body-text">{movie.whyTanixRecommends}</p>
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
                    {item.year} · {Number(item.rating || 0).toFixed(1)} / 10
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
