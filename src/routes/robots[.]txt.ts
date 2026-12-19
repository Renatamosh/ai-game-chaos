import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { fetchSiteSettings } from "@/lib/cms";
import { excludeAdminFromRobots } from "@/lib/admin-access";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async () => {
        const settings = await fetchSiteSettings();
        const body =
          (settings.robots_txt && settings.robots_txt.trim()) ||
          "User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: https://omg-games.com/sitemap.xml";
        return new Response(excludeAdminFromRobots(body), {
          headers: { "Content-Type": "text/plain", "Cache-Control": "public, max-age=3600" },
        });
      },
    },
  },
});
