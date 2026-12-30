import { useState } from "react";
import { Check } from "lucide-react";

export function MovieCard({ movie, onSelect, onToggleWatched }) {
  const [imgError, setImgError] = useState(false);
  const showFallback = !movie.posterUrl || imgError;
  const displayRating = movie.imdbRating ?? movie.rating ?? 0;

  return (
    <article className="movie-card gsap-poster-card">
      <button
        type="button"
        className="movie-open-button"
        onClick={() => onSelect(movie)}
        aria-label={`Open details for ${movie.title} (${movie.year})`}
      >
        <div className="movie-poster-frame">
        {showFallback ? (
          <div className="poster-fallback">
            <span className="poster-fallback-year">{movie.year}</span>
            <span className="poster-fallback-title">{movie.title}</span>
            <span className="poster-fallback-dir">
              {movie.director || movie.genres?.[0] || "Archive Entry"}
            </span>
          </div>
        ) : (
          <img
            src={movie.posterUrl}
            alt={`${movie.title} (${movie.year}) poster`}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        )}
        </div>
      </button>

      <button
        type="button"
        className={`watched-toggle${movie.watched ? " is-watched" : ""}`}
        onClick={() => onToggleWatched?.(movie)}
        aria-pressed={Boolean(movie.watched)}
        aria-label={movie.watched ? `Mark ${movie.title} as unwatched` : `Mark ${movie.title} as watched`}
      >
        <Check size={14} strokeWidth={2.4} />
        <span>{movie.watched ? "Watched" : "Mark watched"}</span>
      </button>

      <button
        type="button"
        className="movie-card-info"
        onClick={() => onSelect(movie)}
        aria-label={`Open details for ${movie.title}`}
      >
        <div className="movie-card-head">
          <h3 className="movie-card-title">{movie.title}</h3>
          <span className="movie-card-rating">
            {displayRating ? Number(displayRating).toFixed(1) : "—"}
          </span>
        </div>
        <p className="movie-card-meta">
          {movie.year}
          {movie.industry ? ` · ${movie.industry}` : ""}
          {movie.language && movie.industry === "World Cinema"
            ? ` (${movie.language})`
            : ""}
        </p>
        <div className="movie-card-status">
          <span>
            {(movie.genres || []).slice(0, 2).join(" / ")}
          </span>
        </div>
      </button>
    </article>
  );
}
