// Brings rows from the database up to date with the addresses of January 2027. Saved texts still
// link to /categories/… and /clusters/…, and hold the old search phrases. Everything that reads
// the CMS, on the site and in /admin, passes its rows through here, so both show the same text
// and saving a page in /admin stores the new one.
import { BUILT_IN_PAGES } from "@/data/built-in-pages";
import { CATEGORY_EDITS, TEXT_EDITS } from "@/data/moved-texts";
import { currentPath, RENAMED_CATEGORIES } from "@/lib/retired";

/** Rows saved later than this were edited with the new texts in view, so they are left alone. */
const MOVED_AT = Date.parse("2027-01-02T00:00:00Z");

const LINK =
  /(^|[\s("'|]|https:\/\/(?:www\.)?omg-games\.com)(\/(?:categories|clusters)(?:\/[a-z0-9-]+)*)/g;

/** The text with every link to an old address pointing at the new one. */
export const currentLinks = (text: string): string =>
  text
    .replace(LINK, (_, before: string, path: string) => before + currentPath(path))
    .replaceAll("/#categories", "/#game-types");

/** What a row is called or belongs to. Never text. */
const NAMES = new Set(["id", "page_key", "slot_key", "updated_at", "created_at"]);

export function currentText<T>(data: T): T {
  if (Array.isArray(data)) return data.map(currentText) as T;
  if (!data || typeof data !== "object") return data;
  const row = data as Record<string, unknown>;
  const old = Date.parse(String(row.updated_at ?? "")) < MOVED_AT;
  const key = String(row.page_key ?? "");
  const next: Record<string, unknown> = {};
  for (const [field, value] of Object.entries(row)) {
    if (typeof value !== "string" || NAMES.has(field)) {
      // Joined rows, such as the games of a category.
      next[field] = value && typeof value === "object" ? currentText(value) : value;
      continue;
    }
    let text = Object.hasOwn(RENAMED_CATEGORIES, value)
      ? RENAMED_CATEGORIES[value]
      : currentLinks(value);
    if (old) {
      for (const [from, to] of TEXT_EDITS)
        if (text.includes(from)) text = text.replace(from, () => to);
      if (key.startsWith("category:") && Object.hasOwn(CATEGORY_EDITS, text))
        text = CATEGORY_EDITS[text];
    }
    next[field] = text;
  }
  // Would You Rather is a question game first.
  if (
    old &&
    key === "game:would-you-rather" &&
    row.slot_key === "game" &&
    row.cta_href === "party-games"
  )
    next.cta_href = "question-games";
  // The first privacy policy was a draft with gaps to fill in. The finished one takes its place.
  if (row.slot_key === "page" && old && String(row.body).includes("==[")) {
    const policy = BUILT_IN_PAGES.find((p) => p.slug === row.subtitle);
    if (policy) Object.assign(next, { body: policy.body, cta_label: "published" });
  }
  return next as T;
}
