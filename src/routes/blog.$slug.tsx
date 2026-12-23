import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { Markdown, PageBody } from "@/components/PageContent";
import { fetchBlogPost, fetchBlogPosts, fetchSections } from "@/lib/cms";
import { missingPage } from "@/lib/missing-page";
import { pageHead, resolvePageContent, SITE_URL, withBrand } from "@/lib/page-content";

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
              "@type": "Article",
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
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
                { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
                { "@type": "ListItem", position: 3, name: post.title, item: url },
              ],
            },
          ]
        : [],
    });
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
  const { post, others, page } = Route.useLoaderData();
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-4 pt-16">
        {post.image_url && (
          <img
            src={post.image_url}
            alt={page.alts.cover || post.title}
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

        <Markdown text={post.body_markdown} className="mt-10" allowH1={page.managed} />
      </article>
      <PageBody content={page} />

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
