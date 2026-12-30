import { useState } from "react";

export function MovieCard({ movie, onSelect }) {
  const [imgError, setImgError] = useState(false);
  const showFallback = !movie.posterUrl || imgError;
  const displayRating = movie.imdbRating ?? movie.rating ?? 0;

  return (
    <button
      type="button"
      className="movie-card gsap-poster-card"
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

      <div className="movie-card-info">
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
      </div>
    </button>
  );
}
