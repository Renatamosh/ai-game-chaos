// Builds the site as it will be once the shipped texts are in the CMS. See shipped.ts.
import content from "@/data/site-content.json";
import { supabase } from "@/integrations/supabase/client";
import {
  toStandalonePage,
  type BlogPost,
  type Category,
  type Cluster,
  type ClusterPage,
  type Game,
  type PageSection,
} from "@/lib/cms";
import { contentRows, type PageDraft, type PageType } from "@/lib/cms-pages";
import { readTime, resolvePageContent } from "@/lib/page-content";
import { RETIRED_CATEGORIES, RETIRED_GAMES, RETIRED_GUIDES, withoutRetired } from "@/lib/retired";
import type { ShippedSite } from "@/lib/shipped";
import { fill, newSettings, type PageText } from "@/lib/site-content";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = supabase as any;

async function rows<T>(table: string): Promise<T[]> {
  const { data, error } = await sb.from(table).select("*");
  if (error) throw error;
  return data ?? [];
}

const bySortOrder = (a: { sort_order: number }, b: { sort_order: number }) =>
  a.sort_order - b.sort_order;

export async function buildShippedSite(managed: Set<string>): Promise<ShippedSite> {
  const [dbGames, dbCategories, links, dbPosts, dbClusters, dbGuides, dbSections] =
    await Promise.all([
      rows<Game>("games"),
      rows<Category>("categories"),
      rows<{ game_id: string; category_id: string }>("games_categories"),
      rows<BlogPost>("blog_posts"),
      rows<Cluster>("clusters"),
      rows<ClusterPage>("cluster_pages"),
      rows<PageSection>("page_sections"),
    ]);
  const sections: ShippedSite["sections"] = {};
  const redirects: ShippedSite["redirects"] = {};

  /** The row of one page with its shipped text, unless the page was saved in the CMS. */
  function withText<T extends { id: string }>(
    type: PageType,
    saved: T | undefined,
    fresh: Record<string, unknown>,
    text: PageText,
    key: string,
  ): T {
    if (saved && managed.has(key)) return saved;
    const own = dbSections.filter((s) => s.page_key === key);
    const draft = fill(
      {
        type,
        key,
        row: { ...fresh, ...saved },
        content: resolvePageContent(key, own),
        areas: Object.fromEntries(own.map((s) => [s.slot_key, s])),
        gameIds: [],
        parentSlug: "",
        unusedText: "",
      } satisfies PageDraft,
      text,
    );
    sections[key] = contentRows(draft).map((r) => ({ ...r, id: `${key}:${r.slot_key}` }));
    return draft.row as T;
  }
  const search = { seo_title: null, seo_description: null };

  const games = content.games.map((g, i) => {
    const saved = dbGames.find((x) => x.slug === g.slug);
    const fresh = {
      id: `shipped-${g.slug}`,
      slug: g.slug,
      game_kind: "static",
      emoji: g.emoji,
      keywords: [],
      intro: "",
      outro: "",
      image_url: "",
      published: true,
      sort_order: 100 + i,
      ...search,
    };
    return withText<Game>("game", saved, fresh, g as PageText, `game:${g.slug}`);
  });
  const gameId = (slug: string) => games.find((g) => g.slug === slug)!.id;

  const members: ShippedSite["members"] = {};
  for (const l of links) (members[l.category_id] ??= []).push(l.game_id);
  const categories = content.categories.map((c, i) => {
    const old = (c as { oldSlug?: string }).oldSlug;
    const saved =
      dbCategories.find((x) => x.slug === c.slug) ?? dbCategories.find((x) => x.slug === old);
    const id = saved?.id ?? `shipped-${c.slug}`;
    const key = `category:${id}`;
    const text = { ...c, row: { ...c.row, slug: c.slug, sort_order: i } } as PageText;
    const category = withText<Category>(
      "category",
      saved,
      { id, published: true, ...search },
      text,
      key,
    );
    if (sections[key]) members[id] = c.games.map(gameId);
    if (old && category.slug !== old) redirects[`/categories/${old}`] = `/categories/${c.slug}`;
    return category;
  });
  Object.assign(
    redirects,
    Object.fromEntries(
      Object.entries(content.retired).map(([slug, to]) => [`/categories/${slug}`, to]),
    ),
  );

  const posts = content.posts.map((p) => {
    const saved = dbPosts.find((x) => x.slug === p.slug);
    const id = saved?.id ?? `shipped-${p.slug}`;
    const text = { ...p, row: { ...p.row, read_time: readTime(p.row.body_markdown) } } as PageText;
    const fresh = { id, slug: p.slug, image_url: "", published: true, ...search };
    return withText<BlogPost>("post", saved, fresh, text, `post:${id}`);
  });

  const guides: ClusterPage[] = [];
  const clusters = content.clusters.map((c, i) => {
    const saved = dbClusters.find((x) => x.slug === c.slug);
    const id = saved?.id ?? `shipped-${c.slug}`;
    const text = { ...c, row: { ...c.row, sort_order: i } } as PageText;
    const fresh = { id, slug: c.slug, published: true, ...search };
    c.guides.forEach((g, j) => {
      const savedGuide = dbGuides.find((x) => x.cluster_id === id && x.slug === g.slug);
      const guideId = savedGuide?.id ?? `shipped-${c.slug}-${g.slug}`;
      guides.push(
        withText<ClusterPage>(
          "guide",
          savedGuide,
          { id: guideId, slug: g.slug, cluster_id: id, published: true, ...search },
          { ...g, row: { ...g.row, sort_order: j } },
          `guide:${guideId}`,
        ),
      );
    });
    return withText<Cluster>("cluster", saved, fresh, text, `cluster:${id}`);
  });

  const savedPages = dbSections.filter((s) => s.slot_key === "page").map(toStandalonePage);
  const pages = [
    ...savedPages.filter((p) => p.published),
    ...(content.pages as (PageText & { slug: string })[])
      .filter((p) => !p.draft && !savedPages.some((s) => s.slug === p.slug))
      .map((p) => {
        const key = `page:${p.slug}`;
        const fresh = { slug: p.slug, page_key: key, image_url: "", published: true };
        withText("page", undefined, { id: key, ...fresh }, p, key);
        return toStandalonePage(sections[key].find((s) => s.slot_key === "page")!);
      }),
  ];

  for (const [type, text] of Object.entries({ home: content.home, ...content.indexes }))
    if (!managed.has(type))
      withText(type as PageType, undefined, { id: type }, text as PageText, type);

  // Footer areas have no marker of their own: a saved one stays, a missing one is filled in.
  const footer = dbSections.filter((s) => s.page_key === "footer");
  sections.footer = [
    ...footer,
    ...Object.entries(content.footer)
      .filter(([slot]) => !footer.some((s) => s.slot_key === slot))
      .map(([slot, area]) => ({
        id: `footer:${slot}`,
        page_key: "footer",
        slot_key: slot,
        title: "",
        subtitle: "",
        cta_label: "",
        cta_href: "",
        image_url: "",
        sort_order: 0,
        ...area,
      })),
  ];

  // Pages made in the CMS that the shipped texts don't know stay on the site.
  const rest = <T extends { id: string }>(saved: T[], used: T[]) =>
    saved.filter((r) => !used.some((u) => u.id === r.id));
  const gone = [...RETIRED_CATEGORIES, ...Object.keys(content.retired)];
  return {
    games: withoutRetired([...games, ...rest(dbGames, games)], RETIRED_GAMES).sort(bySortOrder),
    categories: withoutRetired([...categories, ...rest(dbCategories, categories)], gone).sort(
      bySortOrder,
    ),
    members,
    posts: [...posts, ...rest(dbPosts, posts)].sort((a, b) =>
      b.published_at.localeCompare(a.published_at),
    ),
    clusters: [...clusters, ...rest(dbClusters, clusters)].sort(bySortOrder),
    guides: withoutRetired([...guides, ...rest(dbGuides, guides)], RETIRED_GUIDES).sort(
      bySortOrder,
    ),
    pages,
    sections,
    redirects,
    settings: (saved) => ({ ...saved, ...newSettings(saved) }),
  };
}
