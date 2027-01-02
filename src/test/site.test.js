import { expect, test } from "bun:test";
import { crawlFlags, renderMarkdown, storeCrawlFlags } from "../lib/page-content";
import { questionLists } from "../lib/question-lists";
import { robotsTxt, sitemapTxt, sitemapXml } from "../lib/site-index";
import { gameLength } from "../lib/site";
import { readBackup } from "../lib/site-content";
import { seeded, shuffled } from "../lib/utils";
import { popupSettings, signupsCsv } from "../lib/newsletter";
import { builtInRows, withBuiltIn } from "../lib/built-in";
import { BUILT_IN_PAGES } from "../data/built-in-pages";
import { currentText } from "../lib/moved-text";
import { currentPath, OLD_PATHS, RETIRED_PATHS } from "../lib/retired";
import { TEXT_EDITS } from "../data/moved-texts";
import content from "../data/site-content.json";

const page = (path, flags = "") => ({
  key: path,
  path,
  changefreq: "weekly",
  priority: "0.5",
  flags: crawlFlags(flags),
});

test("sitemaps leave out pages with noindex and pages blocked in robots.txt", () => {
  const pages = [page("/"), page("/a", "noindex"), page("/b", "blocked"), page("/c", "nofollow")];
  expect(sitemapTxt(pages)).toBe("https://omg-games.com/\nhttps://omg-games.com/c\n");
  expect(sitemapXml(pages)).not.toContain("/a<");
});

test("robots.txt blocks a page for every crawler and lists both sitemaps once", () => {
  const txt = robotsTxt(
    "User-agent: *\nAllow: /\n\nUser-agent: GPTBot\nAllow: /\nSitemap: /sitemap.xml",
    ["/blog/a"],
  );
  expect(txt.match(/Disallow: \/blog\/a\$/g)).toHaveLength(2);
  expect(txt.match(/Sitemap:/g)).toHaveLength(2);
  expect(txt).toContain("Sitemap: https://omg-games.com/sitemap.txt");
});

test("crawl flags survive a round trip", () => {
  const flags = { noindex: true, nofollow: false, blocked: true };
  expect(crawlFlags(storeCrawlFlags(flags))).toEqual(flags);
  expect(crawlFlags(undefined)).toEqual({ noindex: false, nofollow: false, blocked: false });
});

test("==text== is highlighted, and H1 is only kept where it is allowed", () => {
  expect(renderMarkdown("a ==b *c*== d")).toContain("<mark>b <em>c</em></mark>");
  expect(renderMarkdown("a == b == c")).not.toContain("<mark>");
  expect(renderMarkdown("# Title")).toContain("<h2>Title</h2>");
  expect(renderMarkdown("# Title", true)).toContain("<h1>Title</h1>");
});

test("games are sorted by their time to play", () => {
  expect(["30 sec", "1 min", "2 min", "5–10 min", "10 min+"].map(gameLength)).toEqual([
    "Up to 1 min",
    "Up to 1 min",
    "2 to 5 min",
    "10 min or more",
    "10 min or more",
  ]);
});

test("question lists follow the game's questions", () => {
  const rows = [
    { kind: "cms:dilemma", payload: { a: "Fly", b: "Swim", category: "work" }, sort_order: 0 },
    { kind: "cms:dilemma", payload: { a: "Run", b: "Walk", category: "funny" }, sort_order: 1 },
  ];
  expect(questionLists("would-you-rather", rows).groups).toEqual([
    { title: "Work", items: ["Would you rather fly or swim?"] },
    { title: "Funny", items: ["Would you rather run or walk?"] },
  ]);
  expect(questionLists("emoji-movie-decoder", []).rounds.length).toBeGreaterThan(9);
});

const livePaths = () => {
  const paths = new Set(["/", "/games", "/blog"]);
  content.games.forEach((g) => paths.add(`/games/${g.slug}`));
  content.categories.forEach((c) => paths.add(`/${c.slug}`));
  content.posts.forEach((p) => paths.add(`/blog/${p.slug}`));
  content.pages.forEach((p) => paths.add(`/${p.slug}`));
  BUILT_IN_PAGES.forEach((p) => paths.add(`/${p.slug}`));
  content.clusters.forEach((c) => c.guides.forEach((g) => paths.add(`/blog/${g.slug}`)));
  return paths;
};

test("the new texts only link to pages that exist", () => {
  const paths = livePaths();
  const links = [...JSON.stringify([content, BUILT_IN_PAGES]).matchAll(/\]\((\/[^)#]*)\)/g)].map(
    (m) => m[1],
  );
  expect(links.length).toBeGreaterThan(50);
  expect(links.filter((l) => !paths.has(l))).toEqual([]);
});

test("every old address leads to a live page in one step", () => {
  const paths = livePaths();
  for (const [old, now] of Object.entries({ ...RETIRED_PATHS, ...OLD_PATHS })) {
    expect(paths.has(old)).toBe(false);
    expect([old, now, paths.has(now)]).toEqual([old, now, true]);
    expect(currentPath(now)).toBe(now);
  }
  expect(currentPath("/categories/word-games")).toBe("/word-games");
  expect(currentPath("/clusters/party-games/new-guide")).toBe("/blog/new-guide");
});

test("saved texts get the new addresses, and keep what was written since", () => {
  const row = (updated_at, body) => ({ page_key: "page:home", slot_key: "cms", updated_at, body });
  const body =
    "[Party](/categories/party-games), [hub](https://omg-games.com/clusters/browser-games) and [all](/#categories)";
  const moved =
    "[Party](/party-games), [hub](https://omg-games.com/blog/why-browser-games-are-back) and [all](/#game-types)";
  for (const time of ["2027-01-01T21:40:00Z", "2027-03-01T10:00:00Z"])
    expect(currentText([row(time, body)])[0].body).toBe(moved);
  const [from, to] = TEXT_EDITS[0];
  expect(currentText(row("2027-01-01T21:40:00Z", from)).body).toBe(to);
  expect(currentText(row("2027-03-01T10:00:00Z", from)).body).toBe(from);
  // Reading a page twice, or saving it again, changes nothing more.
  for (const [, text] of TEXT_EDITS)
    expect(currentText(row("2027-01-01T21:40:00Z", text)).body).toBe(text);
  expect(currentText({ slug: "games-for-one" }).slug).toBe("games-to-play-by-yourself");
});

test("contact and legal pages show their own text until one is saved", () => {
  const saved = (slug, body, updated_at) => ({
    page_key: `page:${slug}`,
    slot_key: "page",
    subtitle: slug,
    body,
    cta_label: "draft",
    updated_at,
  });
  const contact = saved("contact", "Mine", "2027-03-01T10:00:00Z");
  const pages = withBuiltIn([contact]).filter((r) => r.slot_key === "page");
  expect(pages).toHaveLength(BUILT_IN_PAGES.length);
  expect(pages.filter((p) => p.subtitle === "contact")).toEqual([contact]);
  expect(builtInRows("page:contact", [contact])).toEqual([contact]);
  // The unfinished privacy policy of December is replaced, one saved later is not.
  const gaps = "Write to ==[contact email address]==.";
  const old = currentText(saved("privacy-policy", gaps, "2027-01-01T21:40:00Z"));
  expect(old.cta_label).toBe("published");
  expect(old.body).not.toContain("==[");
  expect(currentText(saved("privacy-policy", gaps, "2027-03-01T10:00:00Z")).body).toBe(gaps);
});

test("only a backup of this site can be restored", () => {
  expect(() => readBackup("nonsense")).toThrow("not a backup");
  expect(() => readBackup('{"site":"omg-games.com","tables":{}}')).toThrow("not a backup");
});

test("the signup file is safe to open in a spreadsheet", () => {
  const row = (email) => ({ id: "1", email, page: "/", created_at: "2026-12-23T10:00:00Z" });
  expect(signupsCsv([row("a@b.co"), row("=1+1@b.co")])).toBe(
    `Email,Signed up on,Page\r\n"a@b.co","2026-12-23","/"\r\n"'=1+1@b.co","2026-12-23","/"`,
  );
});

test("the newsletter popup is off until it is switched on", () => {
  expect(popupSettings(undefined).on).toBe(false);
  expect(popupSettings({ cta_href: "on", title: "Hi" })).toMatchObject({ on: true, title: "Hi" });
});

test("a seeded shuffle repeats for its seed and changes for the next game", () => {
  const list = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  expect(shuffled(list, seeded(0.3))).toEqual(shuffled(list, seeded(0.3)));
  expect(shuffled(list, seeded(0.3))).not.toEqual(shuffled(list, seeded(1.3)));
  expect(shuffled(list, seeded(0.3)).sort((a, b) => a - b)).toEqual(list);
});
