import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import {
  buckets,
  countries,
  GAMES_WITH_END,
  groupSources,
  nameSource,
  periodOf,
  toCsv,
} from "../lib/analytics";
import { deviceOf, isBot } from "../lib/visitor-agent";
import { arrival } from "../lib/visits";

const now = new Date(2027, 0, 15, 14, 30);

describe("periods", () => {
  test("today is compared with yesterday up to the same time", () => {
    const p = periodOf({ id: "today" }, now);
    expect(p.from).toEqual(new Date(2027, 0, 15));
    expect(p.before).toEqual({ from: new Date(2027, 0, 14), to: new Date(2027, 0, 14, 14, 30) });
    expect(buckets(p.from, p.to, p.unit)).toHaveLength(15);
  });
  test("7 days and a month include today", () => {
    const week = periodOf({ id: "7d" }, now);
    expect(buckets(week.from, week.to, week.unit).map((b) => b.key.slice(8, 10))).toEqual([
      "09",
      "10",
      "11",
      "12",
      "13",
      "14",
      "15",
    ]);
    const month = periodOf({ id: "30d" }, now);
    expect(buckets(month.from, month.to, month.unit)).toHaveLength(30);
  });
  test("a custom period includes both days, in either order", () => {
    const p = periodOf({ id: "custom", from: "2027-01-05", to: "2027-01-03" }, now);
    expect([p.from, p.to]).toEqual([new Date(2027, 0, 3), new Date(2027, 0, 6)]);
    expect(p.before.from).toEqual(new Date(2026, 11, 31));
    expect(periodOf({ id: "custom", from: "2027-01-05", to: "2027-01-05" }, now).unit).toBe("hour");
    expect(periodOf({ id: "custom", from: "2026-01-05", to: "2027-01-05" }, now).unit).toBe(
      "month",
    );
  });
});

describe("sources", () => {
  test.each([
    ["google.co.uk", "", "Google", "Search engines"],
    ["chatgpt.com", "", "ChatGPT", "AI assistants"],
    ["gemini.google.com", "", "Gemini", "AI assistants"],
    ["mail.google.com", "", "Gmail", "Email"],
    ["l.instagram.com", "", "Instagram", "Social media"],
    ["t.co", "", "X (Twitter)", "Social media"],
    ["google", "cpc", "Google", "Paid ads"],
    ["boredpanda.com", "", "boredpanda.com", "Other websites"],
    ["", "", "Direct or unknown", "Direct or unknown"],
  ])("%s %s", (source, medium, name, channel) => {
    expect(nameSource(source, medium)).toEqual({ name, channel });
  });
  test("adds up the addresses of one site", () => {
    const row = (source, visits) => ({
      source,
      medium: "",
      visits,
      engaged: 1,
      seconds: 10,
      played: 0,
    });
    const [google] = groupSources([row("google.com", 3), row("google.de", 2)], "name");
    expect(google).toMatchObject({ name: "Google", raw: ["google.com", "google.de"], visits: 5 });
  });
  test("a campaign link wins from the referring site, and the site itself is no source", () => {
    expect(arrival("?utm_source=ig&utm_campaign=jan", "https://x.com/a", "omg-games.com")).toEqual({
      source: "ig",
      medium: "",
      campaign: "jan",
    });
    expect(arrival("", "https://www.google.com/", "omg-games.com").source).toBe("google.com");
    expect(arrival("", "https://omg-games.com/blog", "omg-games.com").source).toBe("");
    expect(arrival("", "", "omg-games.com").source).toBe("");
  });
});

test("countries follow from the time zone, also by its old name", () => {
  const zones = [
    ["Asia/Calcutta", 1],
    ["Asia/Kolkata", 1],
    ["America/Chicago", 5],
    ["UTC", 1],
  ];
  expect(countries(zones.map(([name, visits]) => ({ name, visits })))).toEqual([
    { name: "United States", visits: 5 },
    { name: "India", visits: 2 },
    { name: "Unknown", visits: 1 },
  ]);
});

test("robots and devices", () => {
  const iphone =
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Mobile/15E148 Safari/604.1";
  const tablet = "Mozilla/5.0 (Linux; Android 15; SM-X710) Chrome/140.0.0.0 Safari/537.36";
  const windows = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0.0.0 Safari/537.36";
  expect([iphone, tablet, windows].map(deviceOf)).toEqual(["Phone", "Tablet", "Computer"]);
  expect([iphone, tablet, windows].some(isBot)).toBe(false);
  for (const a of ["", "Mozilla/5.0 (compatible; Googlebot/2.1)", "GPTBot/1.2", "curl/8"])
    expect(isBot(a)).toBe(true);
});

test("the games with an end are exactly the ones that report it", () => {
  const dir = new URL("../routes/", import.meta.url);
  const reporting = readdirSync(dir)
    .filter(
      (f) => f.startsWith("games.") && /finished=\{/.test(readFileSync(new URL(f, dir), "utf8")),
    )
    .map((f) => f.slice("games.".length, -".tsx".length));
  expect(reporting.sort()).toEqual([...GAMES_WITH_END].sort());
});

test("a page name cannot run as a formula in the spreadsheet", () => {
  expect(toCsv(["Page", "Views"], [["=1+1", 3]])).toBe('"Page","Views"\r\n"\'=1+1","3"');
});
