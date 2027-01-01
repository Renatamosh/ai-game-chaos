import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { CRAWL_FILE_CACHE, listPublicPages, sitemapTxt } from "@/lib/site-index";

export const Route = createFileRoute("/sitemap.txt")({
  server: {
    handlers: {
      GET: async () =>
        new Response(sitemapTxt(await listPublicPages()), {
          headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": CRAWL_FILE_CACHE },
        }),
    },
  },
});
