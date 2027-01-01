import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { PageBody } from "@/components/PageContent";
import { PageHead, PostCard, PostGrid, Section } from "@/components/site/blocks";
import { fetchBlogPosts, fetchGuides, fetchSections, getSection } from "@/lib/cms";
import {
  crumbSchema,
  pageHead,
  plainHeading,
  resolvePageContent,
  SITE_URL,
} from "@/lib/page-content";
import { longDate, useSite } from "@/lib/site";

const CRUMBS = [
  { name: "Home", path: "/" },
  { name: "Blog", path: "/blog" },
];

export const Route = createFileRoute("/blog/")({
  loader: async () => {
    const [posts, sections, guides] = await Promise.all([
      fetchBlogPosts(),
      fetchSections("blog-index"),
      fetchGuides(),
    ]);
    return { posts, sections, guides };
  },
  head: ({ loaderData }) => {
    const seo = getSection(loaderData?.sections ?? [], "seo");
    const hero = getSection(loaderData?.sections ?? [], "hero");
    const posts = loaderData?.posts ?? [];
    const title =
      seo?.title ||
      plainHeading(hero?.title ?? "") ||
      "Blog — Party Games & Browser Games | OMG Games";
    const description =
      seo?.body ||
      hero?.subtitle ||
      "Essays, strategy guides, and dispatches on party games and browser games.";
    return pageHead({
      path: "/blog",
      title,
      description,
      content: resolvePageContent("blog-index", loaderData?.sections ?? []),
      schema: [
        {
          "@type": "Blog",
          name: title,
          url: `${SITE_URL}/blog`,
          blogPost: posts.slice(0, 20).map((p) => ({
            "@type": "BlogPosting",
            headline: p.title,
            description: p.description,
            url: `${SITE_URL}/blog/${p.slug}`,
            datePublished: p.published_at,
          })),
        },
        crumbSchema(CRUMBS),
      ],
    });
  },
  component: BlogIndex,
});

function BlogIndex() {
  const { posts, sections, guides } = Route.useLoaderData();
  const content = resolvePageContent("blog-index", sections);
  const { alt } = useSite();
  return (
    <PageShell
      head={
        <PageHead crumbs={CRUMBS} title={content.h1 || "The OMG Games blog"}>
          {content.lead && <p className="mt-4 max-w-2xl text-xl">{content.lead}</p>}
        </PageHead>
      }
    >
      <Section title="Latest articles">
        <PostGrid>
          {posts.map((p) => (
            <PostCard
              key={p.slug}
              href={`/blog/${p.slug}`}
              kicker={`${p.category.replace("-", " ")} · ${longDate(p.published_at)}`}
              title={p.title}
              text={p.description}
              image={
                p.image_url ? { src: p.image_url, alt: alt(`post:${p.id}`, p.title) } : undefined
              }
            />
          ))}
        </PostGrid>
        {posts.length === 0 && <p className="text-muted-foreground">No posts yet.</p>}
      </Section>
      {guides.length > 0 && (
        <Section title="Guides">
          <PostGrid>
            {guides.map((g) => (
              <PostCard
                key={g.id}
                href={`/blog/${g.slug}`}
                kicker="Guide"
                title={g.title}
                text={g.seo_description}
              />
            ))}
          </PostGrid>
        </Section>
      )}
      <PageBody content={content} />
    </PageShell>
  );
}
