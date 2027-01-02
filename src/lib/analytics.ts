// The numbers behind /admin → Analytics. The database adds up the visits of a period
// (supabase/migrations/20270102090000_analytics.sql); this file picks the periods and names things.
import { COUNTRY_ZONES } from "@/data/time-zones";
import { supabase } from "@/integrations/supabase/client";

export interface Totals {
  visitors: number;
  visits: number;
  views: number;
  /** Visits of ten seconds or more, with a second page or with a game played. */
  engaged: number;
  seconds: number;
  /** Visits in which a game was played. */
  played: number;
}
export interface PageRow {
  path: string;
  views: number;
  visitors: number;
  seconds: number;
  entries: number;
  bounces: number;
  exits: number;
  starts: number;
  finishes: number;
  taps: number;
  visits: number;
  played_later: number;
}
export interface SourceRow {
  source: string;
  medium: string;
  visits: number;
  engaged: number;
  seconds: number;
  played: number;
}
export interface CampaignRow {
  campaign: string;
  source: string;
  medium: string;
  visits: number;
  engaged: number;
  played: number;
}
interface Named {
  name: string;
  visits: number;
}
export interface Report {
  totals: Totals;
  series: ({ at: string } & Totals)[];
  pages: PageRow[];
  sources: SourceRow[];
  campaigns: CampaignRow[];
  devices: Named[];
  zones: Named[];
  next: { path: string | null; views: number }[];
}

// ---- Periods ----

export type RangeId = "today" | "24h" | "7d" | "30d" | "custom";
export interface Range {
  id: RangeId;
  /** Dates as YYYY-MM-DD, for a custom period. Both days are included. */
  from?: string;
  to?: string;
}
export type Unit = "hour" | "day" | "month";
export interface Period {
  from: Date;
  to: Date;
  unit: Unit;
  /** The same stretch of time just before it. */
  before: { from: Date; to: Date };
}

const midnight = (d: Date, days = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + days);
const localDate = (date: string) => {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(y, m - 1, d);
};
/** The same time on an earlier day, also across a change of the clock. */
const earlier = (d: Date, days: number) => {
  const out = new Date(d);
  out.setDate(out.getDate() - days);
  return out;
};

export function periodOf(range: Range, now = new Date()): Period {
  const days = (from: Date, to: Date, count: number, unit: Unit): Period => ({
    from,
    to,
    unit,
    before: { from: earlier(from, count), to: earlier(to, count) },
  });
  if (range.id === "24h") return days(earlier(now, 1), now, 1, "hour");
  if (range.id === "7d") return days(midnight(now, -6), now, 7, "day");
  if (range.id === "30d") return days(midnight(now, -29), now, 30, "day");
  if (range.id === "custom" && range.from && range.to) {
    const [a, b] = [localDate(range.from), localDate(range.to)].sort((x, y) => +x - +y);
    const end = midnight(b, 1);
    const count = Math.round((+end - +a) / 864e5);
    const unit = count === 1 ? "hour" : count <= 92 ? "day" : "month";
    return days(a, end > now && a < now ? now : end, count, unit);
  }
  return days(midnight(now), now, 1, "hour");
}

const two = (n: number) => String(n).padStart(2, "0");

/** Every hour, day or month of the period, so that a quiet one shows as zero. */
export function buckets(from: Date, to: Date, unit: Unit): { key: string; date: Date }[] {
  const out = [];
  const date =
    unit === "month"
      ? new Date(from.getFullYear(), from.getMonth(), 1)
      : new Date(midnight(from).setHours(unit === "hour" ? from.getHours() : 0));
  while (date < to) {
    const hour = unit === "hour" ? two(date.getHours()) : "00";
    out.push({
      key: `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}T${hour}:00`,
      date: new Date(date),
    });
    if (unit === "hour") date.setTime(+date + 36e5);
    else if (unit === "day") date.setDate(date.getDate() + 1);
    else date.setMonth(date.getMonth() + 1);
  }
  return out;
}

const NOTHING: Totals = { visitors: 0, visits: 0, views: 0, engaged: 0, seconds: 0, played: 0 };
const fill = (report: Report, from: Date, to: Date, unit: Unit) => {
  const known = new Map(report.series.map((s) => [s.at, s]));
  return buckets(from, to, unit).map((b) => ({ ...NOTHING, ...known.get(b.key), date: b.date }));
};
export type Point = Totals & { date: Date };

// ---- Loading ----

export interface Filters {
  path?: string;
  /** A source as it is shown, with everything in the database that goes by that name. */
  source?: { name: string; raw: string[] };
}
export interface Analytics {
  period: Period;
  now: Report;
  before: Report;
  points: Point[];
  pointsBefore: Point[];
}

/** The chosen period and the one before it, or null when the tables have not been set up yet. */
export async function fetchAnalytics(range: Range, filters: Filters): Promise<Analytics | null> {
  const period = periodOf(range);
  const load = async (from: Date, to: Date): Promise<Report | null> => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any).rpc("analytics_report", {
      from_time: from.toISOString(),
      to_time: to.toISOString(),
      zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      unit: period.unit,
      only_path: filters.path ?? null,
      only_sources: filters.source?.raw ?? null,
    });
    if (error && ["PGRST202", "42883", "42P01"].includes(error.code)) return null;
    if (error) throw new Error(error.message);
    return data;
  };
  const [now, before] = await Promise.all([
    load(period.from, period.to),
    load(period.before.from, period.before.to),
  ]);
  if (!now || !before) return null;
  return {
    period,
    now,
    before,
    points: fill(now, period.from, period.to, period.unit),
    pointsBefore: fill(before, period.before.from, period.before.to, period.unit),
  };
}

// ---- Sources ----

export type Channel =
  | "Search engines"
  | "AI assistants"
  | "Social media"
  | "Email"
  | "Paid ads"
  | "Other websites"
  | "Direct or unknown";

// The first match wins: gemini.google.com is an assistant, mail.google.com is email.
const KNOWN: [RegExp, string, Channel][] = [
  [/chatgpt|openai/, "ChatGPT", "AI assistants"],
  [/perplexity/, "Perplexity", "AI assistants"],
  [/gemini|bard\.google/, "Gemini", "AI assistants"],
  [/claude\.(ai|com)|anthropic/, "Claude", "AI assistants"],
  [/copilot/, "Copilot", "AI assistants"],
  [/deepseek/, "DeepSeek", "AI assistants"],
  [/^grok|\.grok\.|^x\.ai/, "Grok", "AI assistants"],
  [/(^|\.)mistral\./, "Mistral", "AI assistants"],
  [/(^|\.)meta\.ai$/, "Meta AI", "AI assistants"],
  [/^(you|poe|phind)\.com$/, "Other AI assistants", "AI assistants"],
  [/mail\.google|android\.gm$|^gmail/, "Gmail", "Email"],
  [/outlook|mail\.(yahoo|live)|^mail\.|webmail/, "Other email", "Email"],
  [/newsletter/, "Newsletter", "Email"],
  [/(^|\.)google(\.|$)/, "Google", "Search engines"],
  [/(^|\.)bing(\.|$)/, "Bing", "Search engines"],
  [/duckduckgo/, "DuckDuckGo", "Search engines"],
  [/(^|\.)yahoo(\.|$)/, "Yahoo", "Search engines"],
  [/(^|\.)yandex(\.|$)|^ya\.ru$/, "Yandex", "Search engines"],
  [/(^|\.)ecosia\./, "Ecosia", "Search engines"],
  [/(^|\.)baidu\./, "Baidu", "Search engines"],
  [/search\.brave/, "Brave", "Search engines"],
  [/(^|\.)(qwant|startpage|naver|kagi|seznam)\./, "Other search engines", "Search engines"],
  [/facebook|(^|\.)fb(\.|$)|messenger/, "Facebook", "Social media"],
  [/instagram|^ig$/, "Instagram", "Social media"],
  [/^t\.co$|twitter|(^|\.)x\.com$/, "X (Twitter)", "Social media"],
  [/reddit/, "Reddit", "Social media"],
  [/pinterest|^pin\.it$/, "Pinterest", "Social media"],
  [/tiktok/, "TikTok", "Social media"],
  [/linkedin|lnkd\.in/, "LinkedIn", "Social media"],
  [/youtube|youtu\.be/, "YouTube", "Social media"],
  [/whatsapp|^wa\.me$/, "WhatsApp", "Social media"],
  [/telegram|^t\.me$/, "Telegram", "Social media"],
  [/threads\.(net|com)/, "Threads", "Social media"],
  [/snapchat/, "Snapchat", "Social media"],
  [/discord/, "Discord", "Social media"],
  [/quora/, "Quora", "Social media"],
  [/bsky/, "Bluesky", "Social media"],
];

export function nameSource(source: string, medium = ""): { name: string; channel: Channel } {
  const known = KNOWN.find(([pattern]) => pattern.test(source));
  const name = known?.[1] ?? (source || "Direct or unknown");
  if (/^(cpc|ppc|cpm|paid|ads?|display)\b|paid/.test(medium)) return { name, channel: "Paid ads" };
  if (/e-?mail|newsletter/.test(medium)) return { name, channel: "Email" };
  return { name, channel: known?.[2] ?? (source ? "Other websites" : "Direct or unknown") };
}

export interface SourceGroup {
  name: string;
  raw: string[];
  visits: number;
  engaged: number;
  seconds: number;
  played: number;
}
/** The sources added up by site ("Google") or by type ("Search engines"). */
export function groupSources(rows: SourceRow[], by: "name" | "channel"): SourceGroup[] {
  const groups = new Map<string, SourceGroup>();
  for (const r of rows) {
    const name = nameSource(r.source, r.medium)[by];
    const g = groups.get(name) ?? { name, raw: [], visits: 0, engaged: 0, seconds: 0, played: 0 };
    if (!g.raw.includes(r.source)) g.raw.push(r.source);
    g.visits += r.visits;
    g.engaged += r.engaged;
    g.seconds += r.seconds;
    g.played += r.played;
    groups.set(name, g);
  }
  return [...groups.values()].sort((a, b) => b.visits - a.visits);
}

// ---- Countries ----

let zoneCountry: Map<string, string> | undefined;
export function countries(zones: Named[]): Named[] {
  zoneCountry ??= new Map(
    Object.entries(COUNTRY_ZONES).flatMap(([code, list]) =>
      list.split(" ").map((z): [string, string] => [z, code]),
    ),
  );
  const names = new Intl.DisplayNames("en", { type: "region" });
  const out = new Map<string, number>();
  for (const z of zones) {
    const code = zoneCountry.get(z.name);
    const name = (code && names.of(code)) || "Unknown";
    out.set(name, (out.get(name) ?? 0) + z.visits);
  }
  return [...out].map(([name, visits]) => ({ name, visits })).sort((a, b) => b.visits - a.visits);
}

// ---- Games ----

/** Games that come to an end. The others keep dealing questions, so nobody can finish them. */
export const GAMES_WITH_END = [
  "daily-challenge",
  "emoji-movie-decoder",
  "memory-match",
  "never-have-i-ever",
  "red-flag-green-flag",
  "vibe-check",
  "word-scramble",
];
export const hasEnd = (path: string) => GAMES_WITH_END.some((g) => path === `/games/${g}`);

// ---- Showing names and numbers ----

/** A readable name for an address the page list does not know: /games/vibe-check is "Vibe check". */
export function pageName(path: string): string {
  const words = path.split("/").pop()!.replace(/-/g, " ");
  return words ? words[0].toUpperCase() + words.slice(1) : "Homepage";
}

export const ratio = (part: number, whole: number) => (whole ? part / whole : 0);
export const percent = (n: number) => `${Math.round(n * 100)}%`;
export const count = (n: number) => n.toLocaleString("en-US");
export function duration(seconds: number): string {
  const s = Math.round(seconds);
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${two(s % 60)}s`;
}

/** A spreadsheet file. Text that a spreadsheet would run as a formula is defused. */
export function toCsv(head: string[], rows: (string | number)[][]): string {
  const cell = (v: string | number) => {
    const text = typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v);
    return `"${text.replace(/"/g, '""')}"`;
  };
  return [head, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
}
