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
    const pages = loaderData?.pages ?? [];
    const prettySlug = params.slug.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
    const name = c?.title || prettySlug;
    const title = c?.seo_title || `${name} — Guides & Tips | OMG Games`;
    const desc =
      c?.seo_description ||
      c?.hero_copy ||
      `Guides, tips and ideas about ${name.toLowerCase()} — plus the free browser games on OMG Games that go with them. Read the collection and start playing instantly.`;
    const url = `https://omg-games.com/clusters/${params.slug}`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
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
              { "@type": "CollectionPage", name: title, description: desc, url },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: "https://omg-games.com/" },
                  { "@type": "ListItem", position: 2, name: name, item: url },
                ],
              },
              {
                "@type": "ItemList",
                name,
                itemListElement: pages.map((p, i) => ({
                  "@type": "ListItem",
                  position: i + 1,
                  name: p.title,
                  url: `${url}/${p.slug}`,
                })),
              },
            ],
          }),
        },
      ],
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
