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
export async function fetchAllGameContent(): Promise<GameContent[]> {
  const { data } = await sb.from("game_content").select("*").order("game_slug").order("sort_order");
  return (data as GameContent[]) ?? [];
}
export async function fetchSections(pageKey: string): Promise<PageSection[]> {
  const { data } = await sb.from("page_sections").select("*").eq("page_key", pageKey).order("sort_order");
  return (data as PageSection[]) ?? [];
}
export async function fetchAllSections(): Promise<PageSection[]> {
  const { data } = await sb.from("page_sections").select("*").order("page_key").order("sort_order");
  return (data as PageSection[]) ?? [];
}
export async function fetchBlogPosts(): Promise<BlogPost[]> {
  const { data } = await sb.from("blog_posts").select("*").eq("published", true).order("published_at", { ascending: false });
  return (data as BlogPost[]) ?? [];
}
export async function fetchAllBlogPosts(): Promise<BlogPost[]> {
  const { data } = await sb.from("blog_posts").select("*").order("published_at", { ascending: false });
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
export async function fetchAllCategories(): Promise<Category[]> {
  const { data } = await sb.from("categories").select("*").order("sort_order");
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
export async function fetchAllClusters(): Promise<Cluster[]> {
  const { data } = await sb.from("clusters").select("*").order("sort_order");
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

export function sectionMap(rows: PageSection[]): Record<string, PageSection> {
  const m: Record<string, PageSection> = {};
  rows.forEach((r) => {
    m[r.slot_key] = r;
  });
  return m;
}

export function getSection(rows: PageSection[], key: string): PageSection | undefined {
  return rows.find((r) => r.slot_key === key);
}

// All the page keys the CMS knows about — keep in sync with seeded sections.
// New page keys can be added by inserting a row in the admin.
export const KNOWN_PAGE_KEYS = [
  "home",
  "games-index",
  "blog-index",
  "footer",
] as const;
