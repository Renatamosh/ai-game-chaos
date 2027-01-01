import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/Layout";
import { PageBody } from "@/components/PageContent";
import { GameRow, MoreCategories, PageHead, Section } from "@/components/site/blocks";
import { fetchGames, fetchSections, getSection, type Game } from "@/lib/cms";
import {
  crumbSchema,
  gameListSchema,
  pageHead,
  plainHeading,
  resolvePageContent,
  SITE_URL,
} from "@/lib/page-content";
import { GAME_LENGTHS, gameLength, useSite, type GameLength } from "@/lib/site";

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
      "Browse every OMG Games title — party games, quizzes, brain teasers.";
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
  const [size, setSize] = useState<GameLength | "All">("All");
  const words = query.trim().toLowerCase();
  const filtered = Boolean(words) || size !== "All";
  const { categories, gamesIn } = useSite();
  // Each game once, under the category that says most about it.
  const left = new Set(games.map((g) => g.slug));
  const first = ["question-games", "trivia-games", "brain-games", "personality-quizzes"];
  const rank = (slug: string) => (first.includes(slug) ? first.indexOf(slug) : first.length);
  const groups = [...categories]
    .sort((a, b) => rank(a.slug) - rank(b.slug))
    .map((c) => ({ title: c.title, games: gamesIn(c).filter((g) => left.delete(g.slug)) }))
    .concat({ title: "More games", games: games.filter((g) => left.has(g.slug)) })
    .filter((g) => g.games.length);
  const shown = games.filter(
    (g) =>
      (size === "All" || gameLength(g.time_label) === size) &&
      `${g.title} ${g.tagline} ${g.description} ${g.category}`.toLowerCase().includes(words),
  );

  return (
    <PageShell
      head={
        <PageHead
          crumbs={CRUMBS}
          title={content.h1 || `All ${games.length} free games`}
          color="#ffe08a"
        >
          {content.lead && <p className="mt-4 max-w-2xl text-xl">{content.lead}</p>}
          <div className="mt-6 flex flex-wrap gap-2.5">
            <input
              type="search"
              aria-label="Search games"
              placeholder="Search games, e.g. trivia"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="min-h-12 w-72 max-w-full rounded-[13px] border-2 border-plum/40 bg-white px-4"
            />
            <div className="flex flex-wrap gap-2" role="group" aria-label="Length of the game">
              {(["All", ...GAME_LENGTHS] as const).map((s) => (
                <button
                  key={s}
                  aria-pressed={s === size}
                  onClick={() => setSize(s)}
                  className="chip"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </PageHead>
      }
    >
      {filtered ? (
        <Section title={`${shown.length} ${shown.length === 1 ? "game" : "games"}`}>
          <Rows games={shown} />
          {shown.length === 0 && (
            <p className="text-muted-foreground">No games match. Try another word.</p>
          )}
        </Section>
      ) : (
        groups.map((g) => (
          <Section key={g.title} title={g.title}>
            <Rows games={g.games} />
          </Section>
        ))
      )}
      <MoreCategories />
      <PageBody content={content} />
    </PageShell>
  );
}

function Rows({ games }: { games: Game[] }) {
  return (
    <div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
      {games.map((g) => (
        <GameRow key={g.slug} game={g} />
      ))}
    </div>
  );
}
