import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/Layout";
import { Markdown, PageBody } from "@/components/PageContent";
import {
  Crumbs,
  GameGrid,
  GameRow,
  MoreCategories,
  NotFoundPage,
  PageHead,
  Section,
} from "@/components/site/blocks";
import { QuestionTable } from "@/components/site/QuestionTable";
import { MOODS, type MoodId } from "@/data/moods";
import {
  fetchCategoryBySlug,
  fetchGamesForCategory,
  fetchPostLinks,
  fetchSections,
  type Category,
  type Game,
} from "@/lib/cms";
import { pickGames } from "@/lib/game-collections";
import { missingPage } from "@/lib/missing-page";
import {
  crumbSchema,
  defaultSearchTitle,
  gameListSchema,
  gamesLabel,
  pageHead,
  plainHeading,
  plainText,
  resolvePageContent,
  SITE_URL,
} from "@/lib/page-content";
import { useSite } from "@/lib/site";

const crumbs = (c: Pick<Category, "title" | "slug">) => [
  { name: "Home", path: "/" },
  { name: c.title, path: `/categories/${c.slug}` },
];

/** Articles that go with a category. Only published ones are linked. */
const READ: Record<string, string[]> = {
  "question-games": [
    "icebreaker-questions-for-work",
    "would-you-rather-questions-for-couples",
    "two-truths-and-a-lie-ideas",
  ],
  "couples-games": ["would-you-rather-questions-for-couples", "truth-or-dare-over-text"],
  "party-games": ["best-party-games-online", "truth-or-dare-over-text"],
  "icebreaker-games": ["icebreaker-questions-for-work", "two-truths-and-a-lie-ideas"],
  "trivia-games": ["games-to-play-on-zoom", "games-to-play-at-work"],
  "personality-quizzes": ["would-you-rather-questions-for-couples"],
  "brain-games": ["games-to-play-at-work"],
  "games-for-one": ["games-to-play-at-work", "why-browser-games-are-back"],
};

export const Route = createFileRoute("/categories/$slug")({
  loader: async ({ params }) => {
    const cat = await fetchCategoryBySlug(params.slug);
    if (!cat || cat.published === false) return missingPage(`/categories/${params.slug}`);
    const key = `category:${cat.id}`;
    const [games, sections, posts] = await Promise.all([
      fetchGamesForCategory(cat.id),
      fetchSections(key),
      fetchPostLinks(READ[params.slug] ?? []),
    ]);
    return {
      cat,
      posts,
      games: games.filter((g) => g.published).sort((a, b) => a.sort_order - b.sort_order),
      page: resolvePageContent(key, sections),
    };
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) return {};
    const { cat, games, page } = loaderData;
    const path = `/categories/${params.slug}`;
    const title = cat.seo_title || defaultSearchTitle("category", cat.title);
    const description =
      cat.seo_description ||
      plainText(cat.description) ||
      cat.tagline ||
      `Play free ${gamesLabel(cat.title).toLowerCase()} online in your browser — no downloads, no signup. Pick a title and start playing instantly.`;
    return pageHead({
      path,
      title,
      description,
      content: page,
      schema: [
        { "@type": "CollectionPage", name: title, description, url: `${SITE_URL}${path}` },
        crumbSchema(crumbs(cat)),
        gameListSchema(cat.title, games),
      ],
    });
  },
  notFoundComponent: () => <PageShell head={<NotFoundPage title="Category not found" />} />,
  component: CategoryPage,
});

function CategoryPage() {
  const { cat, games, page, posts } = Route.useLoaderData();
  const { players } = useSite();
  const label = gamesLabel(cat.title);
  const table = cat.slug === "question-games";
  return (
    <PageShell
      head={
        !table && (
          <PageHead
            crumbs={crumbs(cat)}
            pill={page.label}
            title={page.h1 || cat.title}
            category={cat.slug}
          >
            <Markdown
              text={cat.description || cat.tagline}
              className="mt-4 max-w-xl text-xl"
              allowH1={page.managed}
            />
          </PageHead>
        )
      }
    >
      {table ? (
        <QuestionGames cat={cat} games={games} title={page.h1 || cat.title} />
      ) : (
        <Section>
          <GameGrid games={games} />
          {games.length === 0 && (
            <p className="text-muted-foreground">No games in this category yet.</p>
          )}
        </Section>
      )}
      <PageBody content={page} links={posts}>
        {games.length > 1 && (
          <section className="cms-content">
            <h2>Which one should you play?</h2>
            <table>
              <caption className="sr-only">
                {label} compared by time, players and what they are like
              </caption>
              <thead>
                <tr>
                  <th scope="col">Game</th>
                  <th scope="col">Time</th>
                  <th scope="col">Players</th>
                  <th scope="col">In short</th>
                </tr>
              </thead>
              <tbody>
                {games.map((g) => (
                  <tr key={g.slug}>
                    <th scope="row">
                      <a href={`/games/${g.slug}`}>{g.title}</a>
                    </th>
                    <td>{g.time_label}</td>
                    <td>{players(g) || "Any"}</td>
                    <td>{g.tagline}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </PageBody>
      <MoreCategories skip={cat.slug} />
    </PageShell>
  );
}

/** The question games page opens with the table, and its mood chooses the games below. */
function QuestionGames({ cat, games, title }: { cat: Category; games: Game[]; title: string }) {
  const site = useSite();
  const [mood, setMood] = useState<MoodId>("friends");
  return (
    <>
      <QuestionTable
        crumbs={<Crumbs items={crumbs(cat)} />}
        title={plainHeading(title)}
        lead={plainText(cat.description || cat.tagline)}
        mood={mood}
        onMood={setMood}
      />
      {/* All three are in the page, so search engines read every mood. */}
      {MOODS.map((m) => (
        <div key={m.id} hidden={m.id !== mood}>
          <Section>
            <div className="mb-7 grid items-end gap-x-16 gap-y-3 md:grid-cols-2">
              <h2 className="title-2">{m.title}</h2>
              <p className="text-lg sm:text-xl">{m.text}</p>
            </div>
            <GameGrid games={pickGames(site.games, m.games)} />
            <a href={m.more.href} className="big-link mt-6">
              {m.more.label}
            </a>
          </Section>
        </div>
      ))}
      <Section title="All question games">
        <div className="grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((g) => (
            <GameRow key={g.slug} game={g} />
          ))}
        </div>
      </Section>
    </>
  );
}
