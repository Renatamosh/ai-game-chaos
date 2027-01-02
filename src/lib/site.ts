// What every page needs to know about the rest of the site: games and categories.
// Loaded once by the root route, so cards and menus follow the CMS.
import { getRouteApi } from "@tanstack/react-router";
import type { Category, Game } from "@/lib/cms";

export type GameLength = "Up to 1 min" | "2 to 5 min" | "10 min or more";
export const GAME_LENGTHS: GameLength[] = ["Up to 1 min", "2 to 5 min", "10 min or more"];

/** Sorts a game by its time to play ("30 sec", "2 min", "10 min+"). */
export function gameLength(time: string): GameLength {
  const minutes = Math.max(0, ...(time.match(/\d+/g) ?? []).map(Number));
  if (!/sec/.test(time) && minutes >= 10) return "10 min or more";
  return /sec/.test(time) || minutes <= 1 ? "Up to 1 min" : "2 to 5 min";
}

/** In the footer of every page, named after what people search for. */
export const FOOTER_ARTICLES: [name: string, slug: string][] = [
  ["Icebreaker questions for work", "icebreaker-questions-for-work"],
  ["Questions for couples", "would-you-rather-questions-for-couples"],
  ["Two truths and a lie ideas", "two-truths-and-a-lie-ideas"],
  ["Best online party games", "best-party-games-online"],
  ["Games to play at work", "games-to-play-at-work"],
];

/** The last line of every page. */
export const LEGAL_PAGES = [
  { name: "Contact us", slug: "contact" },
  { name: "Privacy policy", slug: "privacy-policy" },
  { name: "Terms and conditions", slug: "terms-and-conditions" },
];

export interface SiteIndex {
  games: Game[];
  categories: Category[];
  /** Ids of the games in each category, by category id. */
  members: Record<string, string[]>;
  /** Number of players ("2+ players"), by page key of the game. */
  players: Record<string, string>;
  /** Alt text of cover images, by page key. */
  alts: Record<string, string>;
  /** The articles of FOOTER_ARTICLES that are published, by address ending. */
  reading: string[];
  /** The pages of LEGAL_PAGES that are published. */
  legal: { name: string; slug: string }[];
}

export function useSite() {
  const data: SiteIndex | undefined = getRouteApi("__root__").useLoaderData()?.site;
  const games = data?.games ?? [];
  const categories = data?.categories ?? [];
  return {
    games,
    categories,
    reading: data?.reading ?? [],
    legal: data?.legal ?? [],
    hasPrivacyPolicy: data?.legal.some((p) => p.slug === "privacy-policy") ?? false,
    alt: (key: string, fallback: string) => data?.alts[key] || fallback,
    players: (game: Game) => data?.players[`game:${game.slug}`] ?? "",
    gamesIn: (category: Category) => {
      const ids = data?.members[category.id] ?? [];
      return games.filter((g) => ids.includes(g.id));
    },
    categoriesOf: (game: Game) => categories.filter((c) => data?.members[c.id]?.includes(game.id)),
  };
}

const DATE = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});
export const longDate = (date: string) => DATE.format(new Date(date));
