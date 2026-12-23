// Shared CMS types + read helpers. Backed by Lovable Cloud tables.
import { supabase } from "@/integrations/supabase/client";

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
  const { data, error } = await sb.from("games").select("*").eq("published", true).order("sort_order");
  if (error) throw error;
  return data ?? [];
}
export async function fetchAllGames(): Promise<Game[]> {
  const { data, error } = await sb.from("games").select("*").order("sort_order");
  if (error) throw error;
  return data ?? [];
}
export async function fetchGame(slug: string): Promise<Game | null> {
  const { data } = await sb.from("games").select("*").eq("slug", slug).maybeSingle();
  return (data as Game | null) ?? null;
}
export async function fetchGameContent(slug: string): Promise<GameContent[]> {
  const { data } = await sb.from("game_content").select("*").eq("game_slug", slug).order("sort_order");
  return (data as GameContent[]) ?? [];
}
export async function fetchSections(pageKey: string): Promise<PageSection[]> {
  const { data } = await sb.from("page_sections").select("*").eq("page_key", pageKey).order("sort_order");
  return (data as PageSection[]) ?? [];
}
export async function fetchBlogPosts(): Promise<BlogPost[]> {
  const { data } = await sb.from("blog_posts").select("*").eq("published", true).order("published_at", { ascending: false });
  return (data as BlogPost[]) ?? [];
}
export async function fetchBlogPost(slug: string): Promise<BlogPost | null> {
  const { data } = await sb.from("blog_posts").select("*").eq("slug", slug).maybeSingle();
  return (data as BlogPost | null) ?? null;
}
export async function fetchCategories(): Promise<Category[]> {
  const { data } = await sb.from("categories").select("*").eq("published", true).order("sort_order");
  return (data as Category[]) ?? [];
}
export async function fetchCategoryBySlug(slug: string): Promise<Category | null> {
  const { data } = await sb.from("categories").select("*").eq("slug", slug).maybeSingle();
  return (data as Category | null) ?? null;
}
export async function fetchGamesForCategory(categoryId: string): Promise<Game[]> {
  const { data } = await sb
    .from("games_categories")
    .select("games(*)")
    .eq("category_id", categoryId);
  return ((data as Array<{ games: Game }>) ?? []).map((r) => r.games).filter(Boolean);
}
export async function fetchClusters(): Promise<Cluster[]> {
  const { data } = await sb.from("clusters").select("*").eq("published", true).order("sort_order");
  return (data as Cluster[]) ?? [];
}
export async function fetchClusterBySlug(slug: string): Promise<Cluster | null> {
  const { data } = await sb.from("clusters").select("*").eq("slug", slug).maybeSingle();
  return (data as Cluster | null) ?? null;
}
export async function fetchClusterPages(clusterId: string): Promise<ClusterPage[]> {
  const { data } = await sb.from("cluster_pages").select("*").eq("cluster_id", clusterId).order("sort_order");
  return (data as ClusterPage[]) ?? [];
}
export async function fetchClusterPage(clusterId: string, slug: string): Promise<ClusterPage | null> {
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
  return (
    (data as SiteSettings | null) ?? {
      site_name: "OMG Games",
      site_tagline: "",
      default_description: "",
      social_image_url: "",
      robots_txt: "User-agent: *\nAllow: /\nSitemap: /sitemap.xml",
    }
  );
}

/** Where an old address now lives, if a page was moved in the CMS. */
export async function fetchRedirect(path: string): Promise<string | null> {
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
    ((data as { page_key: string; cta_label: string }[]) ?? []).map((r) => [r.page_key, r.cta_label]),
  );
}
/** Alt text written for the fixed images of every page, as "<page key>|<image name>" → text. */
export async function fetchImageAlts(): Promise<Record<string, string>> {
  const { data } = await sb.from("page_sections").select("page_key,slot_key,title").like("slot_key", "alt:%");
  return Object.fromEntries(
    ((data as { page_key: string; slot_key: string; title: string }[]) ?? []).map((r) => [
      `${r.page_key}|${r.slot_key.slice("alt:".length)}`,
      r.title,
    ]),
  );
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
  const { data } = await sb.from("page_sections").select("*").eq("slot_key", "page").eq("cta_label", "published");
  return ((data as PageSection[]) ?? []).map(toStandalonePage);
}
export async function fetchStandalonePage(slug: string): Promise<StandalonePage | null> {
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
