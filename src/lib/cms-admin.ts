// Admin write helpers. RLS policies on the server enforce that only users
// with role='admin' can mutate these tables — these helpers just wrap the
// supabase calls so the admin UI stays compact.
import { supabase } from "@/integrations/supabase/client";
import type {
  BlogPost,
  Category,
  Cluster,
  ClusterPage,
  Game,
  GameContent,
  PageSection,
  SiteSettings,
} from "@/lib/cms";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = supabase as any;

export async function upsertGame(row: Partial<Game> & { slug: string }) {
  const { error } = await sb.from("games").upsert(row, { onConflict: "slug" });
  if (error) throw error;
}
export async function deleteGame(slug: string) {
  const { error } = await sb.from("games").delete().eq("slug", slug);
  if (error) throw error;
}

export async function upsertGameContent(row: Partial<GameContent> & { game_slug: string; kind: string }) {
  if (row.id) {
    const { error } = await sb.from("game_content").update(row).eq("id", row.id);
    if (error) throw error;
  } else {
    const { error } = await sb.from("game_content").insert(row);
    if (error) throw error;
  }
}
export async function deleteGameContent(id: string) {
  const { error } = await sb.from("game_content").delete().eq("id", id);
  if (error) throw error;
}

export async function upsertBlogPost(row: Partial<BlogPost> & { slug: string }) {
  const { error } = await sb.from("blog_posts").upsert(row, { onConflict: "slug" });
  if (error) throw error;
}
export async function deleteBlogPost(slug: string) {
  const { error } = await sb.from("blog_posts").delete().eq("slug", slug);
  if (error) throw error;
}

export async function upsertSection(row: Partial<PageSection> & { page_key: string; slot_key: string }) {
  const { error } = await sb
    .from("page_sections")
    .upsert(row, { onConflict: "page_key,slot_key" });
  if (error) throw error;
}
export async function deleteSection(id: string) {
  const { error } = await sb.from("page_sections").delete().eq("id", id);
  if (error) throw error;
}

export async function upsertCategory(row: Partial<Category> & { slug: string }) {
  const { error } = await sb.from("categories").upsert(row, { onConflict: "slug" });
  if (error) throw error;
}
export async function deleteCategory(slug: string) {
  const { error } = await sb.from("categories").delete().eq("slug", slug);
  if (error) throw error;
}

export async function upsertCluster(row: Partial<Cluster> & { slug: string }) {
  const { error } = await sb.from("clusters").upsert(row, { onConflict: "slug" });
  if (error) throw error;
}
export async function deleteCluster(slug: string) {
  const { error } = await sb.from("clusters").delete().eq("slug", slug);
  if (error) throw error;
}

export async function upsertClusterPage(row: Partial<ClusterPage> & { cluster_id: string; slug: string }) {
  if (row.id) {
    const { error } = await sb.from("cluster_pages").update(row).eq("id", row.id);
    if (error) throw error;
  } else {
    const { error } = await sb.from("cluster_pages").insert(row);
    if (error) throw error;
  }
}
export async function deleteClusterPage(id: string) {
  const { error } = await sb.from("cluster_pages").delete().eq("id", id);
  if (error) throw error;
}

export async function updateSettings(row: Partial<SiteSettings>) {
  const { error } = await sb.from("site_settings").upsert({ id: 1, ...row }, { onConflict: "id" });
  if (error) throw error;
}

export async function getMyRole(): Promise<"admin" | "user" | null> {
  const { data: auth } = await sb.auth.getUser();
  const userId = auth?.user?.id;
  if (!userId) return null;
  const { data } = await sb.from("user_roles").select("role").eq("user_id", userId).maybeSingle();
  return (data?.role as "admin" | "user" | null) ?? "user";
}
