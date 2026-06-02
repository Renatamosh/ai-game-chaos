import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { POSTS } from "@/data/blog";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Blog — Browser Games, AI, and Party Game Strategy | OMG Games" },
      { name: "description", content: "Essays, strategy guides, and dispatches on browser games, AI entertainment, and the comeback of the party game." },
      { property: "og:title", content: "OMG Games Blog" },
      { property: "og:description", content: "Essays on browser games, AI, and party game strategy." },
      { property: "og:url", content: "/blog" },
    ],
    links: [{ rel: "canonical", href: "/blog" }],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-4 pt-16">
        <h1 className="text-4xl font-extrabold sm:text-5xl">The <span className="text-gradient-chaos">OMG</span> Blog</h1>
        <p className="mt-3 text-muted-foreground">Strategy, culture, and the future of small, fast, fun games.</p>
      </section>
      <section className="mx-auto max-w-3xl px-4 py-10">
        <ul className="space-y-4">
          {POSTS.map((p) => (
            <li key={p.slug}>
              <Link
                to="/blog/$slug"
                params={{ slug: p.slug }}
                className="card-tilt block rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="rounded-full border border-border bg-secondary px-2 py-0.5 capitalize">{p.category.replace("-", " ")}</span>
                  <span>{p.readTime}</span>
                  <span>· {new Date(p.date).toLocaleDateString()}</span>
                </div>
                <h2 className="mt-2 text-xl font-bold">{p.title}</h2>
                <p className="mt-1 text-muted-foreground">{p.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </PageShell>
  );
}
