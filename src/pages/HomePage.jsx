import { useEffect, useRef } from "react";
import { Scene } from "../components/Scene.jsx";

export function HomePage({ movies, onNavigate, onSelectMovie }) {
  const wrapRef = useRef(null);

  useEffect(() => {
    const pushMoviesToFrame = () => {
      const iframe = wrapRef.current?.querySelector("iframe");
      if (iframe?.contentWindow) {
        iframe.contentWindow.postMessage({ type: "tanix:movies", movies }, "*");
      }
    };

    const handleMessage = (e) => {
      if (!e.data || typeof e.data !== "object") return;
      if (e.data.type === "tanix:ready") {
        pushMoviesToFrame();
      } else if (e.data.type === "tanix:navigate" && typeof e.data.path === "string") {
        onNavigate(e.data.path);
      } else if (e.data.type === "tanix:open-movie" && typeof e.data.id === "string") {
        const match = movies.find((m) => m.id === e.data.id);
        if (match) onSelectMovie(match);
      }
    };

    window.addEventListener("message", handleMessage);
    // Also attempt pushing immediately and after a short tick in case the iframe loaded first
    pushMoviesToFrame();
    const timer = setTimeout(pushMoviesToFrame, 600);

    return () => {
      window.removeEventListener("message", handleMessage);
      clearTimeout(timer);
    };
  }, [movies, onNavigate, onSelectMovie]);

  return (
    <div ref={wrapRef} className="kage-full-shell">
      <Scene />
    </div>
  );
}
