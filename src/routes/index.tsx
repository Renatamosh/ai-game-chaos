import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { GameCard } from "@/components/GameCard";
import { GAMES } from "@/data/games";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "OMG Games — Instant Fun, AI-Powered Browser Games" },
      { name: "description", content: "Play free online party games, AI story adventures, and daily challenges. No downloads — just open a tab and play." },
      { property: "og:title", content: "OMG Games — Instant Fun, AI-Powered Browser Games" },
      { property: "og:description", content: "Free online party games, AI adventures, and daily challenges in your browser." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "OMG Games — Instant Fun, AI-Powered Browser Games" },
      { name: "twitter:description", content: "Free online party games, AI adventures, and daily challenges." },
    ],
    links: [{ rel: "canonical", href: "/" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "OMG Games",
        url: "https://omg-games.com/",
      }),
    }],
  }),
  component: Home,
});

function Home() {
  return (
    <PageShell>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-20 text-center sm:pt-28">
          <span className="inline-block rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            New · AI-powered chaos
          </span>
          <h1 className="mt-5 text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-7xl">
            <span className="text-gradient-chaos">OMG Games</span>
            <br />
            <span className="text-foreground">Instant fun. Zero installs.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Small, viral, AI-powered browser games. Vote on impossible dilemmas, fight zombies via text, smash the daily challenge — all in a tab.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/games" className="rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow">
              Browse Games
            </Link>
            <Link to="/games/daily-challenge" className="rounded-xl border border-border bg-card px-6 py-3 font-bold hover:bg-secondary">
              Today's Challenge ⚡
            </Link>
          </div>
        </div>
      </section>

      {/* Featured games */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-3xl font-extrabold">Featured games</h2>
          <Link to="/games" className="text-sm font-semibold text-primary hover:underline">See all →</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {GAMES.map((g) => <GameCard key={g.slug} game={g} />)}
        </div>
      </section>

      {/* Daily challenge preview */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col items-start gap-6 rounded-3xl border border-border bg-gradient-acid p-8 text-acid-foreground sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">Today's Daily Challenge</h2>
            <p className="mt-2 max-w-md opacity-80">A new mini-game every 24 hours. Build your streak. Climb the leaderboard.</p>
          </div>
          <Link to="/games/daily-challenge" className="rounded-xl bg-foreground px-6 py-3 font-bold text-background">
            Play today →
          </Link>
        </div>
      </section>

      {/* Trending */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-6 text-3xl font-extrabold">🔥 Trending now</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {GAMES.map((g, i) => (
            <li key={g.slug}>
              <Link
                to="/games/$slug"
                params={{ slug: g.slug }}
                className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 hover:border-primary/50"
              >
                <span className="text-2xl font-black text-muted-foreground">#{i + 1}</span>
                <span className="text-3xl">{g.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{g.title}</div>
                  <div className="truncate text-sm text-muted-foreground">{g.tagline}</div>
                </div>
                <span className="text-primary">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* SEO long-form */}
      <section className="mx-auto max-w-3xl px-4 py-16">
        <h2 className="text-3xl font-extrabold">Free online games you can actually play in 10 seconds</h2>
        <div className="prose prose-invert mt-6 space-y-4 text-foreground/85">
          <p>
            OMG Games is a collection of small, instant, browser-based party games designed for the way people
            actually hang out online in 2026 — group chats, video calls, late-night links sent between friends.
            Every game runs in a tab. No installs, no logins, no twenty-minute tutorials.
          </p>
          <p>
            The site is built around a simple bet: the best entertainment in your browser isn't a 30-hour epic, it's a
            sharp little game you can play once, send to a friend, and beat in a minute. Our <Link to="/games/would-you-rather" className="text-primary underline">Would You Rather Infinite</Link> generator
            keeps spitting out new dilemmas — funny, moral, weird, and occasionally unhinged — and shows you how
            the rest of the internet voted. It's a perfect derail for any group chat.
          </p>
          <p>
            For something more cinematic, the <Link to="/games/ai-game-master" className="text-primary underline">AI Game Master</Link> is
            a text adventure narrated entirely by AI. Pick a scenario — zombie apocalypse, office drama, deep-space
            mission — and the AI writes the next chapter based on what you do. It's interactive fiction without the
            commitment of a novel.
          </p>
          <p>
            On the brain-game side, the <Link to="/games/daily-challenge" className="text-primary underline">Daily Challenge Arena</Link> rotates
            a new bite-sized puzzle every 24 hours. Build a streak, compare results, share your card. And when
            you've got friends in the room, <Link to="/games/truth-or-chaos" className="text-primary underline">Truth or Chaos</Link> takes
            the party game format to its logical extreme — three chaos levels, mild to unhinged, pass-and-play.
          </p>
          <p>
            Everything on OMG Games is designed for speed, replay, and sharing. Want to see how it's all built?
            The <Link to="/blog" className="text-primary underline">blog</Link> covers strategy, the future of AI entertainment,
            and the cultural comeback of browser games.
          </p>
        </div>
      </section>
    </PageShell>
  );
}
