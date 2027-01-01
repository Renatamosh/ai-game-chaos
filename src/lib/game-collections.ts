// Which games the homepage suggests, until other ones are picked in the CMS.

/** "Who is playing?" on the homepage: the buttons, and the games each one suggests. */
export const PLAYER_GROUPS = [
  {
    id: "one",
    slot: "group-one",
    label: "Just me",
    games: "word-scramble daily-challenge memory-match vibe-check",
  },
  {
    id: "two",
    slot: "group-two",
    label: "Two of us",
    games: "would-you-rather red-flag-green-flag this-or-that",
  },
  {
    id: "few",
    slot: "group-few",
    label: "Friends",
    games: "most-likely-to never-have-i-ever truth-or-chaos paranoia-questions",
  },
  {
    id: "team",
    slot: "group-team",
    label: "My team",
    games: "two-truths-and-a-lie this-or-that guess-the-decade",
  },
] as const;
export type GroupId = (typeof PLAYER_GROUPS)[number]["id"];

export const POPULAR_GAMES =
  "daily-challenge would-you-rather two-truths-and-a-lie guess-the-decade";

/** The published games named in a list like "would-you-rather, vibe-check", in that order. */
export function pickGames<T extends { slug: string }>(games: T[], selection: string): T[] {
  return [...new Set(selection.split(/[\s,]+/))].flatMap((slug) =>
    games.filter((g) => g.slug === slug),
  );
}
