import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { Markdown, PageBody } from "@/components/PageContent";
import { fetchClusterBySlug, fetchClusterPage, fetchSections } from "@/lib/cms";
import { missingPage } from "@/lib/missing-page";
import { defaultSearchTitle, pageHead, resolvePageContent } from "@/lib/page-content";

export const Route = createFileRoute("/clusters/$slug/$page")({
  loader: async ({ params }) => {
    const cluster = await fetchClusterBySlug(params.slug);
    const path = `/clusters/${params.slug}/${params.page}`;
    if (!cluster || cluster.published === false) return missingPage(path);
    const page = await fetchClusterPage(cluster.id, params.page);
    if (!page || page.published === false) return missingPage(path);
    const key = `guide:${page.id}`;
    return { cluster, page, content: resolvePageContent(key, await fetchSections(key)) };
  },
  head: ({ loaderData, params }) => {
    const p = loaderData?.page;
    const c = loaderData?.cluster;
    const prettySlug = params.page.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
    const title = p?.seo_title || defaultSearchTitle("guide", p?.title || prettySlug);
    const desc =
      p?.seo_description ||
      `A practical guide to ${(p?.title || prettySlug).toLowerCase()} from OMG Games, with tips, examples and free browser games you can play instantly — no downloads or signup.`;
    const url = `https://omg-games.com/clusters/${params.slug}/${params.page}`;
    return pageHead({
      path: `/clusters/${params.slug}/${params.page}`,
      type: "article",
      title,
      description: desc,
      content: loaderData?.content,
      schema: p
        ? [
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
                {
                  "@type": "ListItem",
                  position: 2,
                  name: c?.title ?? "Guides",
                  item: `https://omg-games.com/clusters/${params.slug}`,
                },
                { "@type": "ListItem", position: 3, name: p.title, item: url },
              ],
            },
          ]
        : [],
    });
  },
  notFoundComponent: () => (
    <PageShell><div className="mx-auto max-w-xl p-12 text-center"><h1 className="text-2xl font-bold">Not found</h1></div></PageShell>
  ),
  component: ClusterPageView,
});

function ClusterPageView() {
  const { cluster, page, content } = Route.useLoaderData();
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-4 pt-16">
        <a href={`/clusters/${cluster.slug}`} className="text-sm text-muted-foreground hover:text-primary">← {cluster.title}</a>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">{page.title}</h1>
        <Markdown text={page.body_markdown} className="mt-10" allowH1={content.managed} />
      </article>
      <PageBody content={content} />
    </PageShell>
  );
}
