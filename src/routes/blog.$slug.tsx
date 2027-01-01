import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage } from "@/components/site/ArticlePage";
import { PostCard, PostGrid, Section } from "@/components/site/blocks";
import { NotFound } from "@/components/site/NotFound";
import {
  fetchBlogPost,
  fetchBlogPosts,
  fetchGuides,
  fetchSections,
  type BlogPost,
  type ClusterPage,
} from "@/lib/cms";
import { missingPage } from "@/lib/missing-page";
import {
  crumbSchema,
  defaultSearchTitle,
  pageHead,
  readTime,
  resolvePageContent,
  SITE_URL,
  withBrand,
} from "@/lib/page-content";
import { longDate } from "@/lib/site";

/** Posts and guides live in two tables, and read the same. */
interface Article {
  slug: string;
  title: string;
  lead: string;
  body: string;
  kicker: string;
  searchTitle: string;
  searchDescription: string;
  readTime: string;
  image: string;
  /** Guides have no date. */
  published: string;
  updated?: string;
}
const fromPost = (p: BlogPost): Article => ({
  slug: p.slug,
  title: p.title,
  lead: p.description,
  body: p.body_markdown,
  kicker: p.category.replace("-", " "),
  searchTitle: withBrand(p.seo_title || p.title),
  searchDescription: p.seo_description || p.description || "Read the OMG Games blog.",
  readTime: p.read_time,
  image: p.image_url,
  published: p.published_at,
  updated: p.updated_at,
});
const fromGuide = (g: ClusterPage): Article => ({
  slug: g.slug,
  title: g.title,
  lead: g.seo_description ?? "",
  body: g.body_markdown,
  kicker: "Guide",
  searchTitle: g.seo_title || defaultSearchTitle("guide", g.title),
  searchDescription:
    g.seo_description ||
    `A practical guide to ${g.title.toLowerCase()} from OMG Games, with tips, examples and free browser games you can play instantly — no downloads or signup.`,
  readTime: readTime(g.body_markdown),
  image: "",
  published: "",
});

const crumbs = (a: Pick<Article, "title" | "slug">) => [
  { name: "Home", path: "/" },
  { name: "Blog", path: "/blog" },
  { name: a.title, path: `/blog/${a.slug}` },
];

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const [post, posts, guides] = await Promise.all([
      fetchBlogPost(params.slug),
      fetchBlogPosts(),
      fetchGuides(),
    ]);
    const guide = guides.find((g) => g.slug === params.slug);
    const isPost = post && post.published !== false;
    if (!isPost && !guide) return missingPage(`/blog/${params.slug}`);
    const key = isPost ? `post:${post.id}` : `guide:${guide!.id}`;
    // A guide leads to the others on its subject first.
    const related = isPost ? [] : guides.filter((g) => g.cluster_id === guide!.cluster_id);
    return {
      article: isPost ? fromPost(post) : fromGuide(guide!),
      others: [...related.map(fromGuide), ...posts.map(fromPost)]
        .filter((a) => a.slug !== params.slug)
        .slice(0, 3)
        .map(({ slug, title, kicker, lead }) => ({ slug, title, kicker, lead })),
      page: resolvePageContent(key, await fetchSections(key)),
    };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return {
        meta: [{ title: "Page not found | OMG Games" }, { name: "robots", content: "noindex" }],
      };
    const { article: a, page } = loaderData;
    const path = `/blog/${a.slug}`;
    const url = `${SITE_URL}${path}`;
    const image = /^https?:\/\//.test(a.image) ? a.image : undefined;
    return pageHead({
      path,
      type: "article",
      title: a.searchTitle,
      socialTitle: a.title,
      description: a.searchDescription,
      image,
      publishedAt: a.published || undefined,
      content: page,
      schema: [
        {
          "@type": "BlogPosting",
          headline: a.title,
          description: a.lead,
          datePublished: a.published || undefined,
          dateModified: a.updated ?? (a.published || undefined),
          image,
          mainEntityOfPage: url,
          url,
          articleSection: a.kicker,
          author: { "@type": "Organization", name: "OMG Games", url: `${SITE_URL}/` },
          publisher: {
            "@type": "Organization",
            name: "OMG Games",
            logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png` },
          },
        },
        crumbSchema(crumbs(a)),
      ],
    });
  },
  notFoundComponent: NotFound,
  component: ArticleView,
});

function ArticleView() {
  const { article: a, others, page } = Route.useLoaderData();
  return (
    <ArticlePage
      crumbs={crumbs(a)}
      kicker={a.kicker}
      title={a.title}
      lead={a.lead}
      facts={[a.published && longDate(a.published), a.readTime, "By the OMG Games team"]}
      image={a.image}
      text={a.body}
      content={page}
    >
      {others.length > 0 && (
        <Section title="Keep reading">
          <PostGrid>
            {others.map((o) => (
              <PostCard
                key={o.slug}
                href={`/blog/${o.slug}`}
                kicker={o.kicker}
                title={o.title}
                text={o.lead}
              />
            ))}
          </PostGrid>
        </Section>
      )}
    </ArticlePage>
  );
}
