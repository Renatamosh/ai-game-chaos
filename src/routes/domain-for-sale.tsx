import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";

const BUY_URL =
  "https://www.namecheap.com/domains/registration/results/?domain=omg-games.com";

export const Route = createFileRoute("/domain-for-sale")({
  head: () => ({
    meta: [
      { title: "omg-games.com Is For Sale — Own the Loudest Domain Online" },
      {
        name: "description",
        content:
          "The premium domain omg-games.com is available. Short, memorable, brandable and built for viral games, apps and communities. Make it yours today.",
      },
      { property: "og:title", content: "omg-games.com Is For Sale" },
      {
        property: "og:description",
        content:
          "Short, punchy, unforgettable. Grab the domain built for viral games and playful brands.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "robots", content: "index, follow" },
      { rel: "canonical", href: "https://omg-games.com/domain-for-sale" },
    ],
  }),
  component: DomainForSalePage,
});

const perks = [
  {
    emoji: "⚡",
    title: "Instantly memorable",
    body: "Three letters everyone already shouts, plus the one word that never goes out of style. Nobody forgets it after hearing it once.",
  },
  {
    emoji: "🎯",
    title: "Keyword gold",
    body: "\"Games\" sits right in the name — perfect for search, app stores, ads and word-of-mouth alike.",
  },
  {
    emoji: "🚀",
    title: "Built to go viral",
    body: "Reads great in a URL, a tweet, a TikTok caption or a T-shirt. A domain people screenshot and share.",
  },
  {
    emoji: "🏆",
    title: "Rare .com",
    body: "Short, clean, brandable .com names in the gaming space almost never come up. This one is on the table right now.",
  },
];

const ideas = [
  "Casual games portal",
  "Party game app",
  "Game studio brand",
  "Streaming community",
  "Kids' learning games",
  "Esports media",
  "Game review blog",
  "Toy or board-game shop",
];

function DomainForSalePage() {
  return (
    <PageShell>
      <section className="mx-auto max-w-4xl px-4 pb-10 pt-16 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-muted-foreground">
          🔥 Available now
        </span>
        <h1 className="mt-6 text-4xl font-black leading-tight sm:text-6xl">
          This domain can be <span className="text-gradient-chaos">yours</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-muted-foreground">
          <strong className="text-foreground">omg-games.com</strong> is up for grabs. It is short, loud,
          impossible to misspell and made for anything playful. Say it out loud once and you already
          remember it forever — that is exactly what a great brand name should do.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={BUY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-gradient-chaos px-8 py-4 text-base font-extrabold text-primary-foreground shadow-glow transition-transform hover:scale-105"
          >
            Claim omg-games.com →
          </a>
          <a
            href={BUY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-border bg-card px-6 py-4 text-sm font-semibold hover:text-primary"
          >
            Check price &amp; availability
          </a>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Opens on Namecheap. Good names disappear fast — this one is still unclaimed.
        </p>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-8">
        <h2 className="text-center text-2xl font-black sm:text-3xl">Why this name hits different</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {perks.map((p) => (
            <div
              key={p.title}
              className="rounded-2xl border border-border bg-card p-6 transition-transform hover:-translate-y-1"
            >
              <div className="text-3xl">{p.emoji}</div>
              <h3 className="mt-3 text-lg font-extrabold">{p.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-8">
        <h2 className="text-center text-2xl font-black sm:text-3xl">Perfect for</h2>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {ideas.map((i) => (
            <span
              key={i}
              className="rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-muted-foreground"
            >
              {i}
            </span>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-12">
        <div className="rounded-3xl border border-border bg-gradient-chaos p-[1px] shadow-glow">
          <div className="rounded-3xl bg-card p-8 text-center">
            <h2 className="text-2xl font-black sm:text-3xl">Ready to own the loudest name in games?</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              Every great brand starts with a name people repeat. Take this one before somebody else does —
              then build something ridiculously fun on top of it.
            </p>
            <a
              href={BUY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-block rounded-full bg-gradient-acid px-8 py-4 text-base font-extrabold text-acid-foreground shadow-acid transition-transform hover:scale-105"
            >
              Get omg-games.com →
            </a>
            <p className="mt-6 text-sm text-muted-foreground">
              Just here to play?{" "}
              <Link to="/games" className="font-semibold text-primary hover:underline">
                Jump into the games
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
