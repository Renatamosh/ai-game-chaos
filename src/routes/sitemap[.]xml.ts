import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import {
  fetchGames,
  fetchBlogPosts,
  fetchCategories,
  fetchClusters,
  fetchClusterPages,
  fetchHiddenPageKeys,
  fetchStandalonePages,
} from "@/lib/cms";

const BASE_URL = "https://omg-games.com";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const [games, posts, categories, clusters, pages, hidden] = await Promise.all([
          fetchGames(),
          fetchBlogPosts(),
          fetchCategories(),
          fetchClusters(),
          fetchStandalonePages(),
          fetchHiddenPageKeys(),
        ]);

        const clusterPages = (
          await Promise.all(clusters.map((c) => fetchClusterPages(c.id).then((pages) => ({ c, pages }))))
        ).flatMap(({ c, pages }) =>
          pages.filter((p) => p.published !== false).map((p) => ({ key: `guide:${p.id}`, path: `/clusters/${c.slug}/${p.slug}` })),
        );

        const entries = [
          { key: "home", path: "/", changefreq: "weekly", priority: "1.0" },
          { key: "games-index", path: "/games", changefreq: "weekly", priority: "0.9" },
          { key: "blog-index", path: "/blog", changefreq: "weekly", priority: "0.8" },
          ...games.map((g) => ({ key: `game:${g.slug}`, path: `/games/${g.slug}`, changefreq: "weekly", priority: "0.9" })),
          ...posts.map((p) => ({ key: `post:${p.id}`, path: `/blog/${p.slug}`, changefreq: "monthly", priority: "0.7" })),
          ...categories.map((c) => ({ key: `category:${c.id}`, path: `/categories/${c.slug}`, changefreq: "monthly", priority: "0.6" })),
          ...clusters.map((c) => ({ key: `cluster:${c.id}`, path: `/clusters/${c.slug}`, changefreq: "monthly", priority: "0.6" })),
          ...clusterPages.map((p) => ({ ...p, changefreq: "monthly", priority: "0.5" })),
          ...pages.map((p) => ({ key: p.page_key, path: `/${p.slug}`, changefreq: "monthly", priority: "0.5" })),
        ].filter((e) => !hidden.has(e.key));

        const urls = entries
          .map(
            (e) =>
              `  <url>\n    <loc>${BASE_URL}${e.path}</loc>\n    <changefreq>${e.changefreq ?? "monthly"}</changefreq>\n    <priority>${e.priority ?? "0.5"}</priority>\n  </url>`,
          )
          .join("\n");

        const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;

        return new Response(xml, {
          headers: { "Content-Type": "application/xml", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
