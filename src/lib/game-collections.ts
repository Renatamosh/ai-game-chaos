export const FEATURED_GAME_SLUGS = [
  "would-you-rather", "never-have-i-ever", "most-likely-to",
  "truth-or-chaos", "red-flag-green-flag", "emoji-movie-decoder",
];
export const TRENDING_GAME_SLUGS = [
  "ai-game-master", "daily-challenge", "hot-take-roulette",
  "vibe-check", "this-or-that", "two-truths-and-a-lie",
];
// Most-visited public game pages, December 12–19, 2026. Editable in footer sections.
export const POPULAR_GAME_SLUGS = [
  "daily-challenge", "would-you-rather", "ai-game-master",
  "guess-the-decade", "hot-take-roulette", "this-or-that",
];

type ListedGame = { slug: string; published: boolean };

export function selectGames<T extends ListedGame>(
  games: T[], selection: string | undefined, defaults: string[], excluded: string[] = [],
): T[] {
  const available = new Map(games.filter((g) => g.published).map((g) => [g.slug, g]));
  const preferred = selection?.trim() ? selection.trim().split(/[\s,]+/) : defaults;
  const used = new Set(excluded);
  const picked: T[] = [];
  for (const slug of [...preferred, ...defaults, ...available.keys()]) {
    const game = available.get(slug);
    if (game && !used.has(slug)) {
      picked.push(game);
      used.add(slug);
    }
    if (picked.length === 6) break;
  }
  return picked;
}

export function homeGameCollections<T extends ListedGame>(games: T[], featuredSelection?: string, trendingSelection?: string) {
  const featured = selectGames(games, featuredSelection, FEATURED_GAME_SLUGS);
  const trending = selectGames(games, trendingSelection, TRENDING_GAME_SLUGS, featured.map((g) => g.slug));
  return { featured, trending };
}