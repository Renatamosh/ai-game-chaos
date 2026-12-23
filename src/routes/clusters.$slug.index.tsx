import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { Markdown, PageBody } from "@/components/PageContent";
import { fetchClusterBySlug, fetchClusterPages, fetchSections } from "@/lib/cms";
import { missingPage } from "@/lib/missing-page";
import { defaultSearchTitle, pageHead, resolvePageContent } from "@/lib/page-content";

export const Route = createFileRoute("/clusters/$slug/")({
  loader: async ({ params }) => {
    const cluster = await fetchClusterBySlug(params.slug);
    if (!cluster || cluster.published === false) return missingPage(`/clusters/${params.slug}`);
    const key = `cluster:${cluster.id}`;
    const [all, sections] = await Promise.all([fetchClusterPages(cluster.id), fetchSections(key)]);
    return { cluster, pages: all.filter((p) => p.published !== false), page: resolvePageContent(key, sections) };
  },
  head: ({ loaderData, params }) => {
    const c = loaderData?.cluster;
    const pages = loaderData?.pages ?? [];
    const prettySlug = params.slug.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
    const name = c?.title || prettySlug;
    const title = c?.seo_title || defaultSearchTitle("cluster", name);
    const desc =
      c?.seo_description ||
      c?.hero_copy ||
      `Guides, tips and ideas about ${name.toLowerCase()} — plus the free browser games on OMG Games that go with them. Read the collection and start playing instantly.`;
    const url = `https://omg-games.com/clusters/${params.slug}`;
    return pageHead({
      path: `/clusters/${params.slug}`,
      title,
      description: desc,
      content: loaderData?.page,
      schema: [
        { "@type": "CollectionPage", name: title, description: desc, url },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://omg-games.com/" },
            { "@type": "ListItem", position: 2, name, item: url },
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
    });
  },
  notFoundComponent: () => (
    <PageShell><div className="mx-auto max-w-xl p-12 text-center"><h1 className="text-2xl font-bold">Cluster not found</h1></div></PageShell>
  ),
  component: ClusterIndex,
});

function ClusterIndex() {
  const { cluster, pages, page } = Route.useLoaderData();
  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-4 pt-16">
        <h1 className="text-4xl font-extrabold sm:text-5xl">{cluster.title}</h1>
        {cluster.hero_copy && <Markdown text={cluster.hero_copy} className="mt-3" allowH1={page.managed} />}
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
      <PageBody content={page} />
    </PageShell>
  );
}
