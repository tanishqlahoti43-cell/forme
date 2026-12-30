import { MAIN_GENRES, GENRE_SLUGS, NAV_LINKS } from "../constants.js";

export function Footer({ onNavigate, movieCount }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="footer-brand">
              TANIX&apos;s movie recommendations
              <span style={{ color: "var(--cinema-red)" }}>.</span>
            </p>
            <p className="footer-note">
              An independent personal film archive and recommendation journal. Every
              title, rating, and viewing note lives locally in a plain JSON file with
              no external database.
            </p>
          </div>

          <div className="footer-col">
            <h4>Sections</h4>
            <ul className="footer-links">
              {NAV_LINKS.map((item) => (
                <li key={item.path}>
                  <button type="button" onClick={() => onNavigate(item.path)}>
                    {item.label}
                  </button>
                </li>
              ))}
              <li>
                <button type="button" onClick={() => onNavigate("/admin")}>
                  Admin Dashboard
                </button>
              </li>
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
          <span>{movieCount} films catalogued locally</span>
          <span>TANIX Film Journal · Geist &amp; Newsreader</span>
        </div>
      </div>
    </footer>
  );
}
