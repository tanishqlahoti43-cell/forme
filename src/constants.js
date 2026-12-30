export const MAIN_GENRES = [
  "Action",
  "Comedy",
  "Drama",
  "Hidden Gems",
  "Thriller",
  "Horror",
  "Romance",
  "Science Fiction",
  "Fantasy",
  "Crime & Mystery",
  "Adventure",
];

export const INDUSTRIES = ["Bollywood", "Hollywood", "World Cinema"];

export const GENRE_SLUGS = {
  "Action": "action",
  "Comedy": "comedy",
  "Drama": "drama",
  "Hidden Gems": "hidden-gems",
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
  "Hidden Gems": "Underseen discoveries, cult favourites, and less-discussed films chosen for craft rather than popularity.",
  "Thriller": "Sustained tension built from atmosphere, uncertainty, and consequence.",
  "Horror": "Dread that lingers long after the credits—atmosphere over cheap shocks.",
  "Romance": "Restraint, longing, and the small gestures that define connection.",
  "Science Fiction": "Big ideas rooted in texture, loneliness, and human curiosity.",
  "Fantasy": "Tactile mythmaking and invented worlds grounded in emotional truth.",
  "Crime & Mystery": "Investigations, moral gray zones, and secrets buried in plain sight.",
  "Adventure": "Journeys shaped by scale, discovery, and unforgettable landscapes.",
};

export const COLLECTIONS = [
  {
    slug: "underrated-gems",
    label: "Underrated Gems",
    description: "Overlooked, cult, independent, and lesser-discussed Bollywood and Hollywood films across ten genres.",
    style: "default",
  },
  {
    slug: "popular-masterpieces",
    label: "Popular Masterpieces",
    description: "Iconic, widely celebrated cornerstones of Indian, Hollywood, and world cinema.",
    style: "masterpieces",
  },
  {
    slug: "cult-classics",
    label: "Cult Classics",
    description: "Unconventional, obsessive, and fiercely loved films with lasting underground devotion.",
    style: "cult",
  },
  {
    slug: "arthouse-cinema",
    label: "Arthouse Cinema",
    description: "Minimalist framing, bold authorship, and poetic storytelling built for the attentive viewer.",
    style: "arthouse",
  },
  {
    slug: "world-cinema",
    label: "World Cinema",
    description: "Essential films across languages, borders, and filmmaking traditions.",
    style: "world",
  },
  {
    slug: "modern-hidden-gems",
    label: "Modern Hidden Gems",
    description: "Contemporary discoveries for viewers already fluent in mainstream releases.",
    style: "modern",
  },
  {
    slug: "psychological-cinema",
    label: "Psychological Cinema",
    description: "Paranoia, obsession, identity, and fractured inner worlds.",
    style: "cult",
  },
  {
    slug: "slow-cinema",
    label: "Slow Cinema",
    description: "Unhurried rhythm, long takes, and quiet observation that rewards patience.",
    style: "arthouse",
  },
  {
    slug: "mind-bending",
    label: "Mind-Bending Movies",
    description: "Time loops, unreliable memory, parallel realities, and puzzle-box narratives.",
    style: "cult",
  },
  {
    slug: "all-time-classics",
    label: "All-Time Classics",
    description: "Enduring landmarks that shaped generations of filmmaking.",
    style: "masterpieces",
  },
];

export const SLUG_TO_COLLECTION = Object.fromEntries(
  COLLECTIONS.map((c) => [c.slug, c])
);

export const NAV_LINKS = [
  { label: "Home", path: "/" },
  { label: "All Movies", path: "/movies" },
  { label: "Hidden Gems", path: "/genre/hidden-gems" },
  { label: "Watched", path: "/watched" },
  { label: "Bollywood", path: "/bollywood" },
  { label: "Hollywood", path: "/hollywood" },
  { label: "Masterpieces", path: "/collection/popular-masterpieces" },
  { label: "Cult & Arthouse", path: "/collection/cult-classics" },
  { label: "World Cinema", path: "/collection/world-cinema" },
  { label: "About", path: "/about" },
];

export function formatRuntime(minutes) {
  if (!minutes || Number.isNaN(Number(minutes))) return null;
  const m = Number(minutes);
  const h = Math.floor(m / 60);
  const rem = m % 60;
  return h > 0 ? `${h}h ${rem}m` : `${rem}m`;
}
