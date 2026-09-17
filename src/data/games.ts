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
  {
    slug: "red-flag-green-flag",
    title: "Red Flag or Green Flag",
    tagline: "Swipe-judge dating, friendship & roommate chaos.",
    description:
      "We show you a behaviour. You decide: red flag or green flag. See how your radar compares to everyone else.",
    category: "Party",
    time: "2 min",
    emoji: "🚩",
    keywords: ["red flag green flag game online", "dating red flags quiz", "swipe judgement game"],
  },
  {
    slug: "hot-take-roulette",
    title: "Hot Take Roulette",
    tagline: "Spicy opinions. Agree or recoil.",
    description:
      "Random spicy takes about food, internet, life and relationships. Tap agree or recoil and see the global split.",
    category: "Party",
    time: "2 min",
    emoji: "🌶️",
    keywords: ["hot take generator", "unpopular opinions quiz", "spicy opinion game online"],
  },
  {
    slug: "emoji-movie-decoder",
    title: "Emoji Movie Decoder",
    tagline: "Guess the movie from the emoji.",
    description:
      "Decode a string of emoji into the movie it represents. 10 rounds, multiple choice, streaks, no signup.",
    category: "Brain",
    time: "3 min",
    emoji: "🎬",
    keywords: ["emoji movie quiz", "guess the movie from emojis", "emoji puzzle game online"],
  },
  {
    slug: "vibe-check",
    title: "Vibe Check Quiz",
    tagline: "Answer 6 questions. Get your vibe.",
    description:
      "A 6-question quiz that diagnoses your exact vibe — from feral gremlin to cottagecore oracle. Share your result.",
    category: "Party",
    time: "1 min",
    emoji: "✨",
    keywords: ["vibe check quiz online", "what is my vibe quiz", "aesthetic personality quiz"],
  },
  {
    slug: "this-or-that",
    title: "This or That",
    tagline: "Two options. One tap. Endless.",
    description:
      "The classic 'this or that' game online — tap your pick and see how the world split. Food, life, chaos rounds.",
    category: "Party",
    time: "2 min",
    emoji: "🅰️",
    keywords: ["this or that questions online", "this or that game", "would you rather alternative"],
  },
  {
    slug: "never-have-i-ever",
    title: "Never Have I Ever",
    tagline: "Ten fingers. Countless secrets.",
    description:
      "A free never have I ever online generator with mild, spicy and unhinged rounds. No signup, no download.",
    category: "Party",
    time: "5 min+",
    emoji: "🖐️",
    keywords: ["never have i ever online", "never have i ever generator", "party question game"],
  },
  {
    slug: "two-truths-and-a-lie",
    title: "Two Truths and a Lie",
    tagline: "Spot the fib. Feel smug.",
    description:
      "A two truths and a lie generator with wild trivia — pick the lie, learn the reveal, keep the streak going.",
    category: "Brain",
    time: "3 min",
    emoji: "🤥",
    keywords: ["two truths and a lie generator", "two truths and a lie game online", "trivia lie game"],
  },
  {
    slug: "guess-the-decade",
    title: "Guess the Decade",
    tagline: "Three clues. Which decade?",
    description:
      "We give you three pop-culture clues, you pick the decade. Nostalgia trivia, streak-based, deceptively hard.",
    category: "Brain",
    time: "3 min",
    emoji: "📻",
    keywords: ["guess the decade game", "decade trivia online", "pop culture quiz online"],
  },
  {
    slug: "paranoia-questions",
    title: "Paranoia Questions",
    tagline: "Whisper. Point. Panic.",
    description:
      "A free paranoia game questions generator with mild, spicy and unhinged modes. Whisper, answer, flip the coin.",
    category: "Party",
    time: "10 min+",
    emoji: "👀",
    keywords: ["paranoia game questions", "paranoia questions generator", "paranoia party game online"],
  },
  {
    slug: "kiss-marry-kill",
    title: "Kiss, Marry, Kill",
    tagline: "Three things. Three fates.",
    description:
      "The kiss marry kill game online with random trios of everyday things. Assign all three roles, no dodging.",
    category: "Party",
    time: "2 min",
    emoji: "💋",
    keywords: ["kiss marry kill game", "kiss marry kill generator", "kiss marry kill online"],
  },
  {
    slug: "finish-the-lyric",
    title: "Finish the Lyric",
    tagline: "One word missing. Don't choke.",
    description:
      "A free finish the lyric game — fill in the missing word from famous lines and build the longest streak.",
    category: "Brain",
    time: "3 min",
    emoji: "🎤",
    keywords: ["finish the lyric game", "finish the lyrics quiz online", "music lyric quiz"],
  },
  {
    slug: "most-likely-to",
    title: "Most Likely To",
    tagline: "Read it. Point at someone.",
    description:
      "Play Most Likely To online free — endless who's-most-likely prompts for groups, no cards and no signup.",
    category: "Party",
    time: "5 min+",
    emoji: "👉",
    keywords: ["most likely to game online", "most likely to questions", "who is most likely to game"],
  },
];

export function getGame(slug: string): GameMeta | undefined {
  return GAMES.find((g) => g.slug === slug);
}

export function otherGames(slug: string, n = 3): GameMeta[] {
  return GAMES.filter((g) => g.slug !== slug).slice(0, n);
}
