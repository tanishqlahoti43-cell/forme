import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { Scene } from "../components/Scene.jsx";
import { MovieCard } from "../components/MovieCard.jsx";
import { MAIN_GENRES, GENRE_SLUGS } from "../constants.js";

gsap.registerPlugin(ScrollTrigger);

export function HomePage({ movies, onNavigate, onSelectMovie }) {
  const rootRef = useRef(null);
  const [leadImgError, setLeadImgError] = useState(false);

  const featuredMovies = movies.filter((m) => m.featured);
  const leadMovie = featuredMovies[0] || movies[0] || null;
  const secondaryFeatured = featuredMovies.slice(1, 5);
  const topPicks = movies
    .filter((m) => m.topPick)
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 4);
  const hiddenGems = movies
    .filter((m) => m.hiddenGem)
    .sort((a, b) => (b.rating || 0) - (a.rating || 0))
    .slice(0, 4);
  const watchedCount = movies.filter((m) => m.watched).length;
  const recommendedCount = movies.filter((m) => m.recommended).length;
  const recentRecommended = movies
    .filter((m) => m.recommended && m.id !== leadMovie?.id)
    .slice(0, 4);

  const genreCounts = MAIN_GENRES.reduce((acc, genre) => {
    acc[genre] = movies.filter((m) => m.genres?.includes(genre)).length;
    return acc;
  }, {});

  useEffect(() => {
    setLeadImgError(false);
  }, [leadMovie?.id]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      // Cinematic landing entrance
      gsap.from(".gsap-hero-reveal", {
        y: 26,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        ease: "power3.out",
        clearProps: "transform,opacity",
      });

      // Scroll-triggered section headings
      gsap.utils.toArray(".gsap-section-head").forEach((el) => {
        gsap.from(el, {
          y: 22,
          opacity: 0,
          duration: 0.7,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 86%",
            once: true,
          },
        });
      });

      // Staggered movie poster reveals per grid
      gsap.utils.toArray(".gsap-poster-grid").forEach((grid) => {
        const cards = grid.querySelectorAll(".gsap-poster-card");
        if (!cards.length) return;
        gsap.from(cards, {
          y: 30,
          opacity: 0,
          duration: 0.72,
          stagger: 0.08,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: grid,
            start: "top 84%",
            once: true,
          },
        });
      });

      // Genre index subtle cascade
      gsap.from(".genre-index-item", {
        x: -14,
        opacity: 0,
        duration: 0.5,
        stagger: 0.04,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ".genre-index-list",
          start: "top 85%",
          once: true,
        },
      });
    }, rootRef);

    return () => ctx.revert();
  }, [movies.length]);

  return (
    <div ref={rootRef}>
      {/* 1. Primary Landing Visual Foundation (supplied KageLandingPage) */}
      <section className="hero-wrapper" aria-label="Landing showcase">
        <Scene />
        <div className="hero-overlay">
          <div className="container hero-overlay-inner">
            <div>
              <h1 className="hero-title gsap-hero-reveal">
                TANIX&apos;s movie recommendations<span className="accent-red">.</span>
              </h1>
              <p className="hero-lead gsap-hero-reveal">
                A personal film journal documenting the movies that stay in your
                head long after the house lights return.
              </p>
            </div>
            <div className="hero-cta-group gsap-hero-reveal">
              <button
                type="button"
                className="btn-primary"
                onClick={() => onNavigate("/movies")}
              >
                <span>Browse the archive</span>
                <ArrowRight size={16} />
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => onNavigate("/top-picks")}
              >
                See top picks
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Aged-Paper Editorial Manifesto & Live Metrics */}
      <section className="paper-section editorial-section">
        <div className="container">
          <div className="manifesto-grid gsap-section-head">
            <blockquote className="manifesto-quote">
              No algorithms, no trending carousels, no paid lists. Just one
              viewer&apos;s written record of films worth giving two hours of your
              life to.
            </blockquote>
            <div>
              <p className="manifesto-note">
                Every entry inside this archive includes a short synopsis, a
                personal score out of ten, and the honest reason I keep
                returning to it. All notes are stored locally on disk so the
                journal stays independent and fast.
              </p>
              <div className="archive-metrics">
                <div>
                  <div className="metric-value">{movies.length}</div>
                  <div className="metric-label">Films archived</div>
                </div>
                <div>
                  <div className="metric-value">{watchedCount}</div>
                  <div className="metric-label">Watched</div>
                </div>
                <div>
                  <div className="metric-value">{recommendedCount}</div>
                  <div className="metric-label">Recommended</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Lead Film */}
      {leadMovie && (
        <section className="charcoal-section editorial-section">
          <div className="container">
            <div className="section-head gsap-section-head">
              <div>
                <h2 className="section-title">Featured selection</h2>
                <p className="section-subtitle">
                  The title currently anchoring the front table of the journal.
                </p>
              </div>
              <button
                type="button"
                className="btn-outline"
                onClick={() => onNavigate("/recommendations")}
              >
                All recommendations
              </button>
            </div>

            <div className="featured-feature">
              <div
                className="featured-poster-wrap"
                onClick={() => onSelectMovie(leadMovie)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectMovie(leadMovie);
                  }
                }}
              >
                {!leadMovie.posterUrl || leadImgError ? (
                  <div className="poster-fallback">
                    <span className="poster-fallback-year">{leadMovie.year}</span>
                    <span className="poster-fallback-title">{leadMovie.title}</span>
                    <span className="poster-fallback-dir">
                      {leadMovie.director || "Featured Entry"}
                    </span>
                  </div>
                ) : (
                  <img
                    src={leadMovie.posterUrl}
                    alt={`${leadMovie.title} poster`}
                    onError={() => setLeadImgError(true)}
                  />
                )}
              </div>

              <div className="gsap-section-head">
                <div className="featured-meta">
                  <span className="featured-rating">
                    {Number(leadMovie.rating || 0).toFixed(1)} / 10
                  </span>
                  <span>{leadMovie.year}</span>
                  {leadMovie.director && <span>Dir. {leadMovie.director}</span>}
                  <span>{leadMovie.genres?.join(", ")}</span>
                </div>

                <h3 className="featured-title">{leadMovie.title}</h3>

                {leadMovie.personalRecommendation && (
                  <p className="featured-verdict">
                    &ldquo;{leadMovie.personalRecommendation}&rdquo;
                  </p>
                )}

                <p className="featured-essay">
                  {leadMovie.whyTanixRecommends || leadMovie.synopsis}
                </p>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onSelectMovie(leadMovie)}
                  >
                    Read full entry
                  </button>
                  {leadMovie.genres?.[0] && (
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() =>
                        onNavigate(`/genre/${GENRE_SLUGS[leadMovie.genres[0]]}`)
                      }
                    >
                      More {leadMovie.genres[0]}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. Top Picks Grid */}
      {topPicks.length > 0 && (
        <section className="charcoal-alt-section editorial-section">
          <div className="container">
            <div className="section-head gsap-section-head">
              <div>
                <h2 className="section-title">My top picks</h2>
                <p className="section-subtitle">
                  Highest-rated staples that define the tone of this collection.
                </p>
              </div>
              <button
                type="button"
                className="btn-outline"
                onClick={() => onNavigate("/top-picks")}
              >
                View all top picks
              </button>
            </div>
            <div className="movie-grid gsap-poster-grid">
              {topPicks.map((movie) => (
                <MovieCard key={movie.id} movie={movie} onSelect={onSelectMovie} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Aged-Paper Ten Genre Index */}
      <section className="paper-section editorial-section">
        <div className="container">
          <div className="section-head gsap-section-head">
            <div>
              <h2 className="section-title">Browse by genre</h2>
              <p className="section-subtitle">
                Ten dedicated shelves, each filterable and paired with full notes.
              </p>
            </div>
            <button
              type="button"
              className="btn-outline-dark"
              onClick={() => onNavigate("/movies")}
            >
              Open full catalogue
            </button>
          </div>

          <div className="genre-index-list">
            {MAIN_GENRES.map((genre) => (
              <button
                key={genre}
                type="button"
                className="genre-index-item"
                onClick={() => onNavigate(`/genre/${GENRE_SLUGS[genre]}`)}
              >
                <span className="genre-index-name">{genre}</span>
                <span className="genre-index-count">
                  {genreCounts[genre]}{" "}
                  {genreCounts[genre] === 1 ? "film" : "films"}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Hidden Gems */}
      {hiddenGems.length > 0 && (
        <section className="charcoal-section editorial-section">
          <div className="container">
            <div className="section-head gsap-section-head">
              <div>
                <h2 className="section-title">Hidden gems</h2>
                <p className="section-subtitle">
                  Underseen titles that rarely make mainstream lists but deserve
                  a quiet evening.
                </p>
              </div>
              <button
                type="button"
                className="btn-outline"
                onClick={() => onNavigate("/hidden-gems")}
              >
                Explore hidden gems
              </button>
            </div>
            <div className="movie-grid gsap-poster-grid">
              {hiddenGems.map((movie) => (
                <MovieCard key={movie.id} movie={movie} onSelect={onSelectMovie} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. More Recommended / Featured Strip on Aged Paper */}
      {(secondaryFeatured.length > 0 || recentRecommended.length > 0) && (
        <section className="paper-section editorial-section">
          <div className="container">
            <div className="section-head gsap-section-head">
              <div>
                <h2 className="section-title">Further reading &amp; viewing</h2>
                <p className="section-subtitle">
                  Additional featured and recommended entries pulled from the shelf.
                </p>
              </div>
              <button
                type="button"
                className="btn-outline-dark"
                onClick={() => onNavigate("/watched")}
              >
                See watched log
              </button>
            </div>
            <div className="movie-grid gsap-poster-grid">
              {(secondaryFeatured.length >= 3
                ? secondaryFeatured
                : recentRecommended
              ).map((movie) => (
                <MovieCard key={movie.id} movie={movie} onSelect={onSelectMovie} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Closing Editorial Note / About TANIX */}
      <section className="charcoal-alt-section editorial-section">
        <div className="container">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: "2rem",
            }}
            className="gsap-section-head"
          >
            <div>
              <h2 className="section-title">About this journal</h2>
              <p className="section-subtitle" style={{ marginTop: "0.75rem" }}>
                Built as a living, locally hosted archive where new discoveries
                are logged, re-rated, and annotated straight from the private
                desk.
              </p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => onNavigate("/about")}
              >
                About TANIX
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => onNavigate("/admin")}
              >
                Manage archive
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
