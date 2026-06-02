export interface GameMeta {
  slug: string;
  title: string;
  tagline: string;
  description: string;
  category: "Party" | "AI" | "Brain" | "Multiplayer";
  time: string;
  emoji: string;
  keywords: string[];
}

export const GAMES: GameMeta[] = [
  {
    slug: "would-you-rather",
    title: "Would You Rather Infinite",
    tagline: "Endless dilemmas. Impossible choices.",
    description:
      "Vote on AI-style dilemmas and see how the world split. Funny, extreme, moral, weird — pick your poison.",
    category: "Party",
    time: "1 min / round",
    emoji: "🤔",
    keywords: ["would you rather game online", "dilemma generator", "party games online"],
  },
  {
    slug: "ai-game-master",
    title: "AI Game Master",
    tagline: "Choose-your-own chaos, narrated by AI.",
    description:
      "Pick a scenario — zombie apocalypse, office drama, space mission — and let the AI write your story turn by turn.",
    category: "AI",
    time: "5–10 min",
    emoji: "🎲",
    keywords: ["AI text adventure game", "interactive story game", "AI story generator"],
  },
  {
    slug: "daily-challenge",
    title: "Daily Challenge Arena",
    tagline: "One new mini-game. Every single day.",
    description:
      "A rotating reaction puzzle with streaks, global stats, and a shareable result card. Come back tomorrow.",
    category: "Brain",
    time: "30 sec",
    emoji: "⚡",
    keywords: ["daily browser games", "online challenge games", "reaction game"],
  },
  {
    slug: "truth-or-chaos",
    title: "Truth or Chaos",
    tagline: "Truth or dare, dialled to 11.",
    description:
      "Pass-and-play with friends. Pick your chaos level — mild, spicy, or unhinged — and let the prompts fly.",
    category: "Multiplayer",
    time: "10 min+",
    emoji: "🔥",
    keywords: ["party truth or dare online", "random dare generator", "party games online"],
  },
];

export function getGame(slug: string): GameMeta | undefined {
  return GAMES.find((g) => g.slug === slug);
}

export function otherGames(slug: string, n = 3): GameMeta[] {
  return GAMES.filter((g) => g.slug !== slug).slice(0, n);
}
