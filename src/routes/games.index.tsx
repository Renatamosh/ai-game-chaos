import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { PageBody } from "@/components/PageContent";
import { pageHead, resolvePageContent } from "@/lib/page-content";
import { GameCard } from "@/components/GameCard";
import {
  fetchGames,
  fetchSections,
  getSection,
  type Game,
  type PageSection,
} from "@/lib/cms";

export const Route = createFileRoute("/games/")({
  loader: async () => {
    const [games, sections] = await Promise.all([fetchGames(), fetchSections("games-index")]);
    return { games, sections };
  },
  head: ({ loaderData }) => {
    const seo = getSection(loaderData?.sections ?? [], "seo");
    const hero = getSection(loaderData?.sections ?? [], "hero");
    const games = loaderData?.games ?? [];
    const title = seo?.title || hero?.title || "All Games — Free Online Browser Games | OMG Games";
    const desc = seo?.body || hero?.subtitle || "Browse every OMG Games title — party games, AI adventures, brain teasers.";
    const url = "https://omg-games.com/games";
    const img = games.find((g) => g.image_url?.startsWith("https://"))?.image_url;
    return pageHead({
      path: "/games",
      title,
      description: desc,
      image: img,
      content: resolvePageContent("games-index", loaderData?.sections ?? []),
      schema: [
        { "@type": "CollectionPage", name: title, description: desc, url },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://omg-games.com/" },
            { "@type": "ListItem", position: 2, name: "Games", item: url },
          ],
        },
        {
          "@type": "ItemList",
          itemListElement: games.map((g, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `https://omg-games.com/games/${g.slug}`,
            name: g.title,
          })),
        },
      ],
    });
  },
  component: GamesIndex,
});

function GamesIndex() {
  const { games, sections } = Route.useLoaderData() as { games: Game[]; sections: PageSection[] };
  const hero = getSection(sections, "hero");
  const categories = useMemo(() => {
    const set = new Set<string>(["All"]);
    games.forEach((g) => set.add(g.category));
    return Array.from(set);
  }, [games]);
  const [cat, setCat] = useState("All");
  const filtered = useMemo(
    () => (cat === "All" ? games : games.filter((g) => g.category === cat)),
    [cat, games],
  );

  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h1 className="text-4xl font-extrabold sm:text-5xl">
          {hero?.title || (<>All <span className="text-gradient-chaos">OMG</span> Games</>)}
        </h1>
        {hero?.subtitle && (
          <p className="mt-3 max-w-2xl text-muted-foreground">{hero.subtitle}</p>
        )}
        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                cat === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-primary/50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-6 text-2xl font-bold">
          {cat === "All" ? "Every OMG game" : `${cat} games`}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((g) => <GameCard key={g.slug} game={g} />)}
        </div>
      </section>
      <PageBody content={resolvePageContent("games-index", sections)} />
    </PageShell>
  );
}
