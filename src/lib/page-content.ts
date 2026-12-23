// Page content shared by the public pages and the CMS editor.
//
// Everything beyond a page's own table row (extra text sections, FAQs, the
// answer box and advanced SEO) lives in public.page_sections, keyed by page:
//   cms          marker: this page has been saved in the CMS, so ignore PAGE_DEFAULTS
//   hero         title = H1, subtitle = intro line, cta_label = small label above the H1
//   answer       title + body of the short answer box
//   block:<id>   title = H2, body = markdown, image_url, subtitle = image alt text, cta_*
//   faq:<id>     title = question, body = answer
//   seo          title / body = search title / description (pages without their own table row),
//                subtitle = focus keyword, image_url = sharing image,
//                cta_href = custom canonical, cta_label = "noindex" to hide from search
//   social       title / body = sharing title / description
import { Marked } from "marked";
import type { PageSection } from "@/lib/cms";
import { PAGE_DEFAULTS } from "@/data/page-defaults";

export const SITE_URL = "https://omg-games.com";

export interface ContentBlock {
  id: string;
  title: string;
  body: string;
  image_url: string;
  image_alt: string;
  cta_label: string;
  cta_href: string;
}
export interface FaqItem {
  id: string;
  q: string;
  a: string;
}
export interface SeoExtras {
  title: string;
  description: string;
  keyword: string;
  image_url: string;
  canonical: string;
  noindex: boolean;
  social_title: string;
  social_description: string;
}
export interface PageContent {
  managed: boolean;
  label: string;
  h1: string;
  lead: string;
  answer: { title: string; body: string };
  blocks: ContentBlock[];
  faqs: FaqItem[];
  seo: SeoExtras;
}

type Row = Pick<
  PageSection,
  "slot_key" | "title" | "subtitle" | "body" | "cta_label" | "cta_href" | "image_url" | "sort_order"
>;

export function resolvePageContent(pageKey: string, rows: Row[]): PageContent {
  const defaults = PAGE_DEFAULTS[pageKey];
  const slot = (key: string) => rows.find((r) => r.slot_key === key);
  const list = (prefix: string) =>
    rows.filter((r) => r.slot_key.startsWith(prefix)).sort((a, b) => a.sort_order - b.sort_order);

  const managed = Boolean(slot("cms"));
  const hero = slot("hero");
  const answer = slot("answer");
  const seo = slot("seo");
  const social = slot("social");
  const heroText = (saved: string | undefined, fallback: string | undefined) =>
    (managed && hero ? saved : saved || fallback) ?? "";

  return {
    managed,
    label: heroText(hero?.cta_label, defaults?.label),
    h1: hero?.title || defaults?.h1 || "",
    lead: heroText(hero?.subtitle, defaults?.lead),
    answer: { title: answer?.title ?? "", body: answer?.body ?? "" },
    blocks: managed
      ? list("block:").map((r) => ({
          id: r.slot_key.slice("block:".length),
          title: r.title,
          body: r.body,
          image_url: r.image_url ?? "",
          image_alt: r.subtitle,
          cta_label: r.cta_label,
          cta_href: r.cta_href,
        }))
      : (defaults?.blocks ?? []).map((b, i) => ({
          id: `default-${i + 1}`,
          title: b.title,
          body: b.body,
          image_url: "",
          image_alt: "",
          cta_label: "",
          cta_href: "",
        })),
    faqs: managed
      ? list("faq:").map((r) => ({ id: r.slot_key.slice("faq:".length), q: r.title, a: r.body }))
      : (defaults?.faqs ?? []).map((f, i) => ({ id: `default-${i + 1}`, ...f })),
    seo: {
      title: seo?.title ?? "",
      description: seo?.body ?? "",
      keyword: seo?.subtitle ?? "",
      image_url: seo?.image_url ?? "",
      canonical: seo?.cta_href ?? "",
      noindex: seo?.cta_label === "noindex",
      social_title: social?.title ?? "",
      social_description: social?.body ?? "",
    },
  };
}

// ---------- text helpers ----------

const markdown = new Marked({
  gfm: true,
  breaks: true,
  // The page title is the only H1, so a "# Heading" inside the text becomes an H2.
  walkTokens(token) {
    if (token.type === "heading" && token.depth === 1) token.depth = 2;
  },
});

/** Some imported guides were stored with SQL-escaped apostrophes (don''t). */
export function fixDoubledApostrophes(text: string): string {
  return text.replace(/([\p{L}\p{N}])''(?!')/gu, "$1'");
}

export function renderMarkdown(text: string | null | undefined): string {
  return markdown.parse(fixDoubledApostrophes(text ?? ""), { async: false }) as string;
}

/** Heading text without the *accent* markers. */
export function plainHeading(text: string): string {
  return text.replace(/\*([^*]+)\*/g, "$1").trim();
}

/** Markdown reduced to readable text, for word counts and structured data. */
export function plainText(text: string): string {
  return renderMarkdown(text)
    .replace(/<[^>]+>/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

export function withBrand(title: string): string {
  return /omg[\s-]?games/i.test(title) ? title : `${title} | OMG Games`;
}

/** "Party" → "Party games", but "Party Games" stays as it is. */
export function gamesLabel(title: string): string {
  const t = title.trim();
  return /\bgames?$/i.test(t) ? t : `${t} games`;
}

/** The search title a page gets when no search title was written for it. */
export function defaultSearchTitle(type: string, title: string): string {
  if (type === "category") {
    const label = gamesLabel(title).replace(/ games$/, " Games");
    return `${label} — Free Online Browser Games | OMG Games`;
  }
  if (type === "cluster") return `${title} — Guides & Tips | OMG Games`;
  return withBrand(plainHeading(title));
}

// ---------- <head> ----------

export function faqSchema(faqs: FaqItem[]): object[] {
  const items = faqs.filter((f) => f.q.trim() && f.a.trim());
  if (!items.length) return [];
  return [
    {
      "@type": "FAQPage",
      mainEntity: items.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: plainText(f.a) },
      })),
    },
  ];
}

const isAbsolute = (url: string | null | undefined): url is string =>
  /^https?:\/\//.test(url ?? "");

/** JSON-LD is written inside a <script>, so "</script>" in CMS text must not be able to close it. */
function jsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}

export function pageHead(opts: {
  path: string;
  title: string;
  description: string;
  socialTitle?: string;
  type?: "website" | "article";
  image?: string | null;
  keywords?: string[];
  publishedAt?: string;
  content?: PageContent;
  schema: object[];
}) {
  const seo = opts.content?.seo;
  const url = isAbsolute(seo?.canonical) ? seo.canonical : `${SITE_URL}${opts.path}`;
  const socialTitle = seo?.social_title || opts.socialTitle || opts.title;
  const socialDescription = seo?.social_description || opts.description;
  const image = [seo?.image_url, opts.image].find(isAbsolute);
  const graph = [...opts.schema, ...faqSchema(opts.content?.faqs ?? [])];
  return {
    meta: [
      { title: opts.title },
      { name: "description", content: opts.description },
      { property: "og:title", content: socialTitle },
      { property: "og:description", content: socialDescription },
      { property: "og:url", content: url },
      { property: "og:type", content: opts.type ?? "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: socialTitle },
      { name: "twitter:description", content: socialDescription },
      ...(image
        ? [
            { property: "og:image", content: image },
            { name: "twitter:image", content: image },
          ]
        : []),
      ...(opts.publishedAt
        ? [{ property: "article:published_time", content: opts.publishedAt }]
        : []),
      ...(opts.keywords?.length ? [{ name: "keywords", content: opts.keywords.join(", ") }] : []),
      ...(seo?.noindex ? [{ name: "robots", content: "noindex, follow" }] : []),
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: graph.length
      ? [
          {
            type: "application/ld+json",
            children: jsonLd({ "@context": "https://schema.org", "@graph": graph }),
          },
        ]
      : [],
  };
}
