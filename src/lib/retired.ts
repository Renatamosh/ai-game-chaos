// Pages that were taken off the site. Their rows may still be in the database, so the fetchers
// in cms.ts skip them and missingPage() sends their old addresses on.
export const RETIRED_GAMES = ["ai-game-master"];
export const RETIRED_CATEGORIES = ["ai"];
export const RETIRED_GUIDES = ["how-ai-game-master-works"];

export const RETIRED_PATHS: Record<string, string> = {
  "/games/ai-game-master": "/clusters/ai-games",
  "/categories/ai": "/clusters/ai-games",
  "/clusters/ai-games/how-ai-game-master-works": "/clusters/ai-games",
};

/** Other addresses that people, or Google, still ask for and that never had a page of their own. */
export const OLD_PATHS: Record<string, string> = {
  "/home": "/",
  "/index.html": "/",
  "/categories": "/games",
  "/clusters": "/blog",
  "/blog/$slug": "/blog",
};

export const withoutRetired = <T extends { slug: string }>(
  rows: T[] | null | undefined,
  retired: string[],
): T[] => (rows ?? []).filter((r) => !retired.includes(r.slug));
