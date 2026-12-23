import { useImageAlt } from "@/lib/use-image-alt";
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { PageBody } from "@/components/PageContent";
import { pageHead, resolvePageContent } from "@/lib/page-content";
import {
  fetchBlogPosts,
  fetchSections,
  getSection,
  type BlogPost,
  type PageSection,
} from "@/lib/cms";

export const Route = createFileRoute("/blog/")({
  loader: async () => {
    const [posts, sections] = await Promise.all([fetchBlogPosts(), fetchSections("blog-index")]);
    return { posts, sections };
  },
  head: ({ loaderData }) => {
    const seo = getSection(loaderData?.sections ?? [], "seo");
    const hero = getSection(loaderData?.sections ?? [], "hero");
    const posts = loaderData?.posts ?? [];
    const title = seo?.title || hero?.title || "Blog — Browser Games & AI Play | OMG Games";
    const desc = seo?.body || hero?.subtitle || "Essays, strategy guides, and dispatches on browser games and AI entertainment.";
    const url = "https://omg-games.com/blog";
    return pageHead({
      path: "/blog",
      title,
      description: desc,
      content: resolvePageContent("blog-index", loaderData?.sections ?? []),
      schema: [
        {
          "@type": "Blog",
          name: title,
          url,
          blogPost: posts.slice(0, 20).map((p) => ({
            "@type": "BlogPosting",
            headline: p.title,
            description: p.description,
            url: `https://omg-games.com/blog/${p.slug}`,
            datePublished: p.published_at,
          })),
        },
      ],
    });
  },
  component: BlogIndex,
});

function BlogIndex() {
  const { posts, sections } = Route.useLoaderData() as { posts: BlogPost[]; sections: PageSection[] };
  const hero = getSection(sections, "hero");
  const imageAlt = useImageAlt();
  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-4 pt-16">
        <h1 className="text-4xl font-extrabold sm:text-5xl">
          {hero?.title || (<>The <span className="text-gradient-chaos">OMG</span> Blog</>)}
        </h1>
        {hero?.subtitle && <p className="mt-3 text-muted-foreground">{hero.subtitle}</p>}
      </section>
      <section className="mx-auto max-w-3xl px-4 py-10">
        <ul className="space-y-4">
          {posts.map((p) => (
            <li key={p.slug}>
              <Link
                to="/blog/$slug"
                params={{ slug: p.slug }}
                className="card-tilt block rounded-2xl border border-border bg-card p-5"
              >
                {p.image_url && (
                  <img src={p.image_url} alt={imageAlt(`post:${p.id}`, p.title)} className="mb-3 aspect-video w-full rounded-xl object-cover" />
                )}
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="rounded-full border border-border bg-secondary px-2 py-0.5 capitalize">
                    {p.category.replace("-", " ")}
                  </span>
                  <span>{p.read_time}</span>
                  <span>· {new Date(p.published_at).toLocaleDateString()}</span>
                </div>
                <h2 className="mt-2 text-xl font-bold">{p.title}</h2>
                <p className="mt-1 text-muted-foreground">{p.description}</p>
              </Link>
            </li>
          ))}
          {posts.length === 0 && (
            <li className="text-center text-muted-foreground">No posts yet.</li>
          )}
        </ul>
      </section>
      <PageBody content={resolvePageContent("blog-index", sections)} />
    </PageShell>
  );
}
