import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { ArticlePage } from "@/components/site/ArticlePage";
import { NotFoundPage, PostCard, PostGrid, Section } from "@/components/site/blocks";
import { fetchBlogPost, fetchBlogPosts, fetchSections, type BlogPost } from "@/lib/cms";
import { missingPage } from "@/lib/missing-page";
import {
  crumbSchema,
  pageHead,
  resolvePageContent,
  SITE_URL,
  withBrand,
} from "@/lib/page-content";
import { longDate } from "@/lib/site";

const crumbs = (post: Pick<BlogPost, "title" | "slug">) => [
  { name: "Home", path: "/" },
  { name: "Blog", path: "/blog" },
  { name: post.title, path: `/blog/${post.slug}` },
];

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const [post, all] = await Promise.all([fetchBlogPost(params.slug), fetchBlogPosts()]);
    if (!post || post.published === false) return missingPage(`/blog/${params.slug}`);
    const key = `post:${post.id}`;
    const page = resolvePageContent(key, await fetchSections(key));
    const others = all.filter((p) => p.slug !== params.slug).slice(0, 3);
    return { post, others, page };
  },
  head: ({ loaderData, params }) => {
    const post = loaderData?.post;
    const path = `/blog/${params.slug}`;
    const url = `${SITE_URL}${path}`;
    const image = post?.image_url && /^https?:\/\//.test(post.image_url) ? post.image_url : undefined;
    return pageHead({
      path,
      type: "article",
      title: post ? withBrand(post.seo_title || post.title) : "OMG Games Blog",
      socialTitle: post?.title,
      description: post?.seo_description || post?.description || "Read the OMG Games blog.",
      image,
      publishedAt: post?.published_at,
      content: loaderData?.page,
      schema: post
        ? [
            {
              "@type": "BlogPosting",
              headline: post.title,
              description: post.description,
              datePublished: post.published_at,
              dateModified: post.updated_at ?? post.published_at,
              image,
              mainEntityOfPage: url,
              url,
              articleSection: post.category,
              author: { "@type": "Organization", name: "OMG Games", url: `${SITE_URL}/` },
              publisher: {
                "@type": "Organization",
                name: "OMG Games",
                logo: { "@type": "ImageObject", url: `${SITE_URL}/favicon.ico` },
              },
            },
            crumbSchema(crumbs(post)),
          ]
        : [],
    });
  },
  notFoundComponent: () => <PageShell head={<NotFoundPage title="Post not found" />} />,
  component: PostPage,
});

function PostPage() {
  const { post, others, page } = Route.useLoaderData();
  return (
    <ArticlePage
      crumbs={crumbs(post)}
      kicker={post.category.replace("-", " ")}
      title={post.title}
      lead={post.description}
      facts={[longDate(post.published_at), post.read_time, "By the OMG Games team"]}
      image={post.image_url}
      text={post.body_markdown}
      content={page}
    >
      {others.length > 0 && (
        <Section title="Keep reading">
          <PostGrid>
            {others.map((p) => (
              <PostCard
                key={p.slug}
                href={`/blog/${p.slug}`}
                kicker={p.category.replace("-", " ")}
                title={p.title}
                text={p.description}
              />
            ))}
          </PostGrid>
        </Section>
      )}
    </ArticlePage>
  );
}
