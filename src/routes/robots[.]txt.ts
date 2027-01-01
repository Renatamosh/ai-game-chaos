import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { fetchSiteSettings } from "@/lib/cms";
import { CRAWL_FILE_CACHE, listPublicPages, robotsTxt } from "@/lib/site-index";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async () => {
        // Google stops crawling a site whose robots.txt fails, so an unreadable
        // page list must not take the general rules down with it.
        const [settings, pages] = await Promise.all([
          fetchSiteSettings(),
          listPublicPages().catch(() => []),
        ]);
        const rules = settings.robots_txt?.trim() || "User-agent: *\nAllow: /";
        const blocked = pages.filter((p) => p.flags.blocked).map((p) => p.path);
        return new Response(robotsTxt(rules, blocked), {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": CRAWL_FILE_CACHE },
        });
      },
    },
  },
});
