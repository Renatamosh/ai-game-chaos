import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { Markdown, PageBody, QuickAnswer } from "@/components/PageContent";
import { NotFoundPage, PageHead, PostCard, PostGrid, Section } from "@/components/site/blocks";
import { fetchClusterBySlug, fetchClusterPages, fetchSections } from "@/lib/cms";
import { missingPage } from "@/lib/missing-page";
import { crumbSchema, defaultSearchTitle, pageHead, resolvePageContent } from "@/lib/page-content";

const crumbs = (hub: { title: string; slug: string }) => [
  { name: "Home", path: "/" },
  { name: "Blog", path: "/blog" },
  { name: hub.title, path: `/clusters/${hub.slug}` },
];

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
        crumbSchema(crumbs({ title: name, slug: params.slug })),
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
  notFoundComponent: () => <PageShell head={<NotFoundPage title="Guides not found" />} />,
  component: ClusterIndex,
});

function ClusterIndex() {
  const { cluster, pages, page } = Route.useLoaderData();
  return (
    <PageShell
      head={
        <PageHead
          crumbs={crumbs(cluster)}
          pill={`${pages.length} guide${pages.length === 1 ? "" : "s"}`}
          title={cluster.title}
          look={{ character: "teapot", text: "", color: "lilac" }}
        >
          {cluster.hero_copy && (
            <Markdown
              text={cluster.hero_copy}
              className="mt-4 max-w-2xl"
              allowH1={page.managed}
            />
          )}
        </PageHead>
      }
    >
      {page.answer.body && (
        <div className="mx-auto max-w-4xl px-4 pt-14 sm:px-6">
          <QuickAnswer content={page} />
        </div>
      )}
      <Section title="The guides">
        <PostGrid>
          {pages.map((p) => (
            <PostCard
              key={p.id}
              href={`/clusters/${cluster.slug}/${p.slug}`}
              kicker={cluster.title}
              title={p.title}
              text={p.seo_description}
            />
          ))}
        </PostGrid>
        {pages.length === 0 && <p className="text-muted-foreground">No guides here yet.</p>}
      </Section>
      <PageBody content={page} name={cluster.title} answerShown />
    </PageShell>
  );
}
