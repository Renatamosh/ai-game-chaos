// Gives the contact and legal pages the same rows a page saved in /admin has.
import { BUILT_IN_PAGES } from "@/data/built-in-pages";
import type { PageSection } from "@/lib/cms";

export const builtInKey = (slug: string) => `page:${slug}`;
export const isBuiltIn = (slug: string) => BUILT_IN_PAGES.some((p) => p.slug === slug);

const ROWS: PageSection[] = BUILT_IN_PAGES.flatMap((p) => {
  const key = builtInKey(p.slug);
  const row = (slot_key: string, values: Partial<PageSection> = {}): PageSection => ({
    id: `${key}:${slot_key}`,
    page_key: key,
    slot_key,
    title: "",
    subtitle: "",
    body: "",
    cta_label: "",
    cta_href: "",
    image_url: "",
    sort_order: 0,
    ...values,
  });
  return [
    row("cms"),
    row("page", { title: p.title, subtitle: p.slug, body: p.body, cta_label: "published" }),
    row("seo", { title: p.seo.title, body: p.seo.description }),
    ...(p.faqs ?? []).map((f, i) =>
      row(`faq:faq-${i + 1}`, { title: f.q, body: f.a, sort_order: i }),
    ),
  ];
});

/** The saved rows, plus those of each built-in page that was never saved. Needs every "page" row. */
export function withBuiltIn(saved: PageSection[]): PageSection[] {
  const own = saved.filter((r) => r.slot_key === "page");
  const missing = BUILT_IN_PAGES.filter(
    (p) => !own.some((r) => r.page_key === builtInKey(p.slug) || r.subtitle === p.slug),
  ).map((p) => builtInKey(p.slug));
  return [...saved, ...ROWS.filter((r) => missing.includes(r.page_key))];
}

/** The rows of one page, or the built-in ones while nothing is saved for it. */
export const builtInRows = (key: string, saved: PageSection[]): PageSection[] =>
  saved.some((r) => r.slot_key === "page")
    ? saved
    : [...saved, ...ROWS.filter((r) => r.page_key === key)];
