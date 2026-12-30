export function AboutPage({ movies, onNavigate }) {
  const watched = movies.filter((m) => m.watched).length;
  const hiddenGems = movies.filter((m) => m.hiddenGem).length;
  const topPicks = movies.filter((m) => m.topPick).length;

  return (
    <div className="charcoal-section" style={{ minHeight: "75vh" }}>
      <section className="collection-header">
        <div className="container">
          <h1 className="collection-title">About TANIX</h1>
          <p className="collection-desc">
            Notes on how this archive started, how films are scored, and why the
            whole catalogue stays local.
          </p>
        </div>
      </section>

      <section className="container" style={{ padding: "3.5rem var(--gutter) 5.5rem" }}>
        <div className="about-grid">
          <div className="about-essay">
            <p>
              TANIX&apos;s movie recommendations began as a simple notebook: a
              place to keep track of films that genuinely moved, unsettled, or
              surprised me—without letting an algorithm decide what stayed on
              the list.
            </p>
            <p>
              Too many movie sites look identical, bury honest opinions beneath
              engagement bait, and forget films the moment they leave the front
              page. This site borrows its rhythm from printed cinema journals:
              dark ink, aged paper, clear typography, and room for each poster
              to breathe.
            </p>
            <p>
              Every title, rating, synopsis, and personal recommendation is
              stored directly in a local JSON file (`data/movies.json`) on my
              own machine. There is no cloud database subscription, no external
              lock-in, and no tracking. Updates made through the private admin
              desk write straight to disk.
            </p>

            <div style={{ marginTop: "2rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => onNavigate("/top-picks")}
              >
                Explore top picks
              </button>
              <button
                type="button"
                className="btn-outline"
                onClick={() => onNavigate("/hidden-gems")}
              >
                Browse hidden gems
              </button>
            </div>
          </div>

          <aside className="about-aside">
            <h3>How ratings work</h3>
            <ul className="rating-scale-list">
              <li>
                <span style={{ color: "var(--cinema-red)", fontWeight: 600 }}>9.0 – 10</span>
                <span>Essential cinema. Films I revisit and recommend without hesitation.</span>
              </li>
              <li>
                <span style={{ color: "var(--ink-ivory)", fontWeight: 600 }}>8.0 – 8.9</span>
                <span>Memorable craft, distinct voice, easily worth a dedicated evening.</span>
              </li>
              <li>
                <span style={{ color: "var(--ink-ivory)", fontWeight: 600 }}>7.0 – 7.9</span>
                <span>Strong work with minor flaws—still glad I spent time with it.</span>
              </li>
              <li>
                <span style={{ color: "var(--ink-muted)", fontWeight: 600 }}>Below 7</span>
                <span>Logged for completeness when an idea or scene still stands out.</span>
              </li>
            </ul>

            <div
              style={{
                marginTop: "2rem",
                paddingTop: "1.25rem",
                borderTop: "1px solid var(--rule-dark)",
                fontSize: "0.9rem",
                color: "var(--ink-muted)",
              }}
            >
              Currently tracking <strong style={{ color: "var(--ink-ivory)" }}>{movies.length}</strong>{" "}
              films: <strong style={{ color: "var(--ink-ivory)" }}>{watched}</strong> watched,{" "}
              <strong style={{ color: "var(--ink-ivory)" }}>{hiddenGems}</strong> hidden gems, and{" "}
              <strong style={{ color: "var(--ink-ivory)" }}>{topPicks}</strong> top picks.
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
