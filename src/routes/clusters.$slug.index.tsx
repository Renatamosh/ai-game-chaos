import { createFileRoute, notFound } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { fetchClusterBySlug, fetchClusterPages, type Cluster, type ClusterPage } from "@/lib/cms";

export const Route = createFileRoute("/clusters/$slug/")({
  loader: async ({ params }) => {
    const cluster = await fetchClusterBySlug(params.slug);
    if (!cluster || cluster.published === false) throw notFound();
    const pages = (await fetchClusterPages(cluster.id)).filter((p) => p.published !== false);
    return { cluster, pages };
  },
  head: ({ loaderData, params }) => {
    const c = loaderData?.cluster;
    const title = c?.seo_title || c?.title || "Cluster | OMG Games";
    const desc = c?.seo_description || c?.hero_copy || "";
    const url = `https://omg-games.com/clusters/${params.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
      ],
      links: [{ rel: "canonical", href: url }],
    };
  },
  notFoundComponent: () => (
    <PageShell><div className="mx-auto max-w-xl p-12 text-center"><h1 className="text-2xl font-bold">Cluster not found</h1></div></PageShell>
  ),
  component: ClusterIndex,
});

function ClusterIndex() {
  const { cluster, pages } = Route.useLoaderData() as { cluster: Cluster; pages: ClusterPage[] };
  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-4 pt-16">
        <h1 className="text-4xl font-extrabold sm:text-5xl">{cluster.title}</h1>
        {cluster.hero_copy && <p className="mt-3 text-muted-foreground whitespace-pre-wrap">{cluster.hero_copy}</p>}
      </section>
      <section className="mx-auto max-w-3xl px-4 py-10">
        <ul className="space-y-3">
          {pages.map((p) => (
            <li key={p.id}>
              <a href={`/clusters/${cluster.slug}/${p.slug}`} className="block rounded-xl border border-border bg-card p-4 hover:border-primary/50">
                <div className="font-bold">{p.title}</div>
                {p.seo_description && <div className="text-sm text-muted-foreground">{p.seo_description}</div>}
              </a>
            </li>
          ))}
          {pages.length === 0 && <p className="text-muted-foreground">No pages in this cluster yet.</p>}
        </ul>
      </section>
    </PageShell>
  );
}
