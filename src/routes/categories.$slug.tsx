import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { GameCard } from "@/components/GameCard";
import { fetchCategoryBySlug, fetchGamesForCategory, type Category, type Game } from "@/lib/cms";

export const Route = createFileRoute("/categories/$slug")({
  loader: async ({ params }) => {
    const cat = await fetchCategoryBySlug(params.slug);
    if (!cat || cat.published === false) throw notFound();
    const games = await fetchGamesForCategory(cat.id);
    return { cat, games };
  },
  head: ({ loaderData, params }) => {
    const c = loaderData?.cat;
    const title = c?.seo_title || c?.title || "Category | OMG Games";
    const desc = c?.seo_description || c?.description || c?.tagline || "";
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: `/categories/${params.slug}` },
      ],
      links: [{ rel: "canonical", href: `/categories/${params.slug}` }],
    };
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
  const { cat, games } = Route.useLoaderData() as { cat: Category; games: Game[] };
  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h1 className="text-4xl font-extrabold sm:text-5xl">{cat.title}</h1>
        {cat.tagline && <p className="mt-3 text-muted-foreground">{cat.tagline}</p>}
        {cat.description && <p className="mt-4 max-w-3xl text-foreground/85 whitespace-pre-wrap">{cat.description}</p>}
      </section>
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((g) => <GameCard key={g.slug} game={g} />)}
        </div>
        {games.length === 0 && <p className="text-muted-foreground">No games in this category yet.</p>}
      </section>
    </PageShell>
  );
}
