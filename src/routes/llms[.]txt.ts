import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { fetchGames, fetchBlogPosts, fetchSiteSettings } from "@/lib/cms";

const BASE_URL = "https://omg-games.com";

// llms.txt for AI/answer engines (AEO) — a compact, machine-readable index
// of the site's primary content. See https://llmstxt.org/
export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: async () => {
        const [games, posts, settings] = await Promise.all([
          fetchGames(),
          fetchBlogPosts(),
          fetchSiteSettings(),
        ]);

        const lines: string[] = [
          `# ${settings.site_name || "OMG Games"}`,
          "",
          `> ${settings.default_description || "Free, instant, AI-powered browser games — party games, would you rather, AI story adventures, and daily challenges. No installs, no signup, just play in your browser."}`,
          "",
          "## About",
          "",
          "OMG Games is a collection of free online browser games designed for quick, social, and viral play. All games run instantly in the browser with no downloads.",
          "",
          "## Games",
          "",
          ...games.map((g) => `- [${g.title}](${BASE_URL}/games/${g.slug}): ${g.tagline || g.description}`),
          "",
          "## Blog",
          "",
          ...posts.map((p) => `- [${p.title}](${BASE_URL}/blog/${p.slug}): ${p.description}`),
          "",
          "## Key pages",
          "",
          `- [All games](${BASE_URL}/games)`,
          `- [Blog](${BASE_URL}/blog)`,
          `- [Sitemap](${BASE_URL}/sitemap.xml)`,
          "",
        ];

        return new Response(lines.join("\n"), {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
