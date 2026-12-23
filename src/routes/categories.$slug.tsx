import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { GameCard } from "@/components/GameCard";
import { Markdown, PageBody } from "@/components/PageContent";
import { fetchCategoryBySlug, fetchGamesForCategory, fetchSections } from "@/lib/cms";
import { missingPage } from "@/lib/missing-page";
import { defaultSearchTitle, gamesLabel, pageHead, resolvePageContent } from "@/lib/page-content";

export const Route = createFileRoute("/categories/$slug")({
  loader: async ({ params }) => {
    const cat = await fetchCategoryBySlug(params.slug);
    if (!cat || cat.published === false) return missingPage(`/categories/${params.slug}`);
    const key = `category:${cat.id}`;
    const [games, sections] = await Promise.all([fetchGamesForCategory(cat.id), fetchSections(key)]);
    return { cat, games: games.filter((g) => g.published), page: resolvePageContent(key, sections) };
  },
  head: ({ loaderData, params }) => {
    const c = loaderData?.cat;
    const games = loaderData?.games ?? [];
    const prettySlug = params.slug.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
    const name = c?.title || prettySlug;
    const title = c?.seo_title || defaultSearchTitle("category", name);
    const desc =
      c?.seo_description ||
      c?.description ||
      c?.tagline ||
      `Play free ${gamesLabel(name).toLowerCase()} online in your browser — no downloads, no signup. Pick a title and start playing instantly.`;
    const url = `https://omg-games.com/categories/${params.slug}`;
    return pageHead({
      path: `/categories/${params.slug}`,
      title,
      description: desc,
      content: loaderData?.page,
      schema: [
        { "@type": "CollectionPage", name: title, description: desc, url },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://omg-games.com/" },
            { "@type": "ListItem", position: 2, name: "Categories", item: "https://omg-games.com/games" },
            { "@type": "ListItem", position: 3, name: c?.title ?? params.slug, item: url },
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
  notFoundComponent: () => (
    <PageShell>
      <div className="mx-auto max-w-xl p-12 text-center">
        <h1 className="text-2xl font-bold">Category not found</h1>
      </div>
    </PageShell>
  ),
  component: CategoryPage,
});

function CategoryPage() {
  const { cat, games, page } = Route.useLoaderData();
  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h1 className="text-4xl font-extrabold sm:text-5xl">{cat.title}</h1>
        {cat.tagline && <p className="mt-3 text-muted-foreground">{cat.tagline}</p>}
        {cat.description && <Markdown text={cat.description} className="mt-4 max-w-3xl" allowH1={page.managed} />}
      </section>
      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-6 text-2xl font-bold">All {gamesLabel(cat.title)}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((g) => <GameCard key={g.slug} game={g} />)}
        </div>
        {games.length === 0 && <p className="text-muted-foreground">No games in this category yet.</p>}
      </section>
      <PageBody content={page} />
    </PageShell>
  );
}
