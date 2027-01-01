import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import {
  fetchGames,
  fetchGuides,
  fetchBlogPosts,
  fetchCategories,
  fetchSiteSettings,
} from "@/lib/cms";

const BASE_URL = "https://omg-games.com";

// llms.txt for AI/answer engines (AEO) — a compact, machine-readable index
// of the site's primary content. See https://llmstxt.org/
export const Route = createFileRoute("/llms.txt")({
  server: {
    handlers: {
      GET: async () => {
        const [games, categories, posts, guides, settings] = await Promise.all([
          fetchGames(),
          fetchCategories(),
          fetchBlogPosts(),
          fetchGuides(),
          fetchSiteSettings(),
        ]);

        const lines: string[] = [
          `# ${settings.site_name || "OMG Games"}`,
          "",
          `> ${settings.default_description || "Free, instant browser games: party games, would you rather, brain teasers, and daily challenges. No installs, no signup, just play in your browser."}`,
          "",
          "## About",
          "",
          "OMG Games is a collection of free online browser games for playing alone, as a couple, with friends or with a team. All games run instantly in the browser with no downloads.",
          "",
          "## Types of games",
          "",
          ...categories.map((c) => `- [${c.title}](${BASE_URL}/${c.slug}): ${c.tagline}`),
          "",
          "## Games",
          "",
          ...games.map(
            (g) => `- [${g.title}](${BASE_URL}/games/${g.slug}): ${g.tagline || g.description}`,
          ),
          "",
          "## Blog",
          "",
          ...posts.map((p) => `- [${p.title}](${BASE_URL}/blog/${p.slug}): ${p.description}`),
          ...guides.map(
            (g) => `- [${g.title}](${BASE_URL}/blog/${g.slug}): ${g.seo_description ?? ""}`,
          ),
          "",
          "## Key pages",
          "",
          `- [All games](${BASE_URL}/games)`,
          `- [Blog](${BASE_URL}/blog)`,
          `- [Sitemap](${BASE_URL}/sitemap.xml)`,
          "",
        ];

        return new Response(lines.join("\n"), {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
