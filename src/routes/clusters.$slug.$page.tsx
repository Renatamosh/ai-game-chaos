import { createFileRoute, notFound } from "@tanstack/react-router";
import { marked } from "marked";
import { PageShell } from "@/components/Layout";
import { fetchClusterBySlug, fetchClusterPage, type Cluster, type ClusterPage } from "@/lib/cms";

export const Route = createFileRoute("/clusters/$slug/$page")({
  loader: async ({ params }) => {
    const cluster = await fetchClusterBySlug(params.slug);
    if (!cluster || cluster.published === false) throw notFound();
    const page = await fetchClusterPage(cluster.id, params.page);
    if (!page || page.published === false) throw notFound();
    return { cluster, page };
  },
  head: ({ loaderData, params }) => {
    const p = loaderData?.page;
    const c = loaderData?.cluster;
    const prettySlug = params.page.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
    const title = p?.seo_title || p?.title || `${prettySlug} | OMG Games`;
    const desc =
      p?.seo_description ||
      `A practical guide to ${(p?.title || prettySlug).toLowerCase()} from OMG Games, with tips, examples and free browser games you can play instantly — no downloads or signup.`;
    const url = `https://omg-games.com/clusters/${params.slug}/${params.page}`;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: title },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
        { property: "og:type", content: "article" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: p
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@graph": [
                  {
                    "@type": "Article",
                    headline: p.title,
                    description: desc,
                    url,
                    mainEntityOfPage: url,
                    author: { "@type": "Organization", name: "OMG Games" },
                    publisher: { "@type": "Organization", name: "OMG Games" },
                  },
                  {
                    "@type": "BreadcrumbList",
                    itemListElement: [
                      { "@type": "ListItem", position: 1, name: "Home", item: "https://omg-games.com/" },
                      { "@type": "ListItem", position: 2, name: c?.title ?? "Guides", item: `https://omg-games.com/clusters/${params.slug}` },
                      { "@type": "ListItem", position: 3, name: p.title, item: url },
                    ],
                  },
                ],
              }),
            },
          ]
        : [],
    };
  },
  notFoundComponent: () => (
    <PageShell><div className="mx-auto max-w-xl p-12 text-center"><h1 className="text-2xl font-bold">Not found</h1></div></PageShell>
  ),
  component: ClusterPageView,
});

function ClusterPageView() {
  const { cluster, page } = Route.useLoaderData() as { cluster: Cluster; page: ClusterPage };
  const html = marked.parse(page.body_markdown ?? "", { async: false }) as string;
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-4 pt-16">
        <a href={`/clusters/${cluster.slug}`} className="text-sm text-muted-foreground hover:text-primary">← {cluster.title}</a>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">{page.title}</h1>
        <div className="prose prose-invert mt-10 max-w-none text-foreground/85 leading-relaxed" dangerouslySetInnerHTML={{ __html: html }} />
      </article>
    </PageShell>
  );
}
