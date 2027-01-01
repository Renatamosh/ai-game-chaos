// The drawn posters of the games and the pictures and colours of the categories.
const files = (found: Record<string, string>) =>
  Object.fromEntries(
    Object.entries(found).map(([path, url]) => [path.replace(/^.*\/|\.svg$/g, ""), url]),
  );
const POSTERS = files(
  import.meta.glob<string>("../assets/posters/*.svg", {
    eager: true,
    query: "?url&no-inline",
    import: "default",
  }),
);
const PICTURES = files(
  import.meta.glob<string>("../assets/categories/*.svg", {
    eager: true,
    query: "?url&no-inline",
    import: "default",
  }),
);

export const poster = (slug: string): string | undefined => POSTERS[slug];
export const categoryPicture = (slug: string): string =>
  PICTURES[slug] ?? PICTURES["question-games"];

const COLORS: Record<string, string> = {
  "question-games": "#ffc2a8",
  "couples-games": "#f9bfd3",
  "party-games": "#ffdc7a",
  "icebreaker-games": "#a9dcfa",
  "trivia-games": "#bfeccf",
  "personality-quizzes": "#d8cbff",
  "brain-games": "#ffb9ad",
  "games-to-play-by-yourself": "#c5dcff",
};
export const categoryColor = (slug: string | undefined): string =>
  COLORS[slug ?? ""] ?? COLORS["question-games"];

/** Each name on a poster is set in the lettering that goes with its picture. */
const LETTERING: Record<string, string> = {
  "most-likely-to": "poster-tall",
  "daily-challenge": "poster-tall",
  "this-or-that": "poster-tall",
  "red-flag-green-flag": "poster-tall",
  "emoji-movie-decoder": "poster-tall",
  "memory-match": "poster-tall",
  "would-you-rather": "poster-serif",
  "paranoia-questions": "poster-serif",
  "kiss-marry-kill": "poster-serif",
  "two-truths-and-a-lie": "poster-serif",
  "hot-take-roulette": "poster-wide",
  "truth-or-chaos": "poster-wide",
  "never-have-i-ever": "poster-wide",
  "finish-the-lyric": "poster-wide",
  "word-scramble": "poster-wide",
};
export const lettering = (slug: string): string => LETTERING[slug] ?? "poster-plain";
