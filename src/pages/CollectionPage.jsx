import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { MovieCard } from "../components/MovieCard.jsx";
import {
  MAIN_GENRES,
  INDUSTRIES,
  COLLECTIONS,
  GENRE_SLUGS,
  GENRE_DESCRIPTIONS,
} from "../constants.js";

export function CollectionPage({
  title,
  description,
  movies,
  activeGenre = null,
  activeIndustry = null,
  activeCollection = null,
  showGenreStrip = true,
  onNavigate,
  onSelectMovie,
}) {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState("rating-desc");
  const [industryFilter, setIndustryFilter] = useState(activeIndustry || "all");
  const [decadeFilter, setDecadeFilter] = useState("all");
  const [minRating, setMinRating] = useState("0");
  const gridRef = useRef(null);

  useEffect(() => {
    setIndustryFilter(activeIndustry || "all");
  }, [activeIndustry]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const minR = Number(minRating) || 0;
    return movies
      .filter((m) => {
        if (activeGenre && !m.genres?.includes(activeGenre)) return false;
        if (
          activeCollection &&
          !(m.collections || []).includes(activeCollection)
        ) {
          return false;
        }
        if (industryFilter !== "all" && m.industry !== industryFilter) {
          return false;
        }
        const r = Number(m.imdbRating ?? m.rating ?? 0);
        if (minR > 0 && r < minR) return false;
        if (decadeFilter !== "all") {
          const y = Number(m.year);
          if (decadeFilter === "classic" && y >= 1980) return false;
          if (decadeFilter === "1980s" && (y < 1980 || y > 1989)) return false;
          if (decadeFilter === "1990s" && (y < 1990 || y > 1999)) return false;
          if (decadeFilter === "2000s" && (y < 2000 || y > 2009)) return false;
          if (decadeFilter === "2010s" && (y < 2010 || y > 2019)) return false;
          if (decadeFilter === "2020s" && y < 2020) return false;
        }
        if (!q) return true;
        return (
          m.title.toLowerCase().includes(q) ||
          (m.director || "").toLowerCase().includes(q) ||
          (m.country || "").toLowerCase().includes(q) ||
          (m.language || "").toLowerCase().includes(q) ||
          (m.genres || []).some((g) => g.toLowerCase().includes(q)) ||
          String(m.year).includes(q)
        );
      })
      .sort((a, b) => {
        const ra = Number(a.imdbRating ?? a.rating ?? 0);
        const rb = Number(b.imdbRating ?? b.rating ?? 0);
        if (sortBy === "rating-desc") return rb - ra;
        if (sortBy === "year-desc") return (b.year || 0) - (a.year || 0);
        if (sortBy === "year-asc") return (a.year || 0) - (b.year || 0);
        if (sortBy === "title-asc") return a.title.localeCompare(b.title);
        return 0;
      });
  }, [movies, activeGenre, activeCollection, industryFilter, decadeFilter, minRating, query, sortBy]);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !gridRef.current) return;
    const cards = gridRef.current.querySelectorAll(".gsap-poster-card");
    if (!cards.length) return;
    const anim = gsap.fromTo(
      cards,
      { y: 14, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.36,
        stagger: { amount: 0.35, from: "start" },
        ease: "power2.out",
        clearProps: "transform,opacity",
      }
    );
    return () => anim.kill();
  }, [activeGenre, activeCollection, industryFilter, decadeFilter, minRating, sortBy, filtered.length]);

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
        {/* Curated Collections Strip */}
        <div
          className="genre-strip"
          style={{ marginTop: "1.25rem", marginBottom: "0.75rem" }}
          role="navigation"
          aria-label="Filter by collection"
        >
          {COLLECTIONS.map((col) => (
            <button
              key={col.slug}
              type="button"
              className={`genre-chip${activeCollection === col.slug ? " is-active" : ""}`}
              onClick={() => onNavigate(`/collection/${col.slug}`)}
            >
              {col.label}
            </button>
          ))}
        </div>

        {/* Search, Industry, Decade, IMDb Rating, Sort */}
        <div className="filter-toolbar">
          <div className="filter-controls">
            <input
              type="search"
              className="search-input"
              placeholder="Search title, director, country..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search movies"
            />
            <select
              className="select-input"
              value={industryFilter}
              onChange={(e) => setIndustryFilter(e.target.value)}
              aria-label="Filter by industry"
            >
              <option value="all">All industries</option>
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
            <select
              className="select-input"
              value={decadeFilter}
              onChange={(e) => setDecadeFilter(e.target.value)}
              aria-label="Filter by decade"
            >
              <option value="all">All years</option>
              <option value="2020s">2020s</option>
              <option value="2010s">2010s</option>
              <option value="2000s">2000s</option>
              <option value="1990s">1990s</option>
              <option value="1980s">1980s</option>
              <option value="classic">Before 1980</option>
            </select>
            <select
              className="select-input"
              value={minRating}
              onChange={(e) => setMinRating(e.target.value)}
              aria-label="Filter by IMDb rating"
            >
              <option value="0">Any IMDb rating</option>
              <option value="8.5">8.5+ IMDb</option>
              <option value="8">8.0+ IMDb</option>
              <option value="7.5">7.5+ IMDb</option>
              <option value="7">7.0+ IMDb</option>
            </select>
            <select
              className="select-input"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort movies"
            >
              <option value="rating-desc">Highest IMDb rating</option>
              <option value="year-desc">Newest first</option>
              <option value="year-asc">Oldest first</option>
              <option value="title-asc">Title A–Z</option>
            </select>
          </div>
          <span className="result-count">
            {filtered.length} {filtered.length === 1 ? "film" : "films"}
          </span>
        </div>

        {/* Genre Strip */}
        {showGenreStrip && (
          <div className="genre-strip" role="navigation" aria-label="Filter by genre">
            <button
              type="button"
              className={`genre-chip${!activeGenre && !activeCollection ? " is-active" : ""}`}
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
                setIndustryFilter("all");
                setDecadeFilter("all");
                setMinRating("0");
                if (activeGenre || activeCollection) onNavigate("/movies");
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
