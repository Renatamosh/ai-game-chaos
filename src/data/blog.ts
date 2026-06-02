export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  category: "strategy" | "fun-dilemmas" | "culture";
  readTime: string;
  date: string;
}

export const POSTS: BlogPost[] = [
  {
    slug: "why-browser-games-are-back",
    title: "Why Browser Games Are Back (And Better Than Ever)",
    description:
      "A decade after Flash died, browser games are having a renaissance. Here's what changed — and why it matters.",
    category: "culture",
    readTime: "7 min read",
    date: "2026-05-12",
  },
  {
    slug: "best-party-games-online",
    title: "The 9 Best Online Party Games You Can Play in a Browser Tab",
    description:
      "From dilemmas to dares to daily challenges — the party games that actually work without a download.",
    category: "fun-dilemmas",
    readTime: "9 min read",
    date: "2026-05-20",
  },
  {
    slug: "ai-entertainment-future",
    title: "AI Entertainment Is About to Get Weird (In a Good Way)",
    description:
      "Generative AI is unlocking a new kind of replayable, personal entertainment. Here's where it's heading.",
    category: "strategy",
    readTime: "11 min read",
    date: "2026-05-28",
  },
  {
    slug: "strategy",
    title: "How To Actually Win at Would You Rather (Yes, Really)",
    description:
      "Game theory, group dynamics, and the unwritten rules of dilemma games. A pocket strategy guide.",
    category: "strategy",
    readTime: "6 min read",
    date: "2026-04-30",
  },
  {
    slug: "fun-dilemmas",
    title: "50 Fun Would You Rather Dilemmas That Always Start a Fight",
    description:
      "Hand-picked dilemmas — funny, moral, and unhinged — guaranteed to derail any group chat.",
    category: "fun-dilemmas",
    readTime: "8 min read",
    date: "2026-04-18",
  },
];

export function getPost(slug: string): BlogPost | undefined {
  return POSTS.find((p) => p.slug === slug);
}
