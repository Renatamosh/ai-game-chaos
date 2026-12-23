import { expect, test } from "bun:test";
import { crawlFlags, renderMarkdown, storeCrawlFlags } from "../lib/page-content";
import { questionLists } from "../lib/question-lists";
import { robotsTxt, sitemapTxt, sitemapXml } from "../lib/site-index";
import { cupSize, resolveLook } from "../lib/site";
import { readBackup } from "../lib/site-content";
import { seeded, shuffled } from "../lib/utils";
import { popupSettings, signupsCsv } from "../lib/newsletter";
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

test("cup sizes follow the time to play", () => {
  expect(["30 sec", "1 min", "2 min", "5–10 min", "10 min+"].map(cupSize)).toEqual([
    "Espresso",
    "Espresso",
    "Cappuccino",
    "Long brunch",
    "Long brunch",
  ]);
});

test("a damaged card picture falls back to the design's one", () => {
  const look = resolveLook("game:vibe-check", { title: "ghost", subtitle: "", cta_label: "pink" });
  expect(look).toEqual({ character: "cookie", text: "", color: "lilac" });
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

test("the new texts only link to pages that exist", () => {
  const paths = new Set(["/", "/games", "/blog"]);
  content.games.forEach((g) => paths.add(`/games/${g.slug}`));
  content.categories.forEach((c) => paths.add(`/categories/${c.slug}`));
  content.posts.forEach((p) => paths.add(`/blog/${p.slug}`));
  content.pages.forEach((p) => paths.add(`/${p.slug}`));
  content.clusters.forEach((c) => {
    paths.add(`/clusters/${c.slug}`);
    c.guides.forEach((g) => paths.add(`/clusters/${c.slug}/${g.slug}`));
  });
  const links = [...JSON.stringify(content).matchAll(/\]\((\/[^)#]*)\)/g)].map((m) => m[1]);
  expect(links.length).toBeGreaterThan(50);
  expect(links.filter((l) => !paths.has(l))).toEqual([]);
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
