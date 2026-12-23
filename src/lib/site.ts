// What every page needs to know about the rest of the site: games, categories and
// how they look. Loaded once by the root route, so cards and menus follow the CMS.
import { getRouteApi } from "@tanstack/react-router";
import type { Category, Game } from "@/lib/cms";

export const CHARACTERS = ["cookie", "dice", "teapot", "card", "cup", "mug"] as const;
export type CharacterName = (typeof CHARACTERS)[number];
export const COLORS = ["yellow", "salmon", "mint", "lilac", "blue"] as const;
export type Color = (typeof COLORS)[number];

/** The picture on a game or category card: a character, the text it holds, and a colour. */
export interface Look {
  character: CharacterName;
  text: string;
  color: Color;
}

const look = (character: CharacterName, text: string, color: Color): Look => ({
  character,
  text,
  color,
});
const LOOKS: Record<string, Look> = {
  "game:would-you-rather": look("card", "A/B", "yellow"),
  "game:ai-game-master": look("teapot", "", "lilac"),
  "game:daily-challenge": look("cup", "", "mint"),
  "game:truth-or-chaos": look("dice", "", "salmon"),
  "game:red-flag-green-flag": look("card", "⚑", "salmon"),
  "game:hot-take-roulette": look("mug", "", "yellow"),
  "game:emoji-movie-decoder": look("card", "▶", "blue"),
  "game:vibe-check": look("cookie", "", "lilac"),
  "game:this-or-that": look("dice", "", "mint"),
  "game:never-have-i-ever": look("cookie", "", "salmon"),
  "game:two-truths-and-a-lie": look("card", "?", "blue"),
  "game:guess-the-decade": look("card", "?", "yellow"),
  "game:paranoia-questions": look("cup", "", "lilac"),
  "game:kiss-marry-kill": look("card", "3", "salmon"),
  "game:finish-the-lyric": look("card", "♪", "mint"),
  "game:most-likely-to": look("teapot", "", "blue"),
  "game:memory-match": look("card", "★", "blue"),
  "game:word-scramble": look("card", "Aa", "yellow"),
};

type LookRow = { title: string; subtitle: string; cta_label: string };

/** The saved picture, or the one that comes with the design. */
export function resolveLook(key: string, saved?: LookRow): Look {
  const base = LOOKS[key] ?? {
    character: CHARACTERS[hash(key) % CHARACTERS.length],
    text: "",
    color: COLORS[hash(key) % COLORS.length],
  };
  if (!saved) return base;
  return {
    character: CHARACTERS.find((c) => c === saved.title) ?? base.character,
    text: saved.subtitle,
    color: COLORS.find((c) => c === saved.cta_label) ?? base.color,
  };
}

function hash(text: string): number {
  return [...text].reduce((total, letter) => (total * 31 + letter.charCodeAt(0)) >>> 0, 7);
}

export type CupSize = "Espresso" | "Cappuccino" | "Long brunch";
export const CUP_SIZES: CupSize[] = ["Espresso", "Cappuccino", "Long brunch"];

/** Sorts a game by its time to play ("30 sec", "2 min", "10 min+"). */
export function cupSize(time: string): CupSize {
  const minutes = Math.max(0, ...(time.match(/\d+/g) ?? []).map(Number));
  if (time.includes("+") || (!/sec/.test(time) && minutes >= 10)) return "Long brunch";
  return /sec/.test(time) || minutes <= 1 ? "Espresso" : "Cappuccino";
}

export interface SiteIndex {
  games: Game[];
  categories: Category[];
  /** Ids of the games in each category, by category id. */
  members: Record<string, string[]>;
  looks: Record<string, LookRow>;
  /** Number of players ("2+ players"), by page key of the game. */
  players: Record<string, string>;
  /** Alt text of cover images, by page key. */
  alts: Record<string, string>;
  /** The page at /privacy-policy is published. */
  hasPrivacyPolicy: boolean;
}

export function useSite() {
  const data: SiteIndex | undefined = getRouteApi("__root__").useLoaderData()?.site;
  const games = data?.games ?? [];
  const categories = data?.categories ?? [];
  return {
    games,
    categories,
    hasPrivacyPolicy: data?.hasPrivacyPolicy ?? false,
    look: (key: string) => resolveLook(key, data?.looks[key]),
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
