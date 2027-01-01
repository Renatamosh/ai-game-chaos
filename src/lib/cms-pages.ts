// Everything the CMS editor needs to list, open and save the pages of the site.
// Row level security only lets admins write; reads here throw on failure so the
// editor can never mistake "could not load" for "empty" and save over real text.
import { supabase } from "@/integrations/supabase/client";
import {
  toStandalonePage,
  type BlogPost,
  type Category,
  type Cluster,
  type ClusterPage,
  type Game,
  type GameContent,
  type PageSection,
  type SiteSettings,
} from "@/lib/cms";
import {
  crawlFlags,
  defaultSearchTitle,
  demoteH1,
  fixDoubledApostrophes,
  readTime,
  resolvePageContent,
  storeCrawlFlags,
  withBrand,
  type PageContent,
} from "@/lib/page-content";
import { BREAK_PLANS } from "@/lib/game-collections";
import { resolveLook, type Look } from "@/lib/site";
import { bankKind, type Bank, type BankItem } from "@/lib/question-banks";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = supabase as any;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function must<T>(
  query: PromiseLike<{ data: any; error: { message: string; code?: string } | null }>,
): Promise<T> {
  const { data, error } = await query;
  if (error?.code === "23505") throw new Error("That web address is already used by another page.");
  // Row level security hides rows from accounts that may not change them.
  if (error?.code === "PGRST116")
    throw new Error("Not saved: the page is gone, or this account is not an admin.");
  if (error) throw new Error(error.message);
  return data as T;
}

export type PageType =
  | "home"
  | "games-index"
  | "blog-index"
  | "game"
  | "post"
  | "category"
  | "cluster"
  | "guide"
  | "page";

export const PAGE_TYPE_LABEL: Record<PageType, string> = {
  home: "Main page",
  "games-index": "Main page",
  "blog-index": "Main page",
  game: "Game",
  post: "Blog post",
  category: "Category",
  cluster: "Guide hub",
  guide: "Guide",
  page: "Page",
};

/** One line in the page list. */
export interface PageSummary {
  type: PageType;
  /** Table row id, or "" for pages that only live in page_sections. */
  id: string;
  key: string;
  path: string;
  name: string;
  published: boolean;
  /** noindex */
  hidden: boolean;
  /** Disallowed in robots.txt */
  blocked: boolean;
  seoTitle: string;
  seoDescription: string;
  keyword: string;
  updatedAt?: string;
}

const TABLE = {
  game: "games",
  post: "blog_posts",
  category: "categories",
  cluster: "clusters",
  guide: "cluster_pages",
} as const;
type TableType = keyof typeof TABLE;
const hasTable = (type: PageType): type is TableType => type in TABLE;

/** The title Google sees: the written one, or what the page falls back to. */
export function searchTitle(type: PageType, written: string, title: string): string {
  if (written) return type === "post" ? withBrand(written) : written;
  return ["home", "games-index", "blog-index"].includes(type)
    ? title
    : defaultSearchTitle(type, title);
}

type Dated<T> = T & { updated_at?: string };

export async function listPages(): Promise<PageSummary[]> {
  const [games, posts, categories, clusters, guides, sections] = await Promise.all([
    must<Dated<Game>[]>(sb.from("games").select("*").order("sort_order")),
    must<Dated<BlogPost>[]>(
      sb.from("blog_posts").select("*").order("published_at", { ascending: false }),
    ),
    must<Dated<Category>[]>(sb.from("categories").select("*").order("sort_order")),
    must<Dated<Cluster>[]>(sb.from("clusters").select("*").order("sort_order")),
    must<Dated<ClusterPage>[]>(sb.from("cluster_pages").select("*").order("sort_order")),
    must<Dated<PageSection>[]>(
      sb.from("page_sections").select("*").in("slot_key", ["seo", "hero", "page"]),
    ),
  ]);
  const slot = (key: string, name: string) =>
    sections.find((s) => s.page_key === key && s.slot_key === name);
  const make = (
    type: PageType,
    key: string,
    path: string,
    row: Partial<
      Dated<{
        id: string;
        title: string;
        seo_title: string | null;
        seo_description: string | null;
        published: boolean;
      }>
    >,
    fallback: { title?: string; description?: string } = {},
  ): PageSummary => {
    const seo = slot(key, "seo");
    return {
      type,
      key,
      path,
      id: row.id ?? "",
      name: row.title || path,
      published: row.published ?? true,
      hidden: crawlFlags(seo?.cta_label).noindex,
      blocked: crawlFlags(seo?.cta_label).blocked,
      seoTitle: searchTitle(
        type,
        (hasTable(type) ? row.seo_title : seo?.title) || "",
        fallback.title || row.title || "",
      ),
      seoDescription:
        (hasTable(type) ? row.seo_description : seo?.body) || fallback.description || "",
      keyword: seo?.subtitle ?? "",
      updatedAt: row.updated_at,
    };
  };
  const main = (type: PageType, path: string, title: string) => {
    const hero = slot(type, "hero");
    return make(type, type, path, { title }, { title: hero?.title, description: hero?.subtitle });
  };
  return [
    main("home", "/", "Homepage"),
    main("games-index", "/games", "All games"),
    main("blog-index", "/blog", "Blog"),
    ...games.map((g) =>
      make("game", `game:${g.slug}`, `/games/${g.slug}`, g, { description: g.description }),
    ),
    ...posts.map((p) =>
      make("post", `post:${p.id}`, `/blog/${p.slug}`, p, { description: p.description }),
    ),
    ...categories.map((c) =>
      make("category", `category:${c.id}`, `/categories/${c.slug}`, c, {
        description: c.description || c.tagline,
      }),
    ),
    ...clusters.flatMap((c) => [
      make("cluster", `cluster:${c.id}`, `/clusters/${c.slug}`, c, { description: c.hero_copy }),
      ...guides
        .filter((g) => g.cluster_id === c.id)
        .map((g) => make("guide", `guide:${g.id}`, `/clusters/${c.slug}/${g.slug}`, g)),
    ]),
    ...sections
      .filter((s) => s.slot_key === "page")
      .map((s) => {
        const p = toStandalonePage(s);
        return make("page", p.page_key, `/${p.slug}`, p);
      }),
  ];
}

/** The page open in the editor. `row` holds the table row (or standalone page) being edited. */
export interface PageDraft {
  type: PageType;
  key: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  row: Record<string, any>;
  content: PageContent;
  /** Fixed homepage areas (banner, featured games…), by slot. */
  areas: Record<string, PageSection>;
  /** Games and categories: the picture on their card. */
  look: Look | null;
  /** Categories: ids of the games listed on the page. */
  gameIds: string[];
  /** Guides: the hub's slug, which is part of the address. */
  parentSlug: string;
  /** Text saved in the previous admin that the page never showed. */
  unusedText: string;
}

export function draftPath(d: Pick<PageDraft, "type" | "row" | "parentSlug">): string {
  switch (d.type) {
    case "home":
      return "/";
    case "games-index":
      return "/games";
    case "blog-index":
      return "/blog";
    case "game":
      return `/games/${d.row.slug}`;
    case "post":
      return `/blog/${d.row.slug}`;
    case "category":
      return `/categories/${d.row.slug}`;
    case "cluster":
      return `/clusters/${d.row.slug}`;
    case "guide":
      return `/clusters/${d.parentSlug}/${d.row.slug}`;
    case "page":
      return `/${d.row.slug}`;
  }
}

export async function loadDraft(
  page: Pick<PageSummary, "type" | "id" | "key">,
): Promise<PageDraft> {
  const { type, id, key } = page;
  const [row, sections] = await Promise.all([
    hasTable(type)
      ? must<Record<string, unknown>>(sb.from(TABLE[type]).select("*").eq("id", id).single())
      : {},
    must<PageSection[]>(sb.from("page_sections").select("*").eq("page_key", key)),
  ]);
  const draft: PageDraft = {
    type,
    key,
    row,
    content: resolvePageContent(key, sections),
    areas: Object.fromEntries(sections.map((s) => [s.slot_key, s])),
    look:
      type === "game" || type === "category"
        ? resolveLook(
            key,
            sections.find((s) => s.slot_key === "look"),
          )
        : null,
    gameIds: [],
    parentSlug: "",
    unusedText: "",
  };
  if (type === "page") {
    const own = sections.find((s) => s.slot_key === "page");
    if (!own) throw new Error("This page no longer exists.");
    draft.row = toStandalonePage(own);
  }
  if (type === "category") {
    const links = await must<{ game_id: string }[]>(
      sb.from("games_categories").select("game_id").eq("category_id", id),
    );
    draft.gameIds = links.map((l) => l.game_id);
  }
  if (type === "guide") {
    const hub = await must<{ slug: string }>(
      sb.from("clusters").select("slug").eq("id", draft.row.cluster_id).single(),
    );
    draft.parentSlug = hub.slug;
    draft.row.body_markdown = fixDoubledApostrophes(draft.row.body_markdown ?? "");
  }
  // Until a page is saved here, a "# Heading" in its text is shown as an H2. Open it that way too.
  if (!draft.content.managed) {
    for (const field of ["body_markdown", "body", "description", "hero_copy"])
      if (typeof draft.row[field] === "string") draft.row[field] = demoteH1(draft.row[field]);
    if (draft.areas.longform)
      draft.areas.longform = { ...draft.areas.longform, body: demoteH1(draft.areas.longform.body) };
  }
  if (type === "game" && !draft.content.managed)
    draft.unusedText = [draft.row.intro, draft.row.outro].filter(Boolean).join("\n\n");
  return draft;
}

type SectionRow = Omit<PageSection, "id">;
const section = (
  page_key: string,
  slot_key: string,
  values: Partial<SectionRow> = {},
): SectionRow => ({
  title: "",
  subtitle: "",
  body: "",
  cta_label: "",
  cta_href: "",
  image_url: "",
  sort_order: 0,
  ...values,
  page_key,
  slot_key,
});

/** Page types whose H1 is written apart from the name used in menus and cards. */
export const HAS_HERO: PageType[] = ["game", "category", "games-index", "blog-index"];

/** The page_sections rows that store a draft. Slots missing from this list were removed by the editor. */
export function contentRows(d: PageDraft): SectionRow[] {
  const { key, content: c } = d;
  const usesHero = HAS_HERO.includes(d.type);
  const seoInRow = hasTable(d.type);
  return [
    section(key, "cms"),
    ...(usesHero
      ? [section(key, "hero", { title: c.h1, subtitle: c.lead, cta_label: c.label })]
      : []),
    ...(d.type === "game"
      ? [
          section(key, "game", {
            title: c.game.players.trim(),
            body: c.game.steps.filter((s) => s.trim()).join("\n"),
            subtitle: c.game.related.join(" "),
            cta_label: c.game.listTitle.trim(),
            cta_href: c.game.category,
          }),
        ]
      : []),
    ...(d.look
      ? [
          section(key, "look", {
            title: d.look.character,
            subtitle: d.look.text,
            cta_label: d.look.color,
          }),
        ]
      : []),
    ...(d.type === "home"
      ? Object.entries(d.areas)
          .filter(([slot]) => HOME_AREAS.some((a) => a.slot === slot))
          .map(([slot, a]) =>
            section(key, slot, {
              title: a.title,
              subtitle: a.subtitle,
              body: a.body,
              cta_label: a.cta_label,
              cta_href: a.cta_href,
              image_url: a.image_url,
              sort_order: a.sort_order,
            }),
          )
      : []),
    section(key, "answer", { title: c.answer.title, body: c.answer.body }),
    section(key, "seo", {
      title: seoInRow ? "" : c.seo.title.trim(),
      body: seoInRow ? "" : c.seo.description.trim(),
      subtitle: c.seo.keyword.trim(),
      image_url: c.seo.image_url,
      cta_href: c.seo.canonical.trim(),
      cta_label: storeCrawlFlags(c.seo),
    }),
    section(key, "social", {
      title: c.seo.social_title.trim(),
      body: c.seo.social_description.trim(),
    }),
    ...c.blocks.map((b, i) =>
      section(key, `block:${b.id}`, {
        title: b.title,
        body: b.body,
        image_url: b.image_url,
        subtitle: b.image_alt,
        cta_label: b.cta_label,
        cta_href: b.cta_href,
        sort_order: i,
      }),
    ),
    ...Object.entries(c.alts)
      .filter(([, alt]) => alt.trim())
      .map(([name, alt]) => section(key, `alt:${name}`, { title: alt.trim() })),
    ...c.faqs.map((f, i) => section(key, `faq:${f.id}`, { title: f.q, body: f.a, sort_order: i })),
    ...(d.type === "page"
      ? [
          section(key, "page", {
            title: d.row.title,
            subtitle: d.row.slug,
            body: d.row.body,
            image_url: d.row.image_url,
            cta_label: d.row.published ? "published" : "draft",
          }),
        ]
      : []),
  ];
}

const isRemovable = (slot: string) => /^(block|faq|alt):/.test(slot);

const RESERVED = ["admin", "games", "blog", "categories", "clusters", "domain-for-sale", "api"];

function checkDraft(d: PageDraft) {
  if ("title" in d.row && !String(d.row.title).trim()) throw new Error("Add a title first.");
  if ("slug" in d.row && !d.row.slug) throw new Error("Add a web address first.");
  if (d.type === "page" && RESERVED.includes(d.row.slug))
    throw new Error(`/${d.row.slug} is used by the site itself.`);
  const canonical = d.content.seo.canonical.trim();
  if (canonical && !/^https?:\/\//.test(canonical))
    throw new Error("The canonical address must start with https://");
}

export async function saveDraft(d: PageDraft, saved: PageDraft): Promise<void> {
  checkDraft(d);
  const oldPath = draftPath(saved);
  const newPath = draftPath(d);

  if (d.type === "page" && newPath !== oldPath) {
    const clash = await must<{ page_key: string }[]>(
      sb
        .from("page_sections")
        .select("page_key")
        .eq("slot_key", "page")
        .eq("subtitle", d.row.slug)
        .neq("page_key", d.key),
    );
    if (clash.length) throw new Error("That web address is already used by another page.");
  }

  if (hasTable(d.type)) {
    const { id, created_at: _created, updated_at: _updated, ...values } = d.row;
    for (const f of ["seo_title", "seo_description"])
      values[f] = String(values[f] ?? "").trim() || null;
    await must(sb.from(TABLE[d.type]).update(values).eq("id", id).select("id").single());
  }

  const rows = contentRows(d);
  await must(sb.from("page_sections").upsert(rows, { onConflict: "page_key,slot_key" }));
  const kept = new Set(rows.map((r) => r.slot_key));
  const stored = await must<{ id: string; slot_key: string }[]>(
    sb.from("page_sections").select("id,slot_key").eq("page_key", d.key),
  );
  const removed = stored
    .filter((s) => isRemovable(s.slot_key) && !kept.has(s.slot_key))
    .map((s) => s.id);
  if (removed.length) await must(sb.from("page_sections").delete().in("id", removed));

  if (d.type === "category") {
    const add = d.gameIds.filter((g) => !saved.gameIds.includes(g));
    const drop = saved.gameIds.filter((g) => !d.gameIds.includes(g));
    if (add.length)
      await must(
        sb.from("games_categories").upsert(
          add.map((game_id) => ({ game_id, category_id: d.row.id })),
          { onConflict: "game_id,category_id" },
        ),
      );
    if (drop.length)
      await must(
        sb.from("games_categories").delete().eq("category_id", d.row.id).in("game_id", drop),
      );
  }

  if (newPath !== oldPath) {
    // Visitors and Google keep finding a page that was live at its old address.
    if (saved.row.published) {
      await moveRedirects(oldPath, newPath);
      if (d.type === "cluster") {
        const guides = await must<{ slug: string }[]>(
          sb.from("cluster_pages").select("slug").eq("cluster_id", d.row.id),
        );
        for (const g of guides) await moveRedirects(`${oldPath}/${g.slug}`, `${newPath}/${g.slug}`);
      }
    } else
      await must(
        sb.from("page_sections").delete().eq("page_key", "redirects").eq("slot_key", newPath),
      );
  }
}

// ---------- redirects ----------

export interface Redirect {
  from: string;
  to: string;
}

export async function listRedirects(): Promise<Redirect[]> {
  const rows = await must<{ slot_key: string; cta_href: string }[]>(
    sb
      .from("page_sections")
      .select("slot_key,cta_href")
      .eq("page_key", "redirects")
      .order("slot_key"),
  );
  return rows.map((r) => ({ from: r.slot_key, to: r.cta_href }));
}

export async function saveRedirect(from: string, to: string) {
  if (!/^\/[^\s/]/.test(from))
    throw new Error("The old address must start with / (for example /old-page).");
  if (!/^(\/(?!\/)|https?:\/\/)/.test(to))
    throw new Error("The new address must start with / or https://");
  if (from === to) throw new Error("Both addresses are the same.");
  await must(
    sb
      .from("page_sections")
      .upsert(section("redirects", from, { cta_href: to }), { onConflict: "page_key,slot_key" }),
  );
}

export async function deleteRedirect(from: string) {
  await must(sb.from("page_sections").delete().eq("page_key", "redirects").eq("slot_key", from));
}

/** Point the old address, and anything that already pointed to it, at the new one. */
async function moveRedirects(from: string, to: string) {
  await deleteRedirect(to);
  await must(
    sb
      .from("page_sections")
      .update({ cta_href: to })
      .eq("page_key", "redirects")
      .eq("cta_href", from),
  );
  await saveRedirect(from, to);
}

// ---------- create and delete ----------

export type NewPageType = "post" | "guide" | "cluster" | "category" | "page";

export async function createPage(
  type: NewPageType,
  title: string,
  slug: string,
  opts: { clusterId?: string; body?: string } = {},
): Promise<Pick<PageSummary, "type" | "id" | "key">> {
  const body = opts.body ?? "";
  if (type === "page") {
    if (RESERVED.includes(slug)) throw new Error(`/${slug} is used by the site itself.`);
    const clash = await must<unknown[]>(
      sb.from("page_sections").select("id").eq("slot_key", "page").eq("subtitle", slug),
    );
    if (clash.length) throw new Error("That web address is already used by another page.");
    const key = `page:${crypto.randomUUID()}`;
    await must(
      sb
        .from("page_sections")
        .insert(section(key, "page", { title, subtitle: slug, body, cta_label: "draft" })),
    );
    return { type, id: "", key };
  }
  const base = { title, slug, published: false };
  const values = {
    post: { ...base, body_markdown: body, category: "general", read_time: readTime(body) },
    guide: { ...base, body_markdown: body, cluster_id: opts.clusterId },
    cluster: { ...base, hero_copy: body },
    category: { ...base, description: body },
  }[type];
  const row = await must<{ id: string }>(sb.from(TABLE[type]).insert(values).select("id").single());
  return { type, id: row.id, key: `${type}:${row.id}` };
}

export async function deletePage(d: PageDraft) {
  const keys = [d.key];
  if (d.type === "cluster") {
    const guides = await must<{ id: string }[]>(
      sb.from("cluster_pages").select("id").eq("cluster_id", d.row.id),
    );
    keys.push(...guides.map((g) => `guide:${g.id}`));
  }
  if (hasTable(d.type)) await must(sb.from(TABLE[d.type]).delete().eq("id", d.row.id));
  await must(sb.from("page_sections").delete().in("page_key", keys));
}

export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’"]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70)
    .replace(/-+$/, "");
}

// ---------- question lists ----------

export async function loadGameContent(slug: string): Promise<GameContent[]> {
  return must(sb.from("game_content").select("*").eq("game_slug", slug).order("sort_order"));
}

/** Replace a saved list. The new rows go in before the old ones come out, so the game is never left empty. */
export async function saveBank(slug: string, bank: Bank, items: BankItem[]) {
  const kind = bankKind(bank);
  const old = await must<{ id: string }[]>(
    sb.from("game_content").select("id").eq("game_slug", slug).eq("kind", kind),
  );
  if (items.length)
    await must(
      sb
        .from("game_content")
        .insert(
          items.map((payload, sort_order) => ({ game_slug: slug, kind, payload, sort_order })),
        ),
    );
  // Ids travel in the address of the request, so long lists are removed in batches.
  for (let i = 0; i < old.length; i += 100)
    await must(
      sb
        .from("game_content")
        .delete()
        .in(
          "id",
          old.slice(i, i + 100).map((r) => r.id),
        ),
    );
}

// ---------- fixed areas of the homepage and footer ----------

export type AreaField = "title" | "subtitle" | "body" | "cta_label" | "cta_href" | "image_url";
export interface Area {
  slot: string;
  name: string;
  help: string;
  fields: {
    key: AreaField;
    label: string;
    kind: "text" | "long" | "markdown" | "image" | "games";
    placeholder?: string;
  }[];
}

export const HOME_AREAS: Area[] = [
  {
    slot: "hero",
    name: "Top banner",
    help: "The first thing visitors and Google see. The heading is the page's H1.",
    fields: [
      { key: "title", label: "Main heading (H1)", kind: "text" },
      { key: "subtitle", label: "Second part of the heading, in colour", kind: "text" },
      { key: "cta_label", label: "Small label above the heading", kind: "text" },
      { key: "body", label: "Intro text", kind: "long" },
      { key: "image_url", label: "Image (replaces the game cards)", kind: "image" },
    ],
  },
  {
    slot: "featured",
    name: "Games in the top banner",
    help: "Up to five are shown. Any places you leave open are filled automatically.",
    fields: [{ key: "body", label: "Games, in order", kind: "games" }],
  },
  {
    slot: "planner",
    name: "Break planner",
    help: "Visitors pick how long their break is and get a line-up of games.",
    fields: [
      { key: "cta_label", label: "Small label", kind: "text", placeholder: "Today's menu" },
      { key: "title", label: "Heading", kind: "text", placeholder: "How long is your break?" },
    ],
  },
  ...BREAK_PLANS.map(
    (plan): Area => ({
      slot: plan.slot,
      name: `Break planner: ${plan.minutes} minute${plan.minutes > 1 ? "s" : ""}`,
      help: "One of the three line-ups.",
      fields: [
        { key: "title", label: "Name on the button", kind: "text", placeholder: plan.title },
        { key: "subtitle", label: "Text", kind: "long", placeholder: plan.subtitle },
        { key: "body", label: "Games, in order", kind: "games" },
      ],
    }),
  ),
  {
    slot: "daily-cta",
    name: "Daily challenge banner",
    help: "Leave the heading and text empty to hide this banner.",
    fields: [
      { key: "title", label: "Heading", kind: "text" },
      { key: "body", label: "Text", kind: "long" },
      { key: "cta_label", label: "Button text", kind: "text", placeholder: "Play today →" },
      {
        key: "cta_href",
        label: "Button link",
        kind: "text",
        placeholder: "/games/daily-challenge",
      },
      { key: "image_url", label: "Image", kind: "image" },
    ],
  },
  {
    slot: "trending",
    name: "Trending games",
    help: "Up to six games. Any places you leave open are filled automatically.",
    fields: [
      { key: "title", label: "Heading", kind: "text", placeholder: "What everyone's playing" },
      { key: "body", label: "Games, in order", kind: "games" },
    ],
  },
  {
    slot: "all-games",
    name: "All games",
    help: "Every published game, with filters. New games appear here by themselves.",
    fields: [
      { key: "title", label: "Heading", kind: "text", placeholder: "All free games" },
      { key: "body", label: "Text", kind: "long" },
    ],
  },
  {
    slot: "how-it-works",
    name: "How it works",
    help: "One step per line, written as “Name: text”. Leave the steps empty to hide this part.",
    fields: [
      { key: "title", label: "Heading", kind: "text" },
      { key: "body", label: "Steps", kind: "long" },
    ],
  },
  {
    slot: "group-play",
    name: "Group play text",
    help: "Would You Rather, Never Have I Ever and Most Likely To turn into links automatically. Leave the text empty to hide this part.",
    fields: [
      { key: "title", label: "Heading", kind: "text" },
      { key: "body", label: "Text", kind: "long" },
    ],
  },
  {
    slot: "longform",
    name: "Long text",
    help: "The main text Google reads on the homepage.",
    fields: [
      { key: "title", label: "Heading (H2)", kind: "text" },
      { key: "body", label: "Text", kind: "markdown" },
      { key: "image_url", label: "Image", kind: "image" },
    ],
  },
];

export const FOOTER_AREAS: Area[] = [
  {
    slot: "intro",
    name: "Footer text",
    help: "Shown under the site name at the bottom of every page.",
    fields: [{ key: "body", label: "Text", kind: "long" }],
  },
  {
    slot: "popular-games",
    name: "Footer game links",
    help: "Up to six games linked from every page.",
    fields: [{ key: "body", label: "Games, in order", kind: "games" }],
  },
  {
    slot: "links",
    name: "Footer page links",
    help: "Your own pages in the Read column. One per line: name | address. Guide hubs are added by themselves.",
    fields: [{ key: "body", label: "Links", kind: "long", placeholder: "About | /about" }],
  },
  {
    slot: "surprise",
    name: "Yellow banner above the footer",
    help: "Its button opens a random game.",
    fields: [
      { key: "title", label: "Heading", kind: "text", placeholder: "Got a minute right now?" },
      {
        key: "body",
        label: "Text",
        kind: "text",
        placeholder: "That's enough for one game. Go on.",
      },
      {
        key: "cta_label",
        label: "Button text",
        kind: "text",
        placeholder: "Surprise me with a game →",
      },
    ],
  },
];

export async function loadSettings(): Promise<SiteSettings> {
  return must(sb.from("site_settings").select("*").eq("id", 1).single());
}

export async function loadAreas(pageKey: string): Promise<Record<string, PageSection>> {
  const rows = await must<PageSection[]>(
    sb.from("page_sections").select("*").eq("page_key", pageKey),
  );
  return Object.fromEntries(rows.map((r) => [r.slot_key, r]));
}

export async function saveAreas(pageKey: string, areas: Record<string, Partial<PageSection>>) {
  const rows = Object.entries(areas).map(([slot, a]) => {
    const { id: _id, ...values } = a;
    return section(pageKey, slot, values);
  });
  if (rows.length)
    await must(
      sb.from("page_sections").upsert(
        // Only the known columns: rows read back also carry updated_at.
        rows.map((r) => ({
          page_key: r.page_key,
          slot_key: r.slot_key,
          title: r.title,
          subtitle: r.subtitle,
          body: r.body,
          cta_label: r.cta_label,
          cta_href: r.cta_href,
          image_url: r.image_url,
          sort_order: r.sort_order,
        })),
        { onConflict: "page_key,slot_key" },
      ),
    );
}
