// Which public addresses search engines should know about. sitemap.xml, sitemap.txt
// and robots.txt are all built from this list on request, so they follow every
// change made in the CMS without being edited.
import {
  fetchBlogPosts,
  fetchCategories,
  fetchClusterPages,
  fetchClusters,
  fetchCrawlFlags,
  fetchGames,
  fetchStandalonePages,
} from "@/lib/cms";
import { excludeAdminFromRobots } from "@/lib/admin-access";
import { crawlFlags, SITE_URL, type CrawlFlag } from "@/lib/page-content";

export interface PublicPage {
  key: string;
  path: string;
  changefreq: string;
  priority: string;
  flags: Record<CrawlFlag, boolean>;
}

/** Changes made in the CMS reach search engines within this many seconds. */
export const CRAWL_FILE_CACHE = "public, max-age=300";

export async function listPublicPages(): Promise<PublicPage[]> {
  const [games, posts, categories, clusters, pages, flags] = await Promise.all([
    fetchGames(),
    fetchBlogPosts(),
    fetchCategories(),
    fetchClusters(),
    fetchStandalonePages(),
    fetchCrawlFlags(),
  ]);
  const guides = await Promise.all(clusters.map((c) => fetchClusterPages(c.id)));
  const page = (key: string, path: string, changefreq: string, priority: string): PublicPage => ({
    key,
    path,
    changefreq,
    priority,
    flags: crawlFlags(flags.get(key)),
  });
  return [
    page("home", "/", "weekly", "1.0"),
    page("games-index", "/games", "weekly", "0.9"),
    page("blog-index", "/blog", "weekly", "0.8"),
    ...games.map((g) => page(`game:${g.slug}`, `/games/${g.slug}`, "weekly", "0.9")),
    ...posts.map((p) => page(`post:${p.id}`, `/blog/${p.slug}`, "monthly", "0.7")),
    ...categories.map((c) => page(`category:${c.id}`, `/categories/${c.slug}`, "monthly", "0.6")),
    ...clusters.map((c) => page(`cluster:${c.id}`, `/clusters/${c.slug}`, "monthly", "0.6")),
    ...clusters.flatMap((c, i) =>
      guides[i]
        .filter((g) => g.published !== false)
        .map((g) => page(`guide:${g.id}`, `/clusters/${c.slug}/${g.slug}`, "monthly", "0.5")),
    ),
    ...pages.map((p) => page(p.page_key, `/${p.slug}`, "monthly", "0.5")),
  ];
}

/** Pages hidden with noindex or blocked in robots.txt don't belong in a sitemap. */
export function sitemapPages(pages: PublicPage[]): PublicPage[] {
  return pages.filter((p) => !p.flags.noindex && !p.flags.blocked);
}

export function sitemapXml(pages: PublicPage[]): string {
  const urls = sitemapPages(pages)
    .map(
      (p) =>
        `  <url>\n    <loc>${SITE_URL}${p.path}</loc>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
}

/** One full address per line, the text format search engines accept. */
export function sitemapTxt(pages: PublicPage[]): string {
  return sitemapPages(pages)
    .map((p) => `${SITE_URL}${p.path}\n`)
    .join("");
}

/** The rules from Site settings, plus the pages blocked one by one and both sitemaps. */
export function robotsTxt(rules: string, blockedPaths: string[]): string {
  // "$" ends the address, so blocking /blog/a leaves /blog/a-longer-name alone.
  const blocked = blockedPaths.flatMap((p) => [`Disallow: ${p}$`, `Disallow: ${p}?`]);
  const lines = excludeAdminFromRobots(rules)
    .split("\n")
    .filter((line) => !/^\s*Sitemap:\s*(https:\/\/omg-games\.com)?\/sitemap\.(xml|txt)\s*$/i.test(line));
  // Crawlers obey only the group that names them, so every group gets the blocked pages.
  const out = lines.flatMap((line, i) =>
    /^\s*User-agent:/i.test(line) && !/^\s*User-agent:/i.test(lines[i + 1] ?? "")
      ? [line, ...blocked]
      : [line],
  );
  return `${out.join("\n").trim()}\n\nSitemap: ${SITE_URL}/sitemap.xml\nSitemap: ${SITE_URL}/sitemap.txt\n`;
}
