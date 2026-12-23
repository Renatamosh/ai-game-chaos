import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { Markdown, PageBody } from "@/components/PageContent";
import { CategoryCards, GameGrid, NotFoundPage, PageHead, Section } from "@/components/site/blocks";
import { fetchCategoryBySlug, fetchGamesForCategory, fetchSections, type Category } from "@/lib/cms";
import { missingPage } from "@/lib/missing-page";
import {
  crumbSchema,
  defaultSearchTitle,
  gameListSchema,
  gamesLabel,
  pageHead,
  plainText,
  resolvePageContent,
  SITE_URL,
} from "@/lib/page-content";
import { useSite } from "@/lib/site";

const crumbs = (c: Pick<Category, "title" | "slug">) => [
  { name: "Home", path: "/" },
  { name: "All games", path: "/games" },
  { name: c.title, path: `/categories/${c.slug}` },
];

export const Route = createFileRoute("/categories/$slug")({
  loader: async ({ params }) => {
    const cat = await fetchCategoryBySlug(params.slug);
    if (!cat || cat.published === false) return missingPage(`/categories/${params.slug}`);
    const key = `category:${cat.id}`;
    const [games, sections] = await Promise.all([fetchGamesForCategory(cat.id), fetchSections(key)]);
    return {
      cat,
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
  const { cat, games, page } = Route.useLoaderData();
  const { look, players } = useSite();
  const label = gamesLabel(cat.title);
  return (
    <PageShell
      head={
        <PageHead
          crumbs={crumbs(cat)}
          pill={page.label || `${games.length} free games · no sign-up`}
          title={page.h1 || cat.title}
          look={look(`category:${cat.id}`)}
        >
          {cat.description ? (
            <Markdown
              text={cat.description}
              className="mt-4 max-w-2xl"
              allowH1={page.managed}
            />
          ) : (
            <p className="mt-4 text-lg text-muted-foreground">{cat.tagline}</p>
          )}
        </PageHead>
      }
    >
      <Section kicker="On the menu" title={`All ${label.toLowerCase()}`}>
        <GameGrid games={games} />
        {games.length === 0 && (
          <p className="text-muted-foreground">No games in this category yet.</p>
        )}
      </Section>
      <PageBody content={page} name={label}>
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
      <Section title="More moods to try">
        <CategoryCards skip={cat.slug} />
      </Section>
    </PageShell>
  );
}
