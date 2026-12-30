import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Header } from "./components/Header.jsx";
import { Footer } from "./components/Footer.jsx";
import { MovieModal } from "./components/MovieModal.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { CollectionPage } from "./pages/CollectionPage.jsx";
import { AboutPage } from "./pages/AboutPage.jsx";
import { AdminPage } from "./pages/AdminPage.jsx";
import { fetchMovies } from "./api.js";
import { setWatched } from "./api.js";
import { SLUG_TO_GENRE, SLUG_TO_COLLECTION } from "./constants.js";

function normalizePath(pathname) {
  if (!pathname || pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

export default function App() {
  const [currentPath, setCurrentPath] = useState(() =>
    normalizePath(window.location.pathname)
  );
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedMovie, setSelectedMovie] = useState(null);
  const handleToggleWatched = useCallback(async (movie) => {
    const nextWatched = !movie.watched;
    setMovies((current) =>
      current.map((item) =>
        item.id === movie.id ? { ...item, watched: nextWatched } : item
      )
    );
    setSelectedMovie((current) =>
      current?.id === movie.id ? { ...current, watched: nextWatched } : current
    );
    try {
      await setWatched(movie.id, nextWatched);
    } catch (err) {
      setMovies((current) =>
        current.map((item) =>
          item.id === movie.id ? { ...item, watched: Boolean(movie.watched) } : item
        )
      );
      setSelectedMovie((current) =>
        current?.id === movie.id ? { ...current, watched: Boolean(movie.watched) } : current
      );
    }
  }, []);
  const mainRef = useRef(null);

  const loadMovies = useCallback(async () => {
    try {
      setLoadError("");
      const data = await fetchMovies();
      let watchedIds = [];
      try {
        watchedIds = JSON.parse(localStorage.getItem("tanix-watched") || "[]");
      } catch {
        watchedIds = [];
      }
      setMovies(
        data.map((movie) =>
          watchedIds.includes(movie.id)
            ? { ...movie, watched: true }
            : movie
        )
      );
    } catch (err) {
      setLoadError(
        err.message ||
          "Could not connect to the local backend server. Make sure `npm run server` is running."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMovies();
  }, [loadMovies]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !mainRef.current) return;
    const anim = gsap.fromTo(
      mainRef.current,
      { opacity: 0.72 },
      { opacity: 1, duration: 0.32, ease: "power2.out", clearProps: "opacity" }
    );
    return () => anim.kill();
  }, [currentPath]);

  const navigate = useCallback((path) => {
    const normalized = normalizePath(path);
    if (normalized !== normalizePath(window.location.pathname)) {
      window.history.pushState({}, "", normalized);
      setCurrentPath(normalized);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const handleSelectGenre = useCallback(
    (slug) => {
      if (slug) navigate(`/genre/${slug}`);
    },
    [navigate]
  );

  const handleSelectCollection = useCallback(
    (slug) => {
      if (slug) navigate(`/collection/${slug}`);
    },
    [navigate]
  );

  let content = null;
  if (loading) {
    content = (
      <div className="charcoal-section" style={{ minHeight: "75vh", padding: "5rem 0" }}>
        <div className="container">
          <p className="editorial-serif" style={{ fontSize: "1.15rem", color: "var(--ink-muted)" }}>
            Loading archive...
          </p>
        </div>
      </div>
    );
  } else if (loadError) {
    content = (
      <div className="charcoal-section" style={{ minHeight: "75vh", padding: "5rem 0" }}>
        <div className="container">
          <div className="admin-banner" style={{ maxWidth: 640 }}>
            <strong>Archive unavailable.</strong> {loadError}
          </div>
          <button type="button" className="btn-outline" onClick={loadMovies}>
            Retry connection
          </button>
        </div>
      </div>
    );
  } else if (currentPath === "/") {
    content = (
      <HomePage
        movies={movies}
        onNavigate={navigate}
        onSelectMovie={setSelectedMovie}
        onToggleWatched={handleToggleWatched}
      />
    );
  } else if (currentPath === "/movies") {
    content = (
      <CollectionPage
        title="All movies"
        description={`Complete catalogue of ${movies.length} unique films across Bollywood, Hollywood, and World Cinema — verified IMDb ratings and theatrical posters.`}
        movies={movies}
        onNavigate={navigate}
        onSelectMovie={setSelectedMovie}
        onToggleWatched={handleToggleWatched}
      />
    );
  } else if (currentPath === "/bollywood") {
    content = (
      <CollectionPage
        title="Bollywood & Indian Cinema"
        description="Underappreciated gems, modern masterpieces, and cult favourites from Hindi and regional Indian cinema."
        movies={movies}
        activeIndustry="Bollywood"
        onNavigate={navigate}
        onSelectMovie={setSelectedMovie}
        onToggleWatched={handleToggleWatched}
      />
    );
  } else if (currentPath === "/hollywood") {
    content = (
      <CollectionPage
        title="Hollywood"
        description="Overlooked thrillers, indie dramas, cult action, and iconic landmarks of English-language cinema."
        movies={movies}
        activeIndustry="Hollywood"
        onNavigate={navigate}
        onSelectMovie={setSelectedMovie}
        onToggleWatched={handleToggleWatched}
      />
    );
  } else if (currentPath === "/watched") {
    content = (
      <CollectionPage
        title="My watched movies"
        description="Every film checked off and annotated in the local journal."
        movies={movies.filter((m) => m.watched)}
        onNavigate={navigate}
        onSelectMovie={setSelectedMovie}
        onToggleWatched={handleToggleWatched}
      />
    );
  } else if (currentPath === "/recommendations") {
    content = (
      <CollectionPage
        title="Recommendations"
        description="Films actively curated and recommended by TANIX."
        movies={movies.filter((m) => m.recommended)}
        onNavigate={navigate}
        onSelectMovie={setSelectedMovie}
        onToggleWatched={handleToggleWatched}
      />
    );
  } else if (currentPath === "/hidden-gems") {
    content = (
      <CollectionPage
        title="Hidden gems"
        description="Overlooked, cult, and modern underseen films across Bollywood, Hollywood, and World Cinema."
        movies={movies.filter((m) => m.hiddenGem)}
        onNavigate={navigate}
        onSelectMovie={setSelectedMovie}
        onToggleWatched={handleToggleWatched}
      />
    );
  } else if (currentPath === "/top-picks") {
    content = (
      <CollectionPage
        title="My top picks"
        description="Highest-rated cornerstones and all-time classics from the archive."
        movies={movies.filter((m) => m.topPick)}
        onNavigate={navigate}
        onSelectMovie={setSelectedMovie}
        onToggleWatched={handleToggleWatched}
      />
    );
  } else if (currentPath.startsWith("/collection/")) {
    const slug = currentPath.replace("/collection/", "");
    const col = SLUG_TO_COLLECTION[slug];
    if (col) {
      content = (
        <CollectionPage
          title={col.label}
          description={col.description}
          movies={movies}
          activeCollection={col.slug}
          onNavigate={navigate}
          onSelectMovie={setSelectedMovie}
          onToggleWatched={handleToggleWatched}
        />
      );
    } else {
      content = (
        <CollectionPage
          title="All movies"
          description="Collection not found—showing the full archive."
          movies={movies}
          onNavigate={navigate}
          onSelectMovie={setSelectedMovie}
          onToggleWatched={handleToggleWatched}
        />
      );
    }
  } else if (currentPath.startsWith("/genre/")) {
    const slug = currentPath.replace("/genre/", "");
    const genreName = SLUG_TO_GENRE[slug];
    if (genreName) {
      content = (
        <CollectionPage
          title={genreName}
          description={`Curated ${genreName.toLowerCase()} selections from the TANIX archive.`}
          movies={movies}
          activeGenre={genreName}
          onNavigate={navigate}
          onSelectMovie={setSelectedMovie}
          onToggleWatched={handleToggleWatched}
        />
      );
    } else {
      content = (
        <CollectionPage
          title="All movies"
          description="Genre not found—showing the full archive."
          movies={movies}
          onNavigate={navigate}
          onSelectMovie={setSelectedMovie}
          onToggleWatched={handleToggleWatched}
        />
      );
    }
  } else if (currentPath === "/about") {
    content = <AboutPage movies={movies} onNavigate={navigate} />;
  } else if (currentPath === "/admin") {
    content = <AdminPage movies={movies} onMoviesChanged={loadMovies} />;
  } else {
    content = (
      <HomePage
        movies={movies}
        onNavigate={navigate}
        onSelectMovie={setSelectedMovie}
        onToggleWatched={handleToggleWatched}
      />
    );
  }

  const isHome = currentPath === "/" && !loading && !loadError;

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "#05070a" }}>
      {!isHome && <Header currentPath={currentPath} onNavigate={navigate} />}
      <main ref={mainRef} style={{ flex: 1 }}>
        {content}
      </main>
      {!isHome && <Footer onNavigate={navigate} movieCount={movies.length} />}

      <MovieModal
        movie={selectedMovie}
        allMovies={movies}
        onClose={() => setSelectedMovie(null)}
        onSelectGenre={handleSelectGenre}
        onSelectCollection={handleSelectCollection}
        onSelectMovie={setSelectedMovie}
        onToggleWatched={handleToggleWatched}
        onToggleWatched={handleToggleWatched}
      />
    </div>
  );
}
