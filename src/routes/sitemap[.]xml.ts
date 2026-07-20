import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { fetchGames, fetchBlogPosts, fetchCategories, fetchClusters, fetchClusterPages } from "@/lib/cms";

const BASE_URL = "https://omg-games.com";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const [games, posts, categories, clusters] = await Promise.all([
          fetchGames(),
          fetchBlogPosts(),
          fetchCategories(),
          fetchClusters(),
        ]);

        const clusterPages = (
          await Promise.all(clusters.map((c) => fetchClusterPages(c.id).then((pages) => ({ c, pages }))))
        ).flatMap(({ c, pages }) =>
          pages.filter((p) => p.published !== false).map((p) => ({ path: `/clusters/${c.slug}/${p.slug}` })),
        );

        const entries = [
          { path: "/", changefreq: "weekly", priority: "1.0" },
          { path: "/games", changefreq: "weekly", priority: "0.9" },
          { path: "/blog", changefreq: "weekly", priority: "0.8" },
          ...games.map((g) => ({ path: `/games/${g.slug}`, changefreq: "weekly", priority: "0.9" })),
          ...posts.map((p) => ({ path: `/blog/${p.slug}`, changefreq: "monthly", priority: "0.7" })),
          ...categories.map((c) => ({ path: `/categories/${c.slug}`, changefreq: "monthly", priority: "0.6" })),
          ...clusters.map((c) => ({ path: `/clusters/${c.slug}`, changefreq: "monthly", priority: "0.6" })),
          ...clusterPages.map((p) => ({ ...p, changefreq: "monthly", priority: "0.5" })),
        ];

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
