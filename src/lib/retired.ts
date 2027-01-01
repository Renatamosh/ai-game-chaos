// Addresses that moved or were taken off the site. The site, the CMS and its redirects all ask
// this file, so an old address always leads straight to the page that replaced it.

/** Rows that may still be in the database. The fetchers in cms.ts skip them. */
export const RETIRED_GAMES = ["ai-game-master"];
export const RETIRED_CATEGORIES = ["ai"];
export const RETIRED_GUIDES = [
  "how-ai-game-master-works",
  // Merged into the page on the same subject.
  "best-would-you-rather-questions",
  "play-without-download",
];

/** Categories whose address ending changed: old, new. The database may hold either. */
export const RENAMED_CATEGORIES: Record<string, string> = {
  "games-for-one": "games-to-play-by-yourself",
};

const AI = "/blog/ai-entertainment-future";
const BROWSER = "/blog/why-browser-games-are-back";

/** Old addresses with a page of their own to go to. */
export const RETIRED_PATHS: Record<string, string> = {
  "/games/ai-game-master": AI,
  "/categories": "/games",
  "/categories/ai": AI,
  "/categories/party": "/party-games",
  "/categories/multiplayer": "/party-games",
  "/categories/brain": "/brain-games",
  "/categories/question-games": "/question-games",
  "/categories/couples-games": "/couples-games",
  "/categories/party-games": "/party-games",
  "/categories/icebreaker-games": "/icebreaker-games",
  "/categories/trivia-games": "/trivia-games",
  "/categories/personality-quizzes": "/personality-quizzes",
  "/categories/brain-games": "/brain-games",
  "/categories/games-for-one": "/games-to-play-by-yourself",
  "/games-for-one": "/games-to-play-by-yourself",
  "/clusters": "/blog",
  "/clusters/party-games": "/party-games",
  "/clusters/browser-games": BROWSER,
  "/clusters/ai-games": AI,
  "/clusters/daily-challenges": "/blog/daily-game-habit",
  "/clusters/ai-games/how-ai-game-master-works": AI,
  "/clusters/party-games/best-would-you-rather-questions": "/games/would-you-rather",
  "/clusters/browser-games/play-without-download": BROWSER,
  "/clusters/party-games/how-to-host-online-party-games": "/blog/how-to-host-online-party-games",
  "/clusters/party-games/group-icebreakers-online": "/blog/group-icebreakers-online",
  "/clusters/browser-games/best-mobile-browser-games": "/blog/best-mobile-browser-games",
  "/clusters/browser-games/quick-5-minute-games": "/blog/quick-5-minute-games",
  "/clusters/ai-games/best-ai-story-generators": "/blog/best-ai-story-generators",
  "/clusters/ai-games/prompt-tips-for-ai-adventures": "/blog/prompt-tips-for-ai-adventures",
  "/clusters/daily-challenges/daily-game-habit": "/blog/daily-game-habit",
  "/clusters/daily-challenges/reaction-time-training": "/blog/reaction-time-training",
  "/clusters/daily-challenges/streaks-and-focus": "/blog/streaks-and-focus",
};

/** Other addresses that people, or Google, still ask for and that never had a page of their own. */
export const OLD_PATHS: Record<string, string> = {
  "/home": "/",
  "/index.html": "/",
  "/blog/$slug": "/blog",
};

/** Where an address lives now. An address that did not move comes back as it is. */
export function currentPath(path: string): string {
  if (Object.hasOwn(RETIRED_PATHS, path)) return RETIRED_PATHS[path];
  const category = path.match(/^\/categories\/([a-z0-9-]+)$/);
  if (category) return `/${category[1]}`;
  const guide = path.match(/^\/clusters\/[a-z0-9-]+\/([a-z0-9-]+)$/);
  return guide ? `/blog/${guide[1]}` : path;
}

export const withoutRetired = <T extends { slug: string }>(
  rows: T[] | null | undefined,
  retired: string[],
): T[] => (rows ?? []).filter((r) => !retired.includes(r.slug));
