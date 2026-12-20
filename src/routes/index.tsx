import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { GameCard } from "@/components/GameCard";
import { homeGameCollections } from "@/lib/game-collections";
import {
  fetchGames,
  fetchSections,
  fetchSiteSettings,
  getSection,
  type Game,
  type PageSection,
  type SiteSettings,
} from "@/lib/cms";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const [games, sections, settings] = await Promise.all([
      context.queryClient.ensureQueryData({ queryKey: ["nav-games"], queryFn: fetchGames }),
      fetchSections("home"),
      fetchSiteSettings(),
    ]);
    return { games, sections, settings };
  },
  head: ({ loaderData }) => {
    const s = loaderData?.sections ?? [];
    const seo = getSection(s, "seo");
    const hero = getSection(s, "hero");
    const settings = loaderData?.settings;
    const games = loaderData?.games ?? [];
    const title = seo?.title || hero?.title || settings?.site_name || "OMG Games — Instant Fun, AI-Powered Browser Games";
    const desc = seo?.body || hero?.subtitle || settings?.default_description || "Play free online party games, AI story adventures, and daily challenges.";
    const url = "https://omg-games.com/";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "website" },
        { property: "og:url", content: url },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: desc },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "CollectionPage",
                name: title,
                description: desc,
                url,
              },
              {
                "@type": "ItemList",
                name: "Featured browser games",
                itemListElement: homeGameCollections(games, getSection(s, "featured")?.body).featured.map((g, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  url: `https://omg-games.com/games/${g.slug}`,
                  name: g.title,
                })),
              },
              {
                "@type": "FAQPage",
                mainEntity: [
                  {
                    "@type": "Question",
                    name: "Are OMG Games free to play?",
                    acceptedAnswer: { "@type": "Answer", text: "Yes. Every game on OMG Games is free, runs in your browser, and requires no download or signup." },
                  },
                  {
                    "@type": "Question",
                    name: "Do I need to install anything?",
                    acceptedAnswer: { "@type": "Answer", text: "No installs. Games load instantly in any modern browser on desktop or mobile." },
                  },
                  {
                    "@type": "Question",
                    name: "What kind of games are on OMG Games?",
                    acceptedAnswer: { "@type": "Answer", text: "Party games, would you rather, AI story adventures, hot take generators, personality quizzes, and daily challenges." },
                  },
                ],
              },
            ],
          }),
        },
      ],
    };
  },
  component: Home,
});

function Home() {
  const { games, sections, settings } = Route.useLoaderData() as {
    games: Game[];
    sections: PageSection[];
    settings: SiteSettings;
  };
  const hero = getSection(sections, "hero");
  const daily = getSection(sections, "daily-cta");
  const trending = getSection(sections, "trending");
  const longform = getSection(sections, "longform");
  const featured = getSection(sections, "featured");
  const collections = homeGameCollections(games, featured?.body, trending?.body);
  const groupPlay = getSection(sections, "group-play");
  const groupCopy = groupPlay?.body || "Play Would You Rather with friends or on a date to turn simple choices into good conversations. Bring Never Have I Ever to parties and discover the stories your group has not shared yet. Try Most Likely To in team meetings for a light-hearted way to get everyone talking.";

  return (
    <PageShell>
      {/* Hero */}
      <section className="px-4 pb-8 pt-6 sm:pt-10">
        <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-border/80 bg-card px-5 py-14 text-center shadow-glow sm:px-12 sm:py-20">
          <div aria-hidden="true" className="dotted-play absolute right-0 top-0 h-40 w-40 opacity-60" />
          <span aria-hidden="true" className="absolute -left-8 top-16 h-28 w-28 rounded-full bg-game-peach" />
          <span aria-hidden="true" className="absolute -bottom-10 -right-6 h-36 w-36 rounded-full bg-game-mint" />
          <span aria-hidden="true" className="absolute bottom-10 left-[8%] hidden h-5 w-5 rounded-full bg-acid sm:block" />
          <div className="relative">
            {hero?.cta_label && (
              <span className="inline-block rounded-full border border-primary/15 bg-game-peach px-4 py-1.5 text-xs font-extrabold text-primary">
                {hero.cta_label}
              </span>
            )}
            <h1 className="mx-auto mt-6 max-w-4xl text-4xl leading-[1.12] sm:text-6xl">
              <span className="text-primary">{hero?.title ?? settings.site_name ?? "OMG Games"}</span>
              <span className="mt-3 block text-foreground">
                {hero?.subtitle ?? "AI-Powered Free Browser Games"}
              </span>
            </h1>

            {hero?.body && (
              <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">{hero.body}</p>
            )}
            {hero?.image_url && (
              <img
                src={hero.image_url}
                alt={hero.title ? `${hero.title} — OMG Games browser games` : "Colourful OMG Games browser game collage"}
                className="mx-auto mt-8 w-full max-w-3xl rounded-3xl border border-border object-cover shadow-glow"
              />
            )}
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/games" className="rounded-full bg-primary px-7 py-3.5 font-extrabold text-primary-foreground shadow-glow transition-transform hover:-translate-y-0.5">
                Browse Games
              </Link>
              <a href="/games/daily-challenge" className="rounded-full border border-border bg-background px-7 py-3.5 font-extrabold hover:bg-game-butter">
                Today's Challenge ⚡
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Featured games */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-3xl font-extrabold">{featured?.title ?? "Featured games"}</h2>
          <Link to="/games" className="text-sm font-semibold text-primary hover:underline">See all →</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {collections.featured.map((g) => <GameCard key={g.slug} game={g} />)}
        </div>
      </section>

      {/* Daily challenge preview */}
      {daily && (
        <section className="mx-auto max-w-6xl px-4 py-10">
          <div className="flex flex-col items-start gap-6 rounded-3xl border border-acid/40 bg-acid p-8 text-acid-foreground sm:flex-row sm:items-center sm:justify-between">
            {daily.image_url && (
              <img src={daily.image_url} alt={daily.title} className="h-32 w-32 rounded-2xl object-cover" />
            )}
            <div className="flex-1">
              <h2 className="text-2xl font-extrabold sm:text-3xl">{daily.title}</h2>
              {daily.body && <p className="mt-2 max-w-md opacity-80">{daily.body}</p>}
            </div>
            <a href={daily.cta_href || "/games/daily-challenge"} className="rounded-xl bg-foreground px-6 py-3 font-bold text-background">
              {daily.cta_label || "Play today →"}
            </a>
          </div>
        </section>
      )}

      {/* Trending */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-6 text-3xl font-extrabold">{trending?.title ?? "🔥 Trending now"}</h2>
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {collections.trending.map((g, i) => (
            <li key={g.slug} className="min-w-0">
              <a
                href={`/games/${g.slug}`}
                className="flex items-center gap-4 rounded-xl border border-border bg-card p-4 hover:border-primary/50"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-secondary text-sm font-extrabold text-secondary-foreground">#{i + 1}</span>
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-game-butter text-2xl">{g.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold">{g.title}</div>
                  <div className="truncate text-sm text-muted-foreground">{g.tagline}</div>
                </div>
                <span className="shrink-0 text-primary">→</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10" aria-labelledby="group-play-heading">
        <div className="rounded-3xl border border-border/80 bg-game-mint/50 p-6 sm:p-8">
          <h2 id="group-play-heading" className="text-3xl font-extrabold">{groupPlay?.title || "Free party games for every group"}</h2>
          <p className="mt-4 max-w-3xl leading-7 text-muted-foreground">
            {groupCopy.split(/(Would You Rather|Never Have I Ever|Most Likely To)/g).map((text, i) => {
              const slug = text === "Would You Rather" ? "would-you-rather" : text === "Never Have I Ever" ? "never-have-i-ever" : text === "Most Likely To" ? "most-likely-to" : null;
              return slug ? <Link key={i} to={`/games/${slug}`} className="font-semibold text-primary underline underline-offset-4">{text}</Link> : text;
            })}
          </p>
        </div>
      </section>

      {/* SEO long-form */}
      {longform && (
        <section className="mx-auto max-w-3xl px-4 py-16">
          {longform.image_url && (
            <img src={longform.image_url} alt={longform.title} className="mb-6 w-full rounded-2xl object-cover" />
          )}
          <h2 className="text-3xl font-extrabold">{longform.title}</h2>
          <div className="prose mt-6 space-y-4 whitespace-pre-wrap leading-7 text-foreground/85">
            {longform.body}
          </div>
        </section>
      )}
    </PageShell>
  );
}
