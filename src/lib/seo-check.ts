// The SEO checklist shown in the CMS.
import { plainHeading, plainText, renderMarkdown, type PageContent } from "@/lib/page-content";

export interface SeoCheck {
  ok: boolean;
  text: string;
}

export const TITLE_RANGE = [30, 60] as const;
export const DESCRIPTION_RANGE = [70, 160] as const;

export interface SeoInput {
  title: string;
  description: string;
  keyword: string;
  h1: string;
  /** All markdown on the page, in reading order. */
  text: string;
  content?: PageContent;
  /** Names of the fixed images (cover, hero…) the page shows. */
  images?: string[];
  others: { path: string; title: string; description: string }[];
}

const normal = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
const SMALL = new Set(
  "a an and are at by for from how in is it of on or re s the to when with you your".split(" "),
);
const words = (s: string) =>
  normal(s)
    .split(" ")
    .filter((w) => w && !SMALL.has(w))
    .map((w) => (w.length > 3 ? w.replace(/s$/, "") : w));
/** True when one sentence holds every word of the phrase. Search engines read close variants alike. */
const mentions = (text: string, keyword: string) =>
  text.split(/[.!?\n]+\s/).some((sentence) => {
    const found = new Set(words(sentence));
    return words(keyword).every((w) => found.has(w));
  });

function length(name: string, value: string, [min, max]: readonly [number, number]): SeoCheck {
  const n = value.length;
  if (!n) return { ok: false, text: `Add a ${name}` };
  if (n < min)
    return { ok: false, text: `The ${name} is short: ${n} characters, aim for ${min}–${max}` };
  if (n > max)
    return {
      ok: false,
      text: `The ${name} may be cut off: ${n} characters, aim for ${min}–${max}`,
    };
  return { ok: true, text: `The ${name} has a good length (${n} characters)` };
}

/** Checks that only need the title and description, so they can run for the whole page list. */
export function snippetChecks(
  input: Pick<SeoInput, "title" | "description" | "others">,
): SeoCheck[] {
  const checks = [
    length("search title", input.title, TITLE_RANGE),
    length("search description", input.description, DESCRIPTION_RANGE),
  ];
  const sameTitle =
    input.title && input.others.find((o) => normal(o.title) === normal(input.title));
  if (sameTitle) checks.push({ ok: false, text: `${sameTitle.path} has the same search title` });
  const sameDescription =
    input.description &&
    input.others.find((o) => normal(o.description) === normal(input.description));
  if (sameDescription)
    checks.push({ ok: false, text: `${sameDescription.path} has the same search description` });
  return checks;
}

export function seoChecks(input: SeoInput): SeoCheck[] {
  const checks = snippetChecks(input);
  const { keyword, content } = input;
  if (!keyword.trim())
    checks.push({ ok: false, text: "Choose the search phrase this page should rank for" });
  else
    for (const [where, value] of [
      ["search title", input.title],
      ["search description", input.description],
      ["main heading", plainHeading(input.h1)],
      ["page text", plainText(input.text)],
    ]) {
      const ok = mentions(value, keyword);
      checks.push({
        ok,
        text: ok
          ? `The ${where} mentions “${keyword.trim()}”`
          : `Mention “${keyword.trim()}” in the ${where}`,
      });
    }

  const count = plainText(input.text).split(" ").filter(Boolean).length;
  checks.push({
    ok: count >= 300,
    text:
      count >= 300 ? `${count} words of text` : `Only ${count} words of text, aim for 300 or more`,
  });

  const html = renderMarkdown(input.text, true);
  const h1s = (html.match(/<h1[ >]/g) ?? []).length;
  if (h1s)
    checks.push({
      ok: false,
      text: `The page has ${h1s + 1} main headings (H1). Keep the title as the only one and use H2 in the text`,
    });

  const links = (html.match(/<a [^>]*href="(?:\/(?!\/)|https:\/\/omg-games\.com)/g) ?? []).length;
  checks.push({
    ok: links >= 2,
    text:
      links >= 2
        ? `${links} links to other pages of the site`
        : "Link to at least 2 other pages of the site",
  });

  const missingAlt =
    (content?.blocks.filter((b) => b.image_url && !b.image_alt.trim()).length ?? 0) +
    (input.images ?? []).filter((name) => !content?.alts[name]?.trim()).length +
    (html.match(/<img [^>]*alt="(?:Image)?"/g) ?? []).length;
  if (missingAlt)
    checks.push({
      ok: false,
      text: `${missingAlt} image${missingAlt > 1 ? "s need" : " needs"} a description (alt text)`,
    });

  const faqs = content?.faqs.filter((f) => f.q.trim() && f.a.trim()).length ?? 0;
  checks.push({
    ok: faqs > 0,
    text: faqs
      ? `${faqs} FAQ${faqs > 1 ? "s" : ""} with schema`
      : "Add a few FAQs, which AI answers often quote",
  });
  return checks;
}
