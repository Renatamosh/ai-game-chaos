// Shared CMS types + read helpers. Backed by Lovable Cloud tables.
import { supabase } from "@/integrations/supabase/client";
import type { SiteIndex } from "@/lib/site";
import { RETIRED_CATEGORIES, RETIRED_GAMES, RETIRED_GUIDES, withoutRetired } from "@/lib/retired";
import { shippedSite } from "@/lib/shipped";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = supabase as any;

export interface Game {
  id: string;
  slug: string;
  game_kind: string;
  title: string;
  tagline: string;
  description: string;
  category: string;
  time_label: string;
  emoji: string;
  keywords: string[];
  seo_title: string | null;
  seo_description: string | null;
  intro: string;
  outro: string;
  sort_order: number;
  published: boolean;
  image_url: string;
}
export interface GameContent {
  id: string;
  game_slug: string;
  kind: string;
  payload: Record<string, unknown> & Record<string, any>;
  sort_order: number;
}
export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  body_markdown: string;
  read_time: string;
  published_at: string;
  seo_title: string | null;
  seo_description: string | null;
  published: boolean;
  image_url: string;
  updated_at?: string;
}
export interface PageSection {
  id: string;
  page_key: string;
  slot_key: string;
  title: string;
  subtitle: string;
  body: string;
  cta_label: string;
  cta_href: string;
  sort_order: number;
  image_url: string;
}
export interface Category {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  description: string;
  seo_title: string | null;
  seo_description: string | null;
  sort_order: number;
  published: boolean;
}
export interface Cluster {
  id: string;
  slug: string;
  title: string;
  hero_copy: string;
  seo_title: string | null;
  seo_description: string | null;
  published: boolean;
  sort_order: number;
}
export interface ClusterPage {
  id: string;
  cluster_id: string;
  slug: string;
  title: string;
  body_markdown: string;
  seo_title: string | null;
  seo_description: string | null;
  published: boolean;
  sort_order: number;
}
export interface SiteSettings {
  site_name: string;
  site_tagline: string;
  default_description: string;
  social_image_url: string;
  robots_txt: string;
}

export async function fetchGames(): Promise<Game[]> {
  const shipped = await shippedSite();
  if (shipped) return shipped.games.filter((g) => g.published);
  const { data, error } = await sb
    .from("games")
    .select("*")
    .eq("published", true)
    .order("sort_order");
  if (error) throw error;
  return withoutRetired<Game>(data, RETIRED_GAMES);
}
export async function fetchAllGames(): Promise<Game[]> {
  const shipped = await shippedSite();
  if (shipped) return shipped.games;
  const { data, error } = await sb.from("games").select("*").order("sort_order");
  if (error) throw error;
  return withoutRetired<Game>(data, RETIRED_GAMES);
}
export async function fetchGame(slug: string): Promise<Game | null> {
  const shipped = await shippedSite();
  if (shipped) return shipped.games.find((g) => g.slug === slug) ?? null;
  const { data } = await sb.from("games").select("*").eq("slug", slug).maybeSingle();
  return (data as Game | null) ?? null;
}
export async function fetchGameContent(slug: string): Promise<GameContent[]> {
  const { data } = await sb
    .from("game_content")
    .select("*")
    .eq("game_slug", slug)
    .order("sort_order");
  return (data as GameContent[]) ?? [];
}
export async function fetchSections(pageKey: string): Promise<PageSection[]> {
  const shipped = await shippedSite();
  if (shipped?.sections[pageKey]) return shipped.sections[pageKey];
  const { data } = await sb
    .from("page_sections")
    .select("*")
    .eq("page_key", pageKey)
    .order("sort_order");
  return (data as PageSection[]) ?? [];
}
export async function fetchBlogPosts(): Promise<BlogPost[]> {
  const shipped = await shippedSite();
  if (shipped) return shipped.posts.filter((p) => p.published);
  const { data } = await sb
    .from("blog_posts")
    .select("*")
    .eq("published", true)
    .order("published_at", { ascending: false });
  return (data as BlogPost[]) ?? [];
}
/** Links to the published ones of these posts, in this order. */
/** Links to the published articles named in a list like "fun-dilemmas strategy", in that order. */
export async function fetchPostLinks(list: string): Promise<{ title: string; href: string }[]> {
  const slugs = [...new Set(list.split(/[\s,]+/).filter(Boolean))];
  if (!slugs.length) return [];
  const posts = (await fetchBlogPosts()).filter((p) => slugs.includes(p.slug));
  return slugs.flatMap((slug) =>
    posts.filter((p) => p.slug === slug).map((p) => ({ title: p.title, href: `/blog/${slug}` })),
  );
}
export async function fetchBlogPost(slug: string): Promise<BlogPost | null> {
  const shipped = await shippedSite();
  if (shipped) return shipped.posts.find((p) => p.slug === slug) ?? null;
  const { data } = await sb.from("blog_posts").select("*").eq("slug", slug).maybeSingle();
  return (data as BlogPost | null) ?? null;
}
export async function fetchCategories(): Promise<Category[]> {
  const shipped = await shippedSite();
  if (shipped) return shipped.categories.filter((c) => c.published);
  const { data } = await sb
    .from("categories")
    .select("*")
    .eq("published", true)
    .order("sort_order");
  return withoutRetired<Category>(data, RETIRED_CATEGORIES);
}
export async function fetchCategoryBySlug(slug: string): Promise<Category | null> {
  if (RETIRED_CATEGORIES.includes(slug)) return null;
  const shipped = await shippedSite();
  if (shipped) return shipped.categories.find((c) => c.slug === slug) ?? null;
  const { data } = await sb.from("categories").select("*").eq("slug", slug).maybeSingle();
  return (data as Category | null) ?? null;
}
export async function fetchGamesForCategory(categoryId: string): Promise<Game[]> {
  const shipped = await shippedSite();
  if (shipped) {
    const ids = shipped.members[categoryId] ?? [];
    return shipped.games.filter((g) => ids.includes(g.id));
  }
  const { data } = await sb
    .from("games_categories")
    .select("games(*)")
    .eq("category_id", categoryId);
  const games = ((data as Array<{ games: Game }>) ?? []).map((r) => r.games).filter(Boolean);
  return withoutRetired(games, RETIRED_GAMES);
}
export async function fetchClusters(): Promise<Cluster[]> {
  const shipped = await shippedSite();
  if (shipped) return shipped.clusters.filter((c) => c.published);
  const { data } = await sb.from("clusters").select("*").eq("published", true).order("sort_order");
  return (data as Cluster[]) ?? [];
}
export async function fetchClusterBySlug(slug: string): Promise<Cluster | null> {
  const shipped = await shippedSite();
  if (shipped) return shipped.clusters.find((c) => c.slug === slug) ?? null;
  const { data } = await sb.from("clusters").select("*").eq("slug", slug).maybeSingle();
  return (data as Cluster | null) ?? null;
}
export async function fetchClusterPages(clusterId: string): Promise<ClusterPage[]> {
  const shipped = await shippedSite();
  if (shipped) return shipped.guides.filter((g) => g.cluster_id === clusterId);
  const { data } = await sb
    .from("cluster_pages")
    .select("*")
    .eq("cluster_id", clusterId)
    .order("sort_order");
  return withoutRetired<ClusterPage>(data, RETIRED_GUIDES);
}
export async function fetchClusterPage(
  clusterId: string,
  slug: string,
): Promise<ClusterPage | null> {
  const shipped = await shippedSite();
  if (shipped)
    return shipped.guides.find((g) => g.cluster_id === clusterId && g.slug === slug) ?? null;
  const { data } = await sb
    .from("cluster_pages")
    .select("*")
    .eq("cluster_id", clusterId)
    .eq("slug", slug)
    .maybeSingle();
  return (data as ClusterPage | null) ?? null;
}
export async function fetchSiteSettings(): Promise<SiteSettings> {
  const { data } = await sb.from("site_settings").select("*").eq("id", 1).maybeSingle();
  const settings = (data as SiteSettings | null) ?? {
    site_name: "OMG Games",
    site_tagline: "",
    default_description: "",
    social_image_url: "",
    robots_txt: "User-agent: *\nAllow: /\nSitemap: /sitemap.xml",
  };
  return (await shippedSite())?.settings(settings) ?? settings;
}

/** Where an old address now lives, if a page was moved in the CMS. */
export async function fetchRedirect(path: string): Promise<string | null> {
  const shipped = await shippedSite();
  if (shipped?.redirects[path]) return shipped.redirects[path];
  const { data } = await sb
    .from("page_sections")
    .select("cta_href")
    .eq("page_key", "redirects")
    .eq("slot_key", path)
    .maybeSingle();
  return (data?.cta_href as string | undefined) || null;
}
/** Crawl flags ("noindex nofollow blocked") saved for each page, by page key. */
export async function fetchCrawlFlags(): Promise<Map<string, string>> {
  const { data, error } = await sb
    .from("page_sections")
    .select("page_key,cta_label")
    .eq("slot_key", "seo")
    .neq("cta_label", "");
  // Without the flags a hidden page would be listed, so callers must know this failed.
  if (error) throw error;
  return new Map(
    ((data as { page_key: string; cta_label: string }[]) ?? []).map((r) => [
      r.page_key,
      r.cta_label,
    ]),
  );
}
/** The games, categories and card details shown on every page. */
export async function fetchSiteIndex(): Promise<SiteIndex> {
  const [shipped, games, categories, links, cards, privacy] = await Promise.all([
    shippedSite(),
    fetchGames(),
    fetchCategories(),
    sb.from("games_categories").select("game_id,category_id"),
    sb
      .from("page_sections")
      .select("page_key,slot_key,title")
      .in("slot_key", ["game", "alt:cover"]),
    fetchStandalonePage("privacy-policy"),
  ]);
  const members: SiteIndex["members"] = shipped?.members ?? {};
  if (!shipped)
    for (const l of (links.data ?? []) as { game_id: string; category_id: string }[])
      (members[l.category_id] ??= []).push(l.game_id);
  const saved = ((cards.data ?? []) as PageSection[]).filter((c) => !shipped?.sections[c.page_key]);
  const rows = [...saved, ...Object.values(shipped?.sections ?? {}).flat()];
  const titles = (slot: string) =>
    Object.fromEntries(rows.filter((c) => c.slot_key === slot).map((c) => [c.page_key, c.title]));
  return {
    games,
    categories,
    members,
    players: titles("game"),
    alts: titles("alt:cover"),
    hasPrivacyPolicy: Boolean(privacy),
  };
}

// Standalone pages (/about, /contact…) have no table of their own. Each is one
// page_sections row with slot "page": title = H1, subtitle = address,
// body = main text, cta_label = "published" or "draft".
export interface StandalonePage {
  page_key: string;
  slug: string;
  title: string;
  body: string;
  image_url: string;
  published: boolean;
  updated_at?: string;
}
export function toStandalonePage(row: PageSection & { updated_at?: string }): StandalonePage {
  return {
    page_key: row.page_key,
    slug: row.subtitle,
    title: row.title,
    body: row.body,
    image_url: row.image_url ?? "",
    published: row.cta_label === "published",
    updated_at: row.updated_at,
  };
}
export async function fetchStandalonePages(): Promise<StandalonePage[]> {
  const shipped = await shippedSite();
  if (shipped) return shipped.pages;
  const { data } = await sb
    .from("page_sections")
    .select("*")
    .eq("slot_key", "page")
    .eq("cta_label", "published");
  return ((data as PageSection[]) ?? []).map(toStandalonePage);
}
export async function fetchStandalonePage(slug: string): Promise<StandalonePage | null> {
  const shipped = await shippedSite();
  if (shipped) return shipped.pages.find((p) => p.slug === slug) ?? null;
  const { data } = await sb
    .from("page_sections")
    .select("*")
    .eq("slot_key", "page")
    .eq("subtitle", slug)
    .eq("cta_label", "published")
    .limit(1);
  const row = (data as PageSection[] | null)?.[0];
  return row ? toStandalonePage(row) : null;
}

export function getSection(rows: PageSection[], key: string): PageSection | undefined {
  return rows.find((r) => r.slot_key === key);
}
