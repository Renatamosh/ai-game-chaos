// On-page content editor. Signed-in admins get an "Edit page" button on every
// page; it opens a side panel with the editable records behind whatever page
// they're on (sections, game copy, blog post, category, cluster, footer,
// settings) and saves straight back to the CMS tables.
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useRouterState } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  fetchBlogPost,
  fetchCategoryBySlug,
  fetchClusterBySlug,
  fetchClusterPage,
  fetchGame,
  fetchSections,
  fetchSiteSettings,
  type PageSection,
} from "@/lib/cms";
import {
  getMyRole,
  updateSettings,
  upsertBlogPost,
  upsertCategory,
  upsertCluster,
  upsertClusterPage,
  upsertGame,
  upsertSection,
} from "@/lib/cms-admin";

type FieldKind = "text" | "long";
interface FieldDef {
  key: string;
  label: string;
  kind: FieldKind;
}
interface EditGroup {
  id: string;
  label: string;
  fields: FieldDef[];
  values: Record<string, string>;
  save: (values: Record<string, string>) => Promise<void>;
}

const SECTION_FIELDS: FieldDef[] = [
  { key: "title", label: "Heading", kind: "text" },
  { key: "subtitle", label: "Subheading", kind: "text" },
  { key: "body", label: "Text", kind: "long" },
  { key: "cta_label", label: "Button label", kind: "text" },
  { key: "cta_href", label: "Button link", kind: "text" },
  { key: "image_url", label: "Image URL", kind: "text" },
];

function sectionGroup(row: PageSection): EditGroup {
  return {
    id: `section:${row.id}`,
    label: `Section · ${row.slot_key}`,
    fields: SECTION_FIELDS,
    values: Object.fromEntries(
      SECTION_FIELDS.map((f) => [f.key, (row as unknown as Record<string, string>)[f.key] ?? ""]),
    ),
    save: async (v) =>
      upsertSection({ ...row, ...v, page_key: row.page_key, slot_key: row.slot_key }),
  };
}

async function buildGroups(pathname: string): Promise<EditGroup[]> {
  const groups: EditGroup[] = [];
  const parts = pathname.replace(/\/+$/, "").split("/").filter(Boolean);

  const addSections = async (pageKey: string) => {
    const rows = await fetchSections(pageKey);
    rows.forEach((r) => groups.push(sectionGroup(r)));
  };

  if (parts.length === 0) {
    await addSections("home");
  } else if (parts[0] === "games" && parts.length === 1) {
    await addSections("games-index");
  } else if (parts[0] === "games" && parts[1]) {
    const slug = parts[1];
    const game = await fetchGame(slug);
    if (game) {
      const fields: FieldDef[] = [
        { key: "title", label: "Game title", kind: "text" },
        { key: "tagline", label: "Tagline", kind: "text" },
        { key: "description", label: "Description", kind: "long" },
        { key: "intro", label: "Intro copy", kind: "long" },
        { key: "outro", label: "Closing copy", kind: "long" },
        { key: "seo_title", label: "Search title", kind: "text" },
        { key: "seo_description", label: "Search description", kind: "long" },
        { key: "image_url", label: "Cover image URL", kind: "text" },
      ];
      groups.push({
        id: `game:${game.slug}`,
        label: "Game page",
        fields,
        values: Object.fromEntries(
          fields.map((f) => [f.key, (game as unknown as Record<string, string>)[f.key] ?? ""]),
        ),
        save: async (v) => upsertGame({ ...game, ...v, slug: game.slug }),
      });
    }
    await addSections(`game:${slug}`);
  } else if (parts[0] === "blog" && parts.length === 1) {
    await addSections("blog-index");
  } else if (parts[0] === "blog" && parts[1]) {
    const post = await fetchBlogPost(parts[1]);
    if (post) {
      const fields: FieldDef[] = [
        { key: "title", label: "Post title", kind: "text" },
        { key: "description", label: "Summary", kind: "long" },
        { key: "body_markdown", label: "Article text", kind: "long" },
        { key: "read_time", label: "Read time", kind: "text" },
        { key: "seo_title", label: "Search title", kind: "text" },
        { key: "seo_description", label: "Search description", kind: "long" },
      ];
      groups.push({
        id: `post:${post.slug}`,
        label: "Blog post",
        fields,
        values: Object.fromEntries(
          fields.map((f) => [f.key, (post as unknown as Record<string, string>)[f.key] ?? ""]),
        ),
        save: async (v) => upsertBlogPost({ ...post, ...v, slug: post.slug }),
      });
    }
  } else if (parts[0] === "categories" && parts[1]) {
    const cat = await fetchCategoryBySlug(parts[1]);
    if (cat) {
      const fields: FieldDef[] = [
        { key: "title", label: "Category title", kind: "text" },
        { key: "tagline", label: "Tagline", kind: "text" },
        { key: "description", label: "Description", kind: "long" },
        { key: "seo_title", label: "Search title", kind: "text" },
        { key: "seo_description", label: "Search description", kind: "long" },
      ];
      groups.push({
        id: `cat:${cat.slug}`,
        label: "Category page",
        fields,
        values: Object.fromEntries(
          fields.map((f) => [f.key, (cat as unknown as Record<string, string>)[f.key] ?? ""]),
        ),
        save: async (v) => upsertCategory({ ...cat, ...v, slug: cat.slug }),
      });
    }
  } else if (parts[0] === "clusters" && parts[1]) {
    const cluster = await fetchClusterBySlug(parts[1]);
    if (cluster) {
      const fields: FieldDef[] = [
        { key: "title", label: "Hub title", kind: "text" },
        { key: "hero_copy", label: "Hub intro", kind: "long" },
        { key: "seo_title", label: "Search title", kind: "text" },
        { key: "seo_description", label: "Search description", kind: "long" },
      ];
      groups.push({
        id: `cluster:${cluster.slug}`,
        label: "Hub page",
        fields,
        values: Object.fromEntries(
          fields.map((f) => [f.key, (cluster as unknown as Record<string, string>)[f.key] ?? ""]),
        ),
        save: async (v) => upsertCluster({ ...cluster, ...v, slug: cluster.slug }),
      });
      if (parts[2]) {
        const page = await fetchClusterPage(cluster.id, parts[2]);
        if (page) {
          const fields2: FieldDef[] = [
            { key: "title", label: "Page title", kind: "text" },
            { key: "body_markdown", label: "Page text", kind: "long" },
            { key: "seo_title", label: "Search title", kind: "text" },
            { key: "seo_description", label: "Search description", kind: "long" },
          ];
          groups.push({
            id: `cpage:${page.id}`,
            label: "Article",
            fields: fields2,
            values: Object.fromEntries(
              fields2.map((f) => [f.key, (page as unknown as Record<string, string>)[f.key] ?? ""]),
            ),
            save: async (v) =>
              upsertClusterPage({ ...page, ...v, cluster_id: page.cluster_id, slug: page.slug }),
          });
        }
      }
    }
  }

  // Footer + site-wide text are editable from anywhere.
  await addSections("footer");
  const settings = await fetchSiteSettings();
  const sFields: FieldDef[] = [
    { key: "site_name", label: "Site name", kind: "text" },
    { key: "site_tagline", label: "Site tagline", kind: "text" },
    { key: "default_description", label: "Default search description", kind: "long" },
  ];
  groups.push({
    id: "settings",
    label: "Site-wide",
    fields: sFields,
    values: Object.fromEntries(
      sFields.map((f) => [f.key, (settings as unknown as Record<string, string>)[f.key] ?? ""]),
    ),
    save: async (v) => updateSettings({ ...settings, ...v }),
  });

  return groups;
}

export function InlineEditor() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [open, setOpen] = useState(false);
  const [groups, setGroups] = useState<EditGroup[] | null>(null);
  const [draft, setDraft] = useState<Record<string, Record<string, string>>>({});
  const [saving, setSaving] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    let active = true;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const auth = (supabase as any).auth;
    const check = async () => {
      const { data } = await auth.getSession();
      if (!data.session) {
        if (active) setIsAdmin(false);
        return;
      }
      const role = await getMyRole();
      if (active) setIsAdmin(role === "admin");
    };
    void check();
    const { data: sub } = auth.onAuthStateChange(() => void check());
    return () => {
      active = false;
      sub?.subscription?.unsubscribe?.();
    };
  }, []);

  const load = useCallback(async () => {
    setGroups(null);
    try {
      const g = await buildGroups(pathname);
      setGroups(g);
      setDraft(Object.fromEntries(g.map((x) => [x.id, { ...x.values }])));
    } catch (err) {
      toast.error((err as Error).message);
      setGroups([]);
    }
  }, [pathname]);

  useEffect(() => {
    if (open) void load();
  }, [open, load]);

  const dirty = useMemo(
    () => (groups ?? []).filter((g) => g.fields.some((f) => (draft[g.id]?.[f.key] ?? "") !== g.values[f.key])),
    [groups, draft],
  );

  async function saveAll() {
    if (!dirty.length) return;
    setSaving(true);
    try {
      for (const g of dirty) await g.save(draft[g.id] ?? {});
      await queryClient.invalidateQueries();
      await router.invalidate();
      toast.success("Saved. The page is updated.");
      await load();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  // ---- Click-to-edit mode ----
  const [pickMode, setPickMode] = useState(false);
  const [target, setTarget] = useState<{
    groupId: string;
    field: FieldDef;
    value: string;
    x: number;
    y: number;
  } | null>(null);

  useEffect(() => {
    if (pickMode && !groups) void load();
  }, [pickMode, groups, load]);

  useEffect(() => {
    if (!pickMode) return;
    document.body.style.cursor = "crosshair";
    const norm = (s: string) => s.replace(/\s+/g, " ").trim();

    const findMatch = (el: HTMLElement) => {
      const all = (groups ?? []).flatMap((g) =>
        g.fields.map((f) => ({ groupId: g.id, field: f, value: (draft[g.id]?.[f.key] ?? g.values[f.key] ?? "") })),
      ).filter((x) => norm(x.value).length > 1);
      let node: HTMLElement | null = el;
      for (let i = 0; i < 6 && node; i++) {
        const text = norm(node.innerText ?? node.textContent ?? "");
        if (text) {
          const exact = all.find((x) => norm(x.value) === text);
          if (exact) return exact;
          const partial = all.find((x) => text.includes(norm(x.value)) && norm(x.value).length > text.length * 0.5);
          if (partial) return partial;
        }
        node = node.parentElement;
      }
      return null;
    };

    const onOver = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      document.querySelectorAll("[data-omg-hover]").forEach((n) => {
        (n as HTMLElement).style.outline = "";
        n.removeAttribute("data-omg-hover");
      });
      if (el.closest("[data-omg-editor]")) return;
      const m = findMatch(el);
      if (!m) return;
      let node: HTMLElement | null = el;
      for (let i = 0; i < 6 && node; i++) {
        if (norm(node.innerText ?? "").includes(norm(m.value))) break;
        node = node.parentElement;
      }
      if (node) {
        node.setAttribute("data-omg-hover", "1");
        node.style.outline = "2px dashed hsl(var(--primary))";
      }
    };

    const onClick = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("[data-omg-editor]")) return;
      e.preventDefault();
      e.stopPropagation();
      const m = findMatch(el);
      if (!m) {
        toast.error("That text isn't editable yet — use “Edit page” for the full list.");
        return;
      }
      setTarget({ ...m, x: e.clientX, y: e.clientY });
    };

    document.addEventListener("mouseover", onOver, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.body.style.cursor = "";
      document.removeEventListener("mouseover", onOver, true);
      document.removeEventListener("click", onClick, true);
      document.querySelectorAll("[data-omg-hover]").forEach((n) => {
        (n as HTMLElement).style.outline = "";
        n.removeAttribute("data-omg-hover");
      });
    };
  }, [pickMode, groups, draft]);

  async function saveOne() {
    if (!target) return;
    const group = (groups ?? []).find((g) => g.id === target.groupId);
    if (!group) return;
    setSaving(true);
    try {
      await group.save({ ...group.values, ...(draft[group.id] ?? {}), [target.field.key]: target.value });
      await queryClient.invalidateQueries();
      await router.invalidate();
      toast.success("Saved.");
      setTarget(null);
      await load();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  }

  if (!isAdmin || pathname.startsWith("/admin")) return null;

  return (
    <>
      {!open && (
        <div data-omg-editor className="fixed bottom-5 right-5 z-50 flex items-center gap-2">
          <button
            onClick={() => {
              setPickMode((p) => !p);
              setTarget(null);
            }}
            title={pickMode ? "Stop editing text" : "Click any text to edit it"}
            aria-label="Edit text on the page"
            className={`h-12 w-12 rounded-full border border-border text-lg font-black shadow-glow ${
              pickMode ? "bg-primary text-primary-foreground" : "bg-card text-foreground"
            }`}
          >
            T
          </button>
          <button
            onClick={() => {
              setPickMode(false);
              setOpen(true);
            }}
            className="rounded-full bg-gradient-chaos px-5 py-3 text-sm font-bold text-primary-foreground shadow-glow"
          >
            ✏️ Edit page
          </button>
        </div>
      )}
      {pickMode && !open && (
        <div
          data-omg-editor
          className="fixed bottom-20 right-5 z-50 max-w-xs rounded-lg border border-border bg-card px-3 py-2 text-xs text-muted-foreground shadow-xl"
        >
          {groups === null ? "Loading editable text…" : "Click any highlighted text to edit it."}
        </div>
      )}
      {target && (
        <div
          data-omg-editor
          className="fixed z-[60] w-80 rounded-xl border border-border bg-card p-3 shadow-xl"
          style={{
            left: Math.min(Math.max(target.x - 160, 12), (typeof window !== "undefined" ? window.innerWidth : 1200) - 332),
            top: Math.min(target.y + 16, (typeof window !== "undefined" ? window.innerHeight : 800) - 220),
          }}
        >
          <Label className="text-xs text-muted-foreground">{target.field.label}</Label>
          <Textarea
            autoFocus
            rows={target.field.kind === "long" ? 6 : 2}
            className="mt-1"
            value={target.value}
            onChange={(e) => setTarget((t) => (t ? { ...t, value: e.target.value } : t))}
          />
          <div className="mt-2 flex justify-end gap-2">
            <Button size="sm" variant="outline" onClick={() => setTarget(null)}>
              Cancel
            </Button>
            <Button size="sm" onClick={saveOne} disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </div>
        </div>
      )}

      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <button
            aria-label="Close editor"
            className="flex-1 bg-background/70 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <aside className="flex h-full w-full max-w-md flex-col border-l border-border bg-card shadow-xl sm:max-w-lg">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div>
                <div className="font-extrabold">Edit this page</div>
                <div className="text-xs text-muted-foreground">{pathname}</div>
              </div>
              <div className="flex items-center gap-2">
                <Button size="sm" onClick={saveAll} disabled={saving || !dirty.length}>
                  {saving ? "Saving…" : dirty.length ? `Save (${dirty.length})` : "Saved"}
                </Button>
                <Button size="sm" variant="outline" onClick={() => setOpen(false)}>
                  Close
                </Button>
              </div>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-4">
              {groups === null && <p className="text-sm text-muted-foreground">Loading content…</p>}
              {groups?.length === 0 && (
                <p className="text-sm text-muted-foreground">Nothing editable found for this page.</p>
              )}
              {(groups ?? []).map((g) => (
                <div key={g.id} className="rounded-xl border border-border p-4">
                  <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">{g.label}</h3>
                  <div className="mt-3 space-y-3">
                    {g.fields.map((f) => (
                      <div key={f.key}>
                        <Label className="text-xs text-muted-foreground">{f.label}</Label>
                        {f.kind === "long" ? (
                          <Textarea
                            rows={f.key.includes("markdown") ? 12 : 4}
                            className="mt-1"
                            value={draft[g.id]?.[f.key] ?? ""}
                            onChange={(e) =>
                              setDraft((d) => ({ ...d, [g.id]: { ...d[g.id], [f.key]: e.target.value } }))
                            }
                          />
                        ) : (
                          <Input
                            className="mt-1"
                            value={draft[g.id]?.[f.key] ?? ""}
                            onChange={(e) =>
                              setDraft((d) => ({ ...d, [g.id]: { ...d[g.id], [f.key]: e.target.value } }))
                            }
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
