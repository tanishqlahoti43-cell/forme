import { MAIN_GENRES, GENRE_SLUGS, COLLECTIONS } from "../constants.js";

export function Footer({ onNavigate, movieCount }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div
          className="footer-grid"
          style={{ gridTemplateColumns: "minmax(0, 1.2fr) repeat(2, minmax(0, 1fr))" }}
        >
          <div>
            <p className="footer-brand">
              TANIX&apos;s movie recommendations
              <span style={{ color: "var(--cinema-red)" }}>.</span>
            </p>
            <p className="footer-note">
              An independent personal film archive spanning Bollywood, Hollywood,
              and World Cinema. Verified IMDb ratings and posters stored locally
              in a plain JSON file.
            </p>
            <div style={{ display: "flex", gap: "1rem", marginTop: "1.1rem", flexWrap: "wrap", fontSize: "0.85rem" }}>
              <button type="button" onClick={() => onNavigate("/bollywood")} style={{ background: "transparent", border: 0, color: "var(--ink-ivory)", padding: 0 }}>Bollywood</button>
              <button type="button" onClick={() => onNavigate("/hollywood")} style={{ background: "transparent", border: 0, color: "var(--ink-ivory)", padding: 0 }}>Hollywood</button>
              <button type="button" onClick={() => onNavigate("/collection/world-cinema")} style={{ background: "transparent", border: 0, color: "var(--ink-ivory)", padding: 0 }}>World Cinema</button>
              <button type="button" onClick={() => onNavigate("/admin")} style={{ background: "transparent", border: 0, color: "var(--cinema-red)", padding: 0 }}>Admin</button>
            </div>
          </div>

          <div className="footer-col">
            <h4>Collections</h4>
            <ul
              className="footer-links"
              style={{ gridTemplateColumns: "1fr 1fr", columnGap: "1.25rem" }}
            >
              {COLLECTIONS.map((col) => (
                <li key={col.slug}>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/collection/${col.slug}`)}
                  >
                    {col.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h4>Genres</h4>
            <ul
              className="footer-links"
              style={{ gridTemplateColumns: "1fr 1fr", columnGap: "1.25rem" }}
            >
              {MAIN_GENRES.map((genre) => (
                <li key={genre}>
                  <button
                    type="button"
                    onClick={() => onNavigate(`/genre/${GENRE_SLUGS[genre]}`)}
                  >
                    {genre}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{movieCount} unique films catalogued locally</span>
          <span>TANIX Film Journal · IMDb Verified Ratings</span>
        </div>
      </div>
    </footer>
  );
}
