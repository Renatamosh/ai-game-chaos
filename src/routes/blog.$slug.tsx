import { createFileRoute, notFound } from "@tanstack/react-router";
import { marked } from "marked";
import { PageShell } from "@/components/Layout";
import { fetchBlogPost, fetchBlogPosts, type BlogPost } from "@/lib/cms";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    const [post, all] = await Promise.all([fetchBlogPost(params.slug), fetchBlogPosts()]);
    if (!post) throw notFound();
    const others = all.filter((p) => p.slug !== params.slug).slice(0, 3);
    return { post, others };
  },
  head: ({ loaderData, params }) => {
    const post = loaderData?.post;
    const title = post ? `${post.seo_title || post.title} | OMG Games` : "OMG Games Blog";
    const desc = post?.seo_description || post?.description || "Read the OMG Games blog.";
    const url = `https://omg-games.com/blog/${params.slug}`;
    const image = post?.image_url && /^https?:\/\//.test(post.image_url) ? post.image_url : null;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: post?.title ?? title },
        { property: "og:description", content: desc },
        { property: "og:type", content: "article" },
        { property: "og:url", content: url },
        ...(image ? [{ property: "og:image", content: image }, { name: "twitter:image", content: image }] : []),
        ...(post?.published_at ? [{ property: "article:published_time", content: post.published_at }] : []),
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: post?.title ?? title },
        { name: "twitter:description", content: desc },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: post
        ? [
            {
              type: "application/ld+json",
              children: JSON.stringify({
                "@context": "https://schema.org",
                "@graph": [
                  {
                    "@type": "Article",
                    headline: post.title,
                    description: post.description,
                    datePublished: post.published_at,
                    dateModified: post.published_at,
                    ...(post.image_url && /^https?:\/\//.test(post.image_url) ? { image: post.image_url } : {}),
                    mainEntityOfPage: url,
                    url,
                    articleSection: post.category,
                    author: { "@type": "Organization", name: "OMG Games", url: "https://omg-games.com/" },
                    publisher: {
                      "@type": "Organization",
                      name: "OMG Games",
                      logo: { "@type": "ImageObject", url: "https://omg-games.com/favicon.ico" },
                    },
                  },
                  {
                    "@type": "BreadcrumbList",
                    itemListElement: [
                      { "@type": "ListItem", position: 1, name: "Home", item: "https://omg-games.com/" },
                      { "@type": "ListItem", position: 2, name: "Blog", item: "https://omg-games.com/blog" },
                      { "@type": "ListItem", position: 3, name: post.title, item: url },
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
    <PageShell>
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-3xl font-bold">Post not found</h1>
        <p className="mt-2 text-muted-foreground">It might've wandered off.</p>
      </div>
    </PageShell>
  ),
  errorComponent: ({ error }) => (
    <PageShell>
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-3xl font-bold">Something broke</h1>
        <p className="mt-2 text-muted-foreground">{error instanceof Error ? error.message : "Something went wrong."}</p>
      </div>
    </PageShell>
  ),
  component: PostPage,
});

function PostPage() {
  const { post, others } = Route.useLoaderData() as { post: BlogPost; others: BlogPost[] };
  const html = marked.parse(post.body_markdown ?? "", { async: false }) as string;
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-4 pt-16">
        {post.image_url && (
          <img
            src={post.image_url}
            alt={post.title}
            className="mb-6 aspect-video w-full rounded-2xl border border-border object-cover"
          />
        )}
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="rounded-full border border-border bg-secondary px-2 py-0.5 capitalize">
            {post.category.replace("-", " ")}
          </span>
          <span>{post.read_time}</span>
          <span>· {new Date(post.published_at).toLocaleDateString()}</span>
        </div>
        <h1 className="mt-3 text-4xl font-extrabold leading-tight sm:text-5xl">{post.title}</h1>
        <p className="mt-3 text-lg text-muted-foreground">{post.description}</p>

        <div
          className="prose prose-invert mt-10 max-w-none text-foreground/85 leading-relaxed"
          // The markdown comes from the admin-controlled blog_posts table.
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </article>

      {others.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-16">
          <h2 className="mb-4 text-2xl font-extrabold">Keep reading</h2>
          <ul className="space-y-3">
            {others.map((p) => (
              <li key={p.slug}>
                <a href={`/blog/${p.slug}`} className="block rounded-xl border border-border bg-card p-4 hover:border-primary/50">
                  <div className="font-bold">{p.title}</div>
                  <div className="text-sm text-muted-foreground">{p.description}</div>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </PageShell>
  );
}
