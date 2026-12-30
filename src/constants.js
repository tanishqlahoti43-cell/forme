export const MAIN_GENRES = [
  "Action",
  "Comedy",
  "Drama",
  "Thriller",
  "Horror",
  "Romance",
  "Science Fiction",
  "Fantasy",
  "Crime & Mystery",
  "Adventure",
];

export const GENRE_SLUGS = {
  "Action": "action",
  "Comedy": "comedy",
  "Drama": "drama",
  "Thriller": "thriller",
  "Horror": "horror",
  "Romance": "romance",
  "Science Fiction": "science-fiction",
  "Fantasy": "fantasy",
  "Crime & Mystery": "crime-mystery",
  "Adventure": "adventure",
};

export const SLUG_TO_GENRE = Object.fromEntries(
  Object.entries(GENRE_SLUGS).map(([name, slug]) => [slug, name])
);

export const GENRE_DESCRIPTIONS = {
  "Action": "Kinetic staging, physical stakes, and craft that keeps every frame readable in motion.",
  "Comedy": "Dry wit, sharp timing, and satire that leaves a real human mark after the laugh.",
  "Drama": "Character studies carried by silence, performance, and moral weight.",
  "Thriller": "Sustained tension built from atmosphere, uncertainty, and consequence.",
  "Horror": "Dread that lingers long after the credits—atmosphere over cheap shocks.",
  "Romance": "Restraint, longing, and the small gestures that define connection.",
  "Science Fiction": "Big ideas rooted in texture, loneliness, and human curiosity.",
  "Fantasy": "Tactile mythmaking and invented worlds grounded in emotional truth.",
  "Crime & Mystery": "Investigations, moral gray zones, and secrets buried in plain sight.",
  "Adventure": "Journeys shaped by scale, discovery, and unforgettable landscapes.",
};

export const NAV_LINKS = [
  { label: "Home", path: "/" },
  { label: "All Movies", path: "/movies" },
  { label: "Watched", path: "/watched" },
  { label: "Recommendations", path: "/recommendations" },
  { label: "Hidden Gems", path: "/hidden-gems" },
  { label: "Top Picks", path: "/top-picks" },
  { label: "About TANIX", path: "/about" },
];

export function formatRuntime(minutes) {
  if (!minutes || Number.isNaN(Number(minutes))) return null;
  const m = Number(minutes);
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return h > 0 ? `${h}h ${rem}m` : `${rem}m`;
}
