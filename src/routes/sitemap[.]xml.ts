import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { CRAWL_FILE_CACHE, listPublicPages, sitemapXml } from "@/lib/site-index";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () =>
        new Response(sitemapXml(await listPublicPages()), {
          headers: { "Content-Type": "application/xml", "Cache-Control": CRAWL_FILE_CACHE },
        }),
    },
  },
});
