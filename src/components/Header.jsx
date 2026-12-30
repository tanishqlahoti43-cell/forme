import { useState } from "react";
import { Menu, X, Lock } from "lucide-react";
import { NAV_LINKS } from "../constants.js";

export function Header({ currentPath, onNavigate }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleNav = (path) => {
    setDrawerOpen(false);
    onNavigate(path);
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <button
          type="button"
          className="brand-mark"
          onClick={() => handleNav("/")}
          style={{ background: "transparent", border: 0, padding: 0 }}
          aria-label="TANIX's movie recommendations home"
        >
          <span className="brand-mark-name">
            TANIX<span className="brand-mark-dot">.</span>
          </span>
          <span className="brand-mark-sub">movie recommendations</span>
        </button>

        <nav className="main-nav" aria-label="Primary navigation">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.path === "/"
                ? currentPath === "/"
                : currentPath === item.path ||
                  (item.path === "/movies" && currentPath.startsWith("/genre/"));
            return (
              <button
                key={item.path}
                type="button"
                className={`nav-link${isActive ? " is-active" : ""}`}
                onClick={() => handleNav(item.path)}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className={`admin-nav-btn${currentPath === "/admin" ? " is-active" : ""}`}
            onClick={() => handleNav("/admin")}
          >
            <Lock size={14} strokeWidth={1.75} />
            <span>Admin</span>
          </button>
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={drawerOpen ? "Close menu" : "Open menu"}
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((o) => !o)}
          >
            {drawerOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <div className={`mobile-drawer${drawerOpen ? " is-open" : ""}`}>
        <div className="mobile-drawer-links">
          {NAV_LINKS.map((item) => {
            const isActive =
              item.path === "/" ? currentPath === "/" : currentPath === item.path;
            return (
              <button
                key={item.path}
                type="button"
                className={`nav-link${isActive ? " is-active" : ""}`}
                onClick={() => handleNav(item.path)}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
