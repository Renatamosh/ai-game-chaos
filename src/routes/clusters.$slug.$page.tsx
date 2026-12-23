import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { ArticlePage } from "@/components/site/ArticlePage";
import { NotFoundPage, PostCard, PostGrid, Section } from "@/components/site/blocks";
import { fetchClusterBySlug, fetchClusterPages, fetchSections } from "@/lib/cms";
import { missingPage } from "@/lib/missing-page";
import {
  crumbSchema,
  defaultSearchTitle,
  pageHead,
  readTime,
  resolvePageContent,
} from "@/lib/page-content";

type Named = { title: string; slug: string };
const crumbs = (hub: Named, guide: Named) => [
  { name: "Home", path: "/" },
  { name: hub.title, path: `/clusters/${hub.slug}` },
  { name: guide.title, path: `/clusters/${hub.slug}/${guide.slug}` },
];

export const Route = createFileRoute("/clusters/$slug/$page")({
  loader: async ({ params }) => {
    const cluster = await fetchClusterBySlug(params.slug);
    const path = `/clusters/${params.slug}/${params.page}`;
    if (!cluster || cluster.published === false) return missingPage(path);
    const all = (await fetchClusterPages(cluster.id)).filter((p) => p.published !== false);
    const page = all.find((p) => p.slug === params.page);
    if (!page) return missingPage(path);
    const key = `guide:${page.id}`;
    return {
      cluster,
      page,
      others: all.filter((p) => p !== page),
      content: resolvePageContent(key, await fetchSections(key)),
    };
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
      schema:
        p && c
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
              crumbSchema(crumbs(c, p)),
            ]
          : [],
    });
  },
  notFoundComponent: () => <PageShell head={<NotFoundPage title="Guide not found" />} />,
  component: ClusterPageView,
});

function ClusterPageView() {
  const { cluster, page, others, content } = Route.useLoaderData();
  return (
    <ArticlePage
      crumbs={crumbs(cluster, page)}
      kicker={cluster.title}
      title={page.title}
      lead={page.seo_description}
      facts={[readTime(page.body_markdown), "By the OMG Games team"]}
      text={page.body_markdown}
      content={content}
    >
      {others.length > 0 && (
        <Section title={`More about ${cluster.title.toLowerCase()}`}>
          <PostGrid>
            {others.map((g) => (
              <PostCard
                key={g.id}
                href={`/clusters/${cluster.slug}/${g.slug}`}
                kicker={cluster.title}
                title={g.title}
                text={g.seo_description}
              />
            ))}
          </PostGrid>
        </Section>
      )}
    </ArticlePage>
  );
}
