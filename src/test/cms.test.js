import { describe, expect, test } from "bun:test";
import { PAGE_DEFAULTS } from "../data/page-defaults";
import { splitTitle } from "../lib/content-import";
import {
  defaultSearchTitle,
  pageHead,
  renderMarkdown,
  resolvePageContent,
} from "../lib/page-content";
import {
  bankItems,
  bankKind,
  GAME_BANKS,
  importItems,
  itemProblem,
  nextIndex,
  parseTable,
} from "../lib/question-banks";
import { seoChecks } from "../lib/seo-check";

const row = (slot_key, values = {}) => ({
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
const WYR = "game:would-you-rather";

describe("page content", () => {
  test("a page keeps its built-in text until it is saved in the CMS", () => {
    const page = resolvePageContent(WYR, []);
    expect(page.h1).toBe(PAGE_DEFAULTS[WYR].h1);
    expect(page.blocks).toHaveLength(1);
  });
  test("removing every section of a saved page does not bring the built-in text back", () => {
    const page = resolvePageContent(WYR, [row("cms"), row("hero", { title: "New" })]);
    expect(page.h1).toBe("New");
    expect(page.lead).toBe("");
    expect(page.blocks).toEqual([]);
  });
  test("sections follow their saved order", () => {
    const page = resolvePageContent(WYR, [
      row("cms"),
      row("block:b", { title: "2", sort_order: 1 }),
      row("block:a", { title: "1" }),
    ]);
    expect(page.blocks.map((b) => b.title)).toEqual(["1", "2"]);
  });
});

describe("markdown", () => {
  test("text never adds a second H1", () => {
    expect(renderMarkdown("# Title")).toContain("<h2>Title</h2>");
  });
  test("SQL-escaped apostrophes are repaired", () => {
    expect(renderMarkdown("don''t")).toContain("don&#39;t");
  });
});

describe("search data", () => {
  test("categories are not called Games twice", () => {
    expect(defaultSearchTitle("category", "Party Games")).toBe(
      "Party Games — Free Online Browser Games | OMG Games",
    );
    expect(defaultSearchTitle("category", "Brain")).toBe(
      "Brain Games — Free Online Browser Games | OMG Games",
    );
  });
  test("noindex, canonical, sharing text and FAQ schema reach the head", () => {
    const content = resolvePageContent("page:x", [
      row("cms"),
      row("seo", { cta_label: "noindex", cta_href: "https://example.com/a" }),
      row("social", { title: "Share" }),
      row("faq:1", { title: "Q </script>?", body: "**A**" }),
    ]);
    const head = pageHead({ path: "/x", title: "T", description: "D", content, schema: [] });
    expect(head.meta).toContainEqual({ name: "robots", content: "noindex, follow" });
    expect(head.meta).toContainEqual({ property: "og:title", content: "Share" });
    expect(head.links[0].href).toBe("https://example.com/a");
    expect(head.scripts[0].children).not.toContain("</script>");
    expect(
      JSON.parse(head.scripts[0].children)["@graph"][0].mainEntity[0].acceptedAnswer.text,
    ).toBe("A");
  });
  test("the checklist finds the keyword regardless of case and punctuation", () => {
    const checks = seoChecks({
      title: "Would You Rather: Questions",
      description: "",
      keyword: "would you rather questions",
      h1: "",
      text: "",
      others: [],
    });
    expect(checks).toContainEqual({
      ok: true,
      text: "The search title mentions “would you rather questions”",
    });
  });
});

describe("question lists", () => {
  const banks = Object.entries(GAME_BANKS).flatMap(([slug, list]) =>
    list.map((bank) => [slug, bank]),
  );
  test.each(banks)("%s: every built-in question is valid", (slug, bank) => {
    expect(bank.defaults.map((d) => itemProblem(bank, d)).filter(Boolean)).toEqual([]);
    expect(bank.defaults.length).toBeGreaterThanOrEqual(bank.min);
  });
  test("a game falls back to its built-in list when the saved one is unusable", () => {
    const bank = GAME_BANKS["would-you-rather"][0];
    const rows = [{ kind: bankKind(bank), payload: { a: "Only half" } }];
    expect(bankItems("would-you-rather", "dilemma", rows)).toBe(bank.defaults);
  });
  test("imports CSV with quotes, headers and semicolons, and explains rejected rows", () => {
    const bank = GAME_BANKS["would-you-rather"][0];
    const csv = importItems(
      bank,
      parseTable('Option A,Option B,Category\n"One, ""two""",Three,Moral\nx,,funny', true),
    );
    expect(csv.items).toEqual([{ a: 'One, "two"', b: "Three", category: "moral" }]);
    expect(csv.problems).toEqual(['Line 3: "Option B" is empty']);
    expect(importItems(bank, parseTable("a;b;weird", true)).items).toHaveLength(1);
    expect(importItems(bank, parseTable("a\tb, c\tweird", false)).items[0].b).toBe("b, c");
  });
  test("the next question is always a different one, and a single question never hangs", () => {
    for (let i = 0; i < 50; i++) expect(nextIndex(1, 3)).not.toBe(1);
    expect(nextIndex(0, 1)).toBe(0);
  });
});

describe("document import", () => {
  test("the document's title moves out of the text", () => {
    expect(splitTitle("# My **post**\n\nHello")).toEqual({ title: "My post", body: "Hello" });
  });
});
