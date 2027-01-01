// Puts the texts written for the new design (src/data/site-content.json) into the CMS, and makes
// the backup that can undo it. Runs once, from Site settings. Pages already saved in this CMS
// are left alone.
import { supabase } from "@/integrations/supabase/client";
import type { PageSection, SiteSettings } from "@/lib/cms";
import { updateSettings } from "@/lib/cms-admin";
import {
  createPage,
  listPages,
  loadAreas,
  loadDraft,
  loadSettings,
  saveAreas,
  saveDraft,
  withDefaultAreas,
  type NewPageType,
  type PageDraft,
  type PageSummary,
} from "@/lib/cms-pages";
import { readTime, type GameInfo } from "@/lib/page-content";
import { RETIRED_CATEGORIES, RETIRED_GAMES, RETIRED_GUIDES } from "@/lib/retired";
import content from "@/data/site-content.json";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = supabase as any;

export interface PageText {
  /** Stays unpublished until someone has filled in the gaps. */
  draft?: boolean;
  row?: Record<string, unknown>;
  h1?: string;
  lead?: string;
  keyword?: string;
  answer?: { title: string; body: string };
  blocks?: { title: string; body: string }[];
  faqs?: { q: string; a: string }[];
  game?: GameInfo;
  seo?: { title: string; description: string };
  areas?: Record<string, Partial<PageSection>>;
}

const OLD_SETTINGS: Partial<SiteSettings> = {
  site_tagline: "Small games. Big chaos.",
  default_description: "Free browser games — party, AI, brain teasers and daily challenges.",
};
/** New site texts for the settings nobody has changed since the old design. */
export function newSettings(saved: SiteSettings): Partial<SiteSettings> {
  return Object.fromEntries(
    Object.entries(content.settings).filter(([key]) => {
      const now = saved[key as keyof SiteSettings];
      return !now || now === OLD_SETTINGS[key as keyof SiteSettings];
    }),
  );
}

/** The draft with the shipped text filled in. */
export function fill(draft: PageDraft, text: PageText): PageDraft {
  const { content: c } = draft;
  // The design shows a character where a cover was. The old cover stays as the sharing image.
  const cover = draft.type === "game" ? (draft.row.image_url ?? "") : "";
  return withDefaultAreas({
    ...draft,
    row: {
      ...draft.row,
      ...text.row,
      ...("published" in draft.row ? { published: !text.draft } : {}),
      ...(cover ? { image_url: "" } : {}),
    },
    areas: {
      ...draft.areas,
      ...Object.fromEntries(
        Object.entries(text.areas ?? {}).map(([slot, area]) => [
          slot,
          { ...EMPTY_AREA, ...draft.areas[slot], ...area } as PageSection,
        ]),
      ),
    },
    content: {
      ...c,
      label: "",
      h1: text.h1 ?? c.h1,
      lead: text.lead ?? c.lead,
      answer: text.answer ?? c.answer,
      blocks: (text.blocks ?? []).map((b, i) => ({
        id: `text-${i + 1}`,
        image_url: "",
        image_alt: "",
        cta_label: "",
        cta_href: "",
        ...b,
      })),
      faqs: (text.faqs ?? []).map((f, i) => ({ id: `faq-${i + 1}`, ...f })),
      game: text.game ?? c.game,
      seo: {
        ...c.seo,
        keyword: text.keyword ?? c.seo.keyword,
        image_url: c.seo.image_url || cover,
        ...text.seo,
      },
    },
  });
}
const EMPTY_AREA = {
  title: "",
  subtitle: "",
  body: "",
  cta_label: "",
  cta_href: "",
  image_url: "",
  sort_order: 0,
};

export async function installSiteContent(
  onProgress: (done: number, total: number) => void,
): Promise<{ added: number; kept: string[] }> {
  let pages = await listPages();
  const kept: string[] = [];
  let added = 0;
  const { games, categories, posts, clusters, home, indexes, footer } = content;
  const guides = clusters.reduce((n, c) => n + c.guides.length, 0);
  const total = games.length + categories.length + posts.length + guides + content.pages.length + 3;

  const save = async (page: Pick<PageSummary, "type" | "id" | "key">, text: PageText) => {
    const draft = await loadDraft(page);
    if (draft.content.managed) kept.push(draft.row.title ?? page.key);
    else {
      const next = fill(draft, text);
      if (draft.type === "category") next.gameIds = categoryGames(text.row?.slug as string);
      await saveDraft(next, draft);
    }
    onProgress(++added, total);
  };
  /** The page at one of these addresses, or a new one. */
  const open = async (type: NewPageType, paths: string[], title: string) => {
    const found = pages.find((p) => p.type === type && paths.includes(p.path));
    return found ?? createPage(type, title, paths[0].split("/").pop()!);
  };

  // Games first: categories link to them.
  const missing = games.filter((g) => !pages.some((p) => p.key === `game:${g.slug}`));
  if (missing.length) {
    const { error } = await sb.from("games").insert(
      missing.map((g) => ({
        slug: g.slug,
        game_kind: "static",
        title: g.row.title,
        emoji: g.emoji,
        published: false,
        sort_order: 100 + games.indexOf(g),
      })),
    );
    if (error) throw new Error(error.message);
    pages = await listPages();
  }
  const gameId = (slug: string) => pages.find((p) => p.key === `game:${slug}`)!.id;
  const categoryGames = (slug: string) =>
    (categories.find((c) => c.slug === slug)?.games ?? []).map(gameId);
  for (const g of games) await save(pages.find((p) => p.key === `game:${g.slug}`)!, g as PageText);

  for (const [i, c] of categories.entries()) {
    const paths = [c.slug, c.oldSlug].filter(Boolean).map((s) => `/${s}`);
    const page = await open("category", paths, c.row.title);
    await save(page, { ...c, row: { ...c.row, slug: c.slug, sort_order: i } } as PageText);
  }
  // Their addresses are redirected by retired.ts.
  for (const [table, slugs] of [
    ["categories", [...RETIRED_CATEGORIES, "multiplayer"]],
    ["games", RETIRED_GAMES],
    ["cluster_pages", RETIRED_GUIDES],
  ] as const) {
    const { error } = await sb.from(table).update({ published: false }).in("slug", slugs);
    if (error) throw new Error(error.message);
  }

  for (const p of posts)
    await save(await open("post", [`/blog/${p.slug}`], p.row.title), {
      ...p,
      row: { ...p.row, read_time: readTime(p.row.body_markdown) },
    });

  for (const [i, c] of clusters.entries()) {
    // Guides belong to a subject, which has no page of its own.
    const hub = await sb
      .from("clusters")
      .upsert(
        { slug: c.slug, title: c.title, published: true, sort_order: i },
        { onConflict: "slug" },
      )
      .select("id")
      .single();
    if (hub.error) throw new Error(hub.error.message);
    for (const [j, g] of c.guides.entries()) {
      let guide = pages.find((p) => p.type === "guide" && p.path === `/blog/${g.slug}`);
      if (!guide) {
        const { error } = await sb
          .from("cluster_pages")
          .insert({ cluster_id: hub.data.id, slug: g.slug, title: g.row.title, published: false });
        if (error) throw new Error(error.message);
        pages = await listPages();
        guide = pages.find((p) => p.type === "guide" && p.path === `/blog/${g.slug}`)!;
      }
      await save(guide, { ...g, row: { ...g.row, sort_order: j } });
    }
  }

  for (const p of content.pages) await save(await open("page", [`/${p.slug}`], p.row.title), p);

  for (const [type, text] of Object.entries({ home, ...indexes }))
    await save(pages.find((p) => p.type === type)!, text as PageText);
  const settings = await loadSettings();
  await updateSettings({ ...settings, ...newSettings(settings) });
  await saveAreas("footer", footer);
  await saveAreas("site-content", { installed: { title: new Date().toISOString() } });
  return { added: added - kept.length, kept };
}

/** True once the installer has run to the end. If it stopped halfway it can simply run again. */
export async function siteContentInstalled(): Promise<boolean> {
  return Boolean((await loadAreas("site-content")).installed);
}

// ---------- backup ----------

/** Every table the CMS writes to, in the order they can be filled. */
const TABLES = [
  "site_settings",
  "games",
  "categories",
  "games_categories",
  "game_content",
  "blog_posts",
  "clusters",
  "cluster_pages",
  "page_sections",
] as const;
type Row = Record<string, unknown>;
export interface Backup {
  site: "omg-games.com";
  made: string;
  tables: Record<string, Row[]>;
}
const KEY: Partial<Record<string, string>> = { games_categories: "game_id,category_id" };
const PAGE = 500;

async function allRows(table: string): Promise<Row[]> {
  const rows: Row[] = [];
  for (;;) {
    let query = sb.from(table).select("*");
    for (const column of (KEY[table] ?? "id").split(",")) query = query.order(column);
    const { data, error } = await query.range(rows.length, rows.length + PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
}

export async function makeBackup(): Promise<Backup> {
  const tables: Backup["tables"] = {};
  for (const t of TABLES) tables[t] = await allRows(t);
  return { site: "omg-games.com", made: new Date().toISOString(), tables };
}

export function readBackup(json: string): Backup {
  let backup: Backup | null = null;
  try {
    backup = JSON.parse(json);
  } catch {
    // Reported below.
  }
  if (backup?.site !== "omg-games.com" || !TABLES.every((t) => Array.isArray(backup.tables?.[t])))
    throw new Error("This file is not a backup of this site.");
  return backup;
}

/** Puts every text, setting and question back as it was. Images are not part of a backup. */
export async function restoreBackup(backup: Backup): Promise<void> {
  const identity = (table: string, row: Row) =>
    (KEY[table] ?? "id")
      .split(",")
      .map((c) => row[c])
      .join("|");
  // Remove what was added since, last tables first, so no row points to a missing one.
  for (const table of [...TABLES].reverse()) {
    if (table === "site_settings") continue;
    const keep = new Set(backup.tables[table].map((r) => identity(table, r)));
    const extra = (await allRows(table)).filter((r) => !keep.has(identity(table, r)));
    for (let i = 0; i < extra.length; i += 50) {
      const part = extra.slice(i, i + 50);
      const errors = KEY[table]
        ? await Promise.all(
            part.map((r) =>
              sb
                .from(table)
                .delete()
                .eq("game_id", r.game_id)
                .eq("category_id", r.category_id)
                .then((x: { error: Error | null }) => x.error),
            ),
          )
        : [
            (
              await sb
                .from(table)
                .delete()
                .in(
                  "id",
                  part.map((r) => r.id),
                )
            ).error,
          ];
      const failed = errors.find(Boolean);
      if (failed) throw new Error(failed.message);
    }
  }
  for (const table of TABLES)
    for (let i = 0; i < backup.tables[table].length; i += PAGE) {
      const { error } = await sb
        .from(table)
        .upsert(backup.tables[table].slice(i, i + PAGE), { onConflict: KEY[table] ?? "id" });
      if (error) throw new Error(error.message);
    }
}
