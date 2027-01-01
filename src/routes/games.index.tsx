import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/Layout";
import { PageBody } from "@/components/PageContent";
import { CategoryCards, GameGrid, PageHead, Section } from "@/components/site/blocks";
import { fetchGames, fetchSections, getSection } from "@/lib/cms";
import {
  crumbSchema,
  gameListSchema,
  pageHead,
  plainHeading,
  resolvePageContent,
  SITE_URL,
} from "@/lib/page-content";
import { CUP_SIZES, cupSize, type CupSize } from "@/lib/site";

const CRUMBS = [
  { name: "Home", path: "/" },
  { name: "All games", path: "/games" },
];

export const Route = createFileRoute("/games/")({
  // "?q=trivia" searches the list; it is the address of the search box in Google.
  validateSearch: (search: Record<string, unknown>): { q?: string } =>
    search.q ? { q: String(search.q) } : {},
  loader: async () => {
    const [games, sections] = await Promise.all([fetchGames(), fetchSections("games-index")]);
    return { games, sections };
  },
  head: ({ loaderData }) => {
    const seo = getSection(loaderData?.sections ?? [], "seo");
    const hero = getSection(loaderData?.sections ?? [], "hero");
    const games = loaderData?.games ?? [];
    const title =
      seo?.title ||
      plainHeading(hero?.title ?? "") ||
      "All Games — Free Online Browser Games | OMG Games";
    const description =
      seo?.body ||
      hero?.subtitle ||
      "Browse every OMG Games title — party games, AI adventures, brain teasers.";
    return pageHead({
      path: "/games",
      title,
      description,
      image: games.find((g) => g.image_url?.startsWith("https://"))?.image_url,
      content: resolvePageContent("games-index", loaderData?.sections ?? []),
      schema: [
        { "@type": "CollectionPage", name: title, description, url: `${SITE_URL}/games` },
        crumbSchema(CRUMBS),
        gameListSchema("All games", games),
      ],
    });
  },
  component: GamesIndex,
});

function GamesIndex() {
  const { games, sections } = Route.useLoaderData();
  const search = Route.useSearch();
  const content = resolvePageContent("games-index", sections);
  const [query, setQuery] = useState(search.q ?? "");
  const [size, setSize] = useState<CupSize | "All">("All");
  const words = query.trim().toLowerCase();
  const shown = games.filter(
    (g) =>
      (size === "All" || cupSize(g.time_label) === size) &&
      `${g.title} ${g.tagline} ${g.description} ${g.category}`.toLowerCase().includes(words),
  );

  return (
    <PageShell
      head={
        <PageHead
          crumbs={CRUMBS}
          title={content.h1 || "All OMG Games"}
          look={{ character: "mug", text: "", color: "yellow" }}
        >
          {content.lead && (
            <p className="mt-4 max-w-2xl text-lg text-muted-foreground">{content.lead}</p>
          )}
          <div className="mt-6 flex flex-wrap gap-2.5">
            <input
              type="search"
              aria-label="Search games"
              placeholder="Search games, e.g. trivia"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-h-12 w-72 max-w-full rounded-full border-2 border-input bg-card px-5"
            />
            <div className="flex flex-wrap gap-2" role="group" aria-label="Length of the game">
              {(["All", ...CUP_SIZES] as const).map((s) => (
                <button
                  key={s}
                  aria-pressed={s === size}
                  onClick={() => setSize(s)}
                  className={`min-h-12 rounded-full border-2 px-4 font-extrabold ${s === size ? "border-plum bg-plum text-cream" : "border-border bg-card hover:border-plum"}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </PageHead>
      }
    >
      <Section title={size === "All" ? "Every game" : `${size} games`}>
        <GameGrid games={shown} />
        {shown.length === 0 && (
          <p className="text-muted-foreground">No games match. Try another word.</p>
        )}
      </Section>
      <Section title="Browse games by category">
        <CategoryCards />
      </Section>
      <PageBody content={content} />
    </PageShell>
  );
}
