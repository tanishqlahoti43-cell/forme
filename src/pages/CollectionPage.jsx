import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { MovieCard } from "../components/MovieCard.jsx";
import { MAIN_GENRES, GENRE_SLUGS, GENRE_DESCRIPTIONS } from "../constants.js";

export function CollectionPage({
  title,
  description,
  movies,
  activeGenre = null,
  showGenreStrip = true,
  onNavigate,
  onSelectMovie,
}) {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("rating-desc");
  const [statusFilter, setStatusFilter] = useState("all");
  const gridRef = useRef(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return movies
      .filter((m) => {
        if (activeGenre && !m.genres?.includes(activeGenre)) return false;
        if (statusFilter === "watched" && !m.watched) return false;
        if (statusFilter === "watchlist" && m.watched) return false;
        if (statusFilter === "recommended" && !m.recommended) return false;
        if (statusFilter === "hidden-gem" && !m.hiddenGem) return false;
        if (!q) return true;
        return (
          m.title.toLowerCase().includes(q) ||
          (m.director || "").toLowerCase().includes(q) ||
          (m.subgenre || "").toLowerCase().includes(q) ||
          (m.genres || []).some((g) => g.toLowerCase().includes(q)) ||
          String(m.year).includes(q)
        );
      })
      .sort((a, b) => {
        if (sortBy === "rating-desc") return (b.rating || 0) - (a.rating || 0);
        if (sortBy === "year-desc") return (b.year || 0) - (a.year || 0);
        if (sortBy === "year-asc") return (a.year || 0) - (b.year || 0);
        if (sortBy === "title-asc") return a.title.localeCompare(b.title);
        return 0;
      });
  }, [movies, activeGenre, query, sortBy, statusFilter]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !gridRef.current) return;
    const cards = gridRef.current.querySelectorAll(".gsap-poster-card");
    if (!cards.length) return;
    const anim = gsap.fromTo(
      cards,
      { y: 18, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.45,
        stagger: 0.04,
        ease: "power2.out",
        clearProps: "transform,opacity",
      }
    );
    return () => anim.kill();
  }, [activeGenre, sortBy, statusFilter, query, filtered.length]);

  const effectiveDesc = activeGenre
    ? GENRE_DESCRIPTIONS[activeGenre] || description
    : description;

  return (
    <div className="charcoal-section" style={{ minHeight: "75vh" }}>
      <section className="collection-header">
        <div className="container">
          <h1 className="collection-title">{title}</h1>
          {effectiveDesc && <p className="collection-desc">{effectiveDesc}</p>}
        </div>
      </section>

      <section className="container" style={{ paddingBottom: "5rem" }}>
        <div className="filter-toolbar">
          <div className="filter-controls">
            <input
              type="search"
              className="search-input"
              placeholder="Search title, director, year..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search movies"
            />
            <select
              className="select-input"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              <option value="watched">Watched</option>
              <option value="watchlist">Watchlist</option>
              <option value="recommended">Recommended</option>
              <option value="hidden-gem">Hidden gems</option>
            </select>
            <select
              className="select-input"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort movies"
            >
              <option value="rating-desc">Highest rated</option>
              <option value="year-desc">Newest first</option>
              <option value="year-asc">Oldest first</option>
              <option value="title-asc">Title A–Z</option>
            </select>
          </div>
          <span className="result-count">
            {filtered.length} {filtered.length === 1 ? "film" : "films"}
          </span>
        </div>

        {showGenreStrip && (
          <div className="genre-strip" role="navigation" aria-label="Filter by genre">
            <button
              type="button"
              className={`genre-chip${!activeGenre ? " is-active" : ""}`}
              onClick={() => onNavigate("/movies")}
            >
              All genres
            </button>
            {MAIN_GENRES.map((genre) => (
              <button
                key={genre}
                type="button"
                className={`genre-chip${activeGenre === genre ? " is-active" : ""}`}
                onClick={() => onNavigate(`/genre/${GENRE_SLUGS[genre]}`)}
              >
                {genre}
              </button>
            ))}
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="empty-state">
            <p>No films match your current search or filter.</p>
            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                setQuery("");
                setStatusFilter("all");
                if (activeGenre) onNavigate("/movies");
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div ref={gridRef} className="movie-grid">
            {filtered.map((movie) => (
              <MovieCard key={movie.id} movie={movie} onSelect={onSelectMovie} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
