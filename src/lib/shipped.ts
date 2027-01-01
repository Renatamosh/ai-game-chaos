// The texts in src/data/site-content.json, shown until they are put in the CMS with the button
// "Add the new texts". Until then a page saved in the CMS keeps its saved text, and every other
// page gets the shipped one. Once the button has run, this file does nothing.
import { supabase } from "@/integrations/supabase/client";
import type {
  BlogPost,
  Category,
  Cluster,
  ClusterPage,
  Game,
  PageSection,
  SiteSettings,
  StandalonePage,
} from "@/lib/cms";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = supabase as any;

export interface ShippedSite {
  games: Game[];
  categories: Category[];
  /** Ids of the games in each category, by category id. */
  members: Record<string, string[]>;
  posts: BlogPost[];
  clusters: Cluster[];
  guides: ClusterPage[];
  pages: StandalonePage[];
  /** The text of each page that is not saved in the CMS yet, by page key. */
  sections: Record<string, PageSection[]>;
  redirects: Record<string, string>;
  /** Fills in the site settings that still hold the old texts. */
  settings: (saved: SiteSettings) => SiteSettings;
}

// Long enough for one page to load, short enough that a saved change shows at once.
const KEEP = 2_000;
// Once the CMS has the texts, only that fact is remembered.
const KEEP_INSTALLED = 60_000;
let cached: { until: number; site: Promise<ShippedSite | null> } | undefined;

/** The site with the shipped texts filled in, or null when the CMS has them. */
export function shippedSite(): Promise<ShippedSite | null> {
  if (!cached || Date.now() > cached.until) {
    const entry = { until: Date.now() + KEEP, site: load() };
    // A failed read must not be remembered.
    entry.site.then(
      (site) => {
        if (!site) entry.until = Date.now() + KEEP_INSTALLED;
      },
      () => {
        if (cached === entry) cached = undefined;
      },
    );
    cached = entry;
  }
  return cached.site;
}

async function load(): Promise<ShippedSite | null> {
  const { data, error } = await sb
    .from("page_sections")
    .select("page_key,slot_key")
    .in("slot_key", ["cms", "installed"]);
  if (error) throw error;
  const marks = (data ?? []) as Pick<PageSection, "page_key" | "slot_key">[];
  if (marks.some((m) => m.slot_key === "installed" && m.page_key === "site-content")) return null;
  const { buildShippedSite } = await import("@/lib/shipped-site");
  return buildShippedSite(
    new Set(marks.filter((m) => m.slot_key === "cms").map((m) => m.page_key)),
  );
}
