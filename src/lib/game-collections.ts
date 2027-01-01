export const FEATURED_GAME_SLUGS = [
  "would-you-rather", "never-have-i-ever", "most-likely-to",
  "truth-or-chaos", "red-flag-green-flag", "emoji-movie-decoder",
];
export const TRENDING_GAME_SLUGS = [
  "memory-match", "daily-challenge", "hot-take-roulette",
  "vibe-check", "this-or-that", "two-truths-and-a-lie",
];
// Most-visited public game pages, December 12–19, 2026. Editable in footer sections.
export const POPULAR_GAME_SLUGS = [
  "daily-challenge", "would-you-rather", "two-truths-and-a-lie",
  "guess-the-decade", "hot-take-roulette", "this-or-that",
];

type ListedGame = { slug: string; published: boolean };

export function selectGames<T extends ListedGame>(
  games: T[], selection: string | undefined, defaults: string[], excluded: string[] = [],
): T[] {
  const available = new Map(games.filter((g) => g.published).map((g) => [g.slug, g]));
  const preferred = selection?.trim() ? selection.trim().split(/[\s,]+/) : defaults;
  // Games chosen by hand always show; only the automatic ones avoid repeating another list.
  const chosen = new Set(selection?.trim() ? preferred : []);
  const skip = new Set(excluded.filter((slug) => !chosen.has(slug)));
  const used = new Set<string>();
  const picked: T[] = [];
  for (const slug of [...preferred, ...defaults, ...available.keys()]) {
    const game = available.get(slug);
    if (game && !used.has(slug) && !skip.has(slug)) {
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

/** The break planner: a line-up of games for each length of break. */
export const BREAK_PLANS = [
  {
    slot: "plan-1",
    minutes: 1,
    title: "Espresso · 1 min",
    subtitle: "A sip, not a cup. Two tiny games before your coffee cools.",
    body: "daily-challenge vibe-check",
  },
  {
    slot: "plan-5",
    minutes: 5,
    title: "Cappuccino · 5 min",
    subtitle: "Enough for a cappuccino and three quick games. We'll line them up for you.",
    body: "would-you-rather guess-the-decade vibe-check",
  },
  {
    slot: "plan-15",
    minutes: 15,
    title: "Long brunch · 15 min",
    subtitle: "A long brunch. Three rounds to share with whoever is at the table.",
    body: "most-likely-to hot-take-roulette two-truths-and-a-lie",
  },
];

export function pickGames<T extends { slug: string }>(games: T[], selection: string): T[] {
  return selection.split(/[\s,]+/).flatMap((slug) => games.filter((g) => g.slug === slug));
}
