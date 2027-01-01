// The Analytics tab: who visits, where they come from, and which pages and games work.
import { useMemo, useState, type ReactNode } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, Choices } from "@/components/admin/fields";
import { SetupCard } from "@/components/admin/SetupCard";
import { TrendChart } from "@/components/admin/TrendChart";
import {
  count,
  countries,
  duration,
  fetchAnalytics,
  groupSources,
  hasEnd,
  nameSource,
  pageName,
  percent,
  ratio,
  toCsv,
  type Analytics,
  type CampaignRow,
  type Filters,
  type PageRow,
  type Range,
  type RangeId,
  type SourceGroup,
  type Totals,
} from "@/lib/analytics";
import type { PageSummary } from "@/lib/cms-pages";
import { downloadFile } from "@/lib/utils";
import setupSql from "../../../supabase/migrations/20270102090000_analytics.sql?raw";

interface Metric {
  name: string;
  value: (t: Totals) => number;
  format: (n: number) => string;
  /** A rate: its change is shown in points. */
  rate?: boolean;
  lessIsBetter?: boolean;
}
const METRICS: Metric[] = [
  { name: "Unique visitors", value: (t) => t.visitors, format: count },
  { name: "Total visits", value: (t) => t.visits, format: count },
  { name: "Page views", value: (t) => t.views, format: count },
  {
    name: "Engagement rate",
    value: (t) => ratio(t.engaged, t.visits),
    format: percent,
    rate: true,
  },
  {
    name: "Bounce rate",
    value: (t) => ratio(t.visits - t.engaged, t.visits),
    format: percent,
    rate: true,
    lessIsBetter: true,
  },
  { name: "Time per visit", value: (t) => ratio(t.seconds, t.visits), format: duration },
];

const dateValue = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function AnalyticsPanel({
  pages = [],
  onOpenPage,
}: {
  pages?: PageSummary[];
  onOpenPage: (path: string) => void;
}) {
  const [range, setRange] = useState<Range>({ id: "7d" });
  const [filters, setFilters] = useState<Filters>({});
  const [metric, setMetric] = useState(0);
  const { data, error, isPlaceholderData } = useQuery({
    queryKey: ["analytics", range, filters],
    queryFn: () => fetchAnalytics(range, filters),
    placeholderData: keepPreviousData,
    refetchInterval: 60_000,
  });
  const names = useMemo(() => new Map(pages.map((p) => [p.path, p.name])), [pages]);
  const nameOf = (path: string) => names.get(path) ?? pageName(path);
  const pick = (patch: Filters) => {
    setFilters({ ...filters, ...patch });
    scrollTo({ top: 0 });
  };

  if (data === null)
    return (
      <div className="space-y-5">
        <h1 className="title-2">Analytics</h1>
        <SetupCard
          title="One step before the first visit is counted"
          help="The database needs a protected table for the visits."
          sql={setupSql}
        />
      </div>
    );

  const today = dateValue(new Date());
  return (
    <div className="space-y-5">
      <h1 className="title-2">Analytics</h1>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <Choices<RangeId>
          label="Period"
          value={range.id}
          options={[
            ["today", "Today"],
            ["24h", "Last 24 hours"],
            ["7d", "7 days"],
            ["30d", "1 month"],
            ["custom", "Custom"],
          ]}
          onChange={(id) => {
            const start = new Date();
            start.setDate(start.getDate() - 13);
            setRange(id === "custom" ? { id, from: dateValue(start), to: today } : { id });
          }}
        />
        {range.id === "custom" && (
          <div className="flex items-center gap-2">
            {(["from", "to"] as const).map((end) => (
              <Input
                key={end}
                type="date"
                aria-label={end === "from" ? "From" : "Up to and including"}
                className="w-40"
                max={today}
                value={range[end]}
                onChange={(e) => e.target.value && setRange({ ...range, [end]: e.target.value })}
              />
            ))}
          </div>
        )}
      </div>
      {(filters.path || filters.source) && (
        <div className="flex flex-wrap items-center gap-2">
          <span>Only visits</span>
          {filters.path && (
            <Chip onRemove={() => setFilters({ ...filters, path: undefined })}>
              that included {nameOf(filters.path)}
            </Chip>
          )}
          {filters.source && (
            <Chip onRemove={() => setFilters({ ...filters, source: undefined })}>
              from {filters.source.name}
            </Chip>
          )}
        </div>
      )}
      {error && <p className="text-destructive">{error.message}</p>}
      {!data && !error && <p className="text-muted-foreground">Loading…</p>}
      {data && (
        <div className={`space-y-5 transition-opacity ${isPlaceholderData ? "opacity-50" : ""}`}>
          <Overview data={data} metric={metric} setMetric={setMetric} />
          <PagesCard {...{ data, names, nameOf, onOpenPage, pick, range }} />
          {filters.path && <NextCard data={data} name={nameOf(filters.path)} nameOf={nameOf} />}
          <SourcesCard data={data} pick={pick} />
          <GamesCard data={data} nameOf={nameOf} pick={pick} />
          <ReadingCard data={data} nameOf={nameOf} pick={pick} />
          <div className="grid gap-5 lg:grid-cols-2">
            <Card title="Countries" help="Worked out from the time zone of the device.">
              <Bars rows={countries(data.now.zones)} />
            </Card>
            <Card title="Devices">
              <Bars rows={data.now.devices.map((d) => ({ ...d, name: d.name || "Unknown" }))} />
            </Card>
          </div>
          <CampaignsCard data={data} />
        </div>
      )}
      <details className="text-sm text-muted-foreground">
        <summary className="cursor-pointer font-semibold">How this is counted</summary>
        <ul className="mt-2 max-w-3xl list-disc space-y-1 pl-5">
          <li>
            No cookies are used, so people are recognised for one day only. Over several days,
            someone who comes back on another day counts as a visitor again.
          </li>
          <li>A visit ends after 30 minutes without activity.</li>
          <li>
            An engaged visit lasts 10 seconds or more, opens a second page or plays a game. All
            other visits are bounces. Google Analytics uses nearly the same rule.
          </li>
          <li>Time only runs while the page is in view and someone is using it.</li>
          <li>Robots are left out, and so are visits from browsers where you opened this admin.</li>
          <li>Visits that were counted are kept for 25 months.</li>
        </ul>
      </details>
    </div>
  );
}

function Chip({ onRemove, children }: { onRemove: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="inline-flex items-center gap-1.5 rounded-[13px] bg-game-butter px-3 py-1.5 font-bold"
    >
      {children} <X className="size-4" aria-label="Remove this filter" />
    </button>
  );
}

function Change({ now, before, metric }: { now: number; before: number; metric: Metric }) {
  const change = metric.rate ? (now - before) * 100 : ratio(now - before, before) * 100;
  const size = Math.round(Math.abs(change));
  if (!size) return <span className="text-muted-foreground">No change</span>;
  const up = change > 0;
  const Arrow = up ? ArrowUp : ArrowDown;
  return (
    <span className={up !== Boolean(metric.lessIsBetter) ? "text-play-green" : "text-destructive"}>
      <Arrow className="inline size-4 align-[-3px]" aria-label={up ? "Up" : "Down"} /> {count(size)}
      {metric.rate ? (size === 1 ? " point" : " points") : "%"}
    </span>
  );
}

function Overview({
  data,
  metric,
  setMetric,
}: {
  data: Analytics;
  metric: number;
  setMetric: (i: number) => void;
}) {
  const m = METRICS[metric];
  return (
    <section className="rounded-[22px] border-2 border-border bg-card p-3 sm:p-4">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {METRICS.map((t, i) => {
          const [now, before] = [t.value(data.now.totals), t.value(data.before.totals)];
          return (
            <button
              key={t.name}
              type="button"
              aria-pressed={i === metric}
              onClick={() => setMetric(i)}
              className={`rounded-2xl p-3 text-left ${i === metric ? "bg-muted" : "hover:bg-secondary"}`}
            >
              <span className="block font-bold">{t.name}</span>
              <span className="my-0.5 block text-3xl font-black tracking-[-0.03em]">
                {t.format(now)}
              </span>
              <span className="block text-sm font-bold">
                {data.before.totals.visits ? (
                  <Change now={now} before={before} metric={t} />
                ) : (
                  <span className="font-normal text-muted-foreground">Nothing to compare yet</span>
                )}
              </span>
            </button>
          );
        })}
      </div>
      <div className="p-2 pt-5 sm:p-3 sm:pt-6">
        <TrendChart
          name={m.name}
          unit={data.period.unit}
          points={data.points}
          before={data.pointsBefore}
          value={m.value}
          format={m.format}
          share={m.rate}
        />
      </div>
    </section>
  );
}

// ---- Tables ----

interface Column<T> {
  name: string;
  value: (row: T) => number;
  show?: (row: T) => ReactNode;
}

/** A table that sorts by any column, highest first. */
function Table<T>({
  rows,
  first,
  label,
  columns,
  keyOf,
  empty,
}: {
  rows: T[];
  first: string;
  label: (row: T) => ReactNode;
  columns: Column<T>[];
  keyOf: (row: T) => string;
  empty: string;
}) {
  const [sort, setSort] = useState({ column: 0, up: false });
  const [limit, setLimit] = useState(15);
  const by = columns[sort.column].value;
  const sorted = [...rows].sort((a, b) => (by(b) - by(a)) * (sort.up ? -1 : 1));
  if (!rows.length) return <p className="text-muted-foreground">{empty}</p>;
  return (
    <>
      <div className="-mx-2 overflow-x-auto px-2">
        <table className="w-full text-left">
          <thead>
            <tr className="align-bottom text-sm text-muted-foreground">
              <th className="py-2 pr-4 font-bold">{first}</th>
              {columns.map((c, i) => {
                const on = i === sort.column;
                const Arrow = sort.up ? ArrowUp : ArrowDown;
                return (
                  <th
                    key={c.name}
                    className="py-2 pl-4 text-right"
                    aria-sort={on ? (sort.up ? "ascending" : "descending") : undefined}
                  >
                    <button
                      type="button"
                      className={`font-bold hover:underline ${on ? "text-foreground" : ""}`}
                      onClick={() => setSort({ column: i, up: on && !sort.up })}
                    >
                      {c.name}
                      {on && <Arrow className="ml-0.5 inline size-3.5" aria-hidden="true" />}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {sorted.slice(0, limit).map((row) => (
              <tr key={keyOf(row)} className="border-t border-border">
                <td className="min-w-48 py-2.5 pr-4">{label(row)}</td>
                {columns.map((c) => (
                  <td
                    key={c.name}
                    className="whitespace-nowrap py-2.5 pl-4 text-right tabular-nums"
                  >
                    {c.show ? c.show(row) : count(c.value(row))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > limit && (
        <Button variant="outline" onClick={() => setLimit(limit + 50)}>
          Show more
        </Button>
      )}
    </>
  );
}

const rate = <T,>(name: string, part: (r: T) => number, whole: (r: T) => number): Column<T> => ({
  name,
  value: (r) => ratio(part(r), whole(r)),
  show: (r) => (whole(r) ? percent(ratio(part(r), whole(r))) : "–"),
});
const time = <T extends { seconds: number }>(name: string, per: (r: T) => number): Column<T> => ({
  name,
  value: (r) => ratio(r.seconds, per(r)),
  show: (r) => duration(ratio(r.seconds, per(r))),
});

function PickButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      title="Show only these visits"
      onClick={onClick}
      className="text-left font-bold underline-offset-4 hover:underline"
    >
      {children}
    </button>
  );
}

type Pick = (patch: Filters) => void;

function PagesCard({
  data,
  names,
  nameOf,
  onOpenPage,
  pick,
  range,
}: {
  data: Analytics;
  names: Map<string, string>;
  nameOf: (path: string) => string;
  onOpenPage: (path: string) => void;
  pick: Pick;
  range: Range;
}) {
  const [find, setFind] = useState("");
  const needle = find.trim().toLowerCase();
  const rows = data.now.pages.filter((p) =>
    `${nameOf(p.path)} ${p.path}`.toLowerCase().includes(needle),
  );
  const old = new Map(data.before.pages.map((p) => [p.path, p.views]));
  const change = (p: PageRow) => p.views - (old.get(p.path) ?? 0);
  const columns: Column<PageRow>[] = [
    { name: "Views", value: (p) => p.views },
    {
      name: "Change",
      value: change,
      show: (p) => {
        const n = change(p);
        const color = n > 0 ? "text-play-green" : n < 0 ? "text-destructive" : "";
        return <span className={color}>{n > 0 ? `+${count(n)}` : count(n)}</span>;
      },
    },
    { name: "Visitors", value: (p) => p.visitors },
    time("Time on page", (p) => p.views),
    { name: "Visits began here", value: (p) => p.entries },
    rate(
      "Bounce rate",
      (p) => p.bounces,
      (p) => p.entries,
    ),
    rate(
      "Left from here",
      (p) => p.exits,
      (p) => p.views,
    ),
  ];
  return (
    <Card
      title="Pages"
      help="Press a column to sort by it. Press a page to see only its visitors: where they came from and where they went next."
      action={
        <Button
          size="sm"
          variant="outline"
          disabled={!rows.length}
          onClick={() =>
            downloadFile(
              `omg-games-pages-${range.id}-${dateValue(new Date())}.csv`,
              toCsv(
                [
                  "Page",
                  "Address",
                  "Views",
                  "Views in the period before",
                  "Visitors",
                  "Seconds on page",
                  "Visits began here",
                  "Bounces",
                  "Left from here",
                ],
                rows.map((p) => [
                  nameOf(p.path),
                  p.path,
                  p.views,
                  old.get(p.path) ?? 0,
                  p.visitors,
                  Math.round(ratio(p.seconds, p.views)),
                  p.entries,
                  p.bounces,
                  p.exits,
                ]),
              ),
              "text/csv",
            )
          }
        >
          Download as CSV
        </Button>
      }
    >
      <Input
        value={find}
        onChange={(e) => setFind(e.target.value)}
        placeholder="Find a page"
        aria-label="Find a page"
        className="max-w-sm"
      />
      <Table
        rows={rows}
        first="Page"
        keyOf={(p) => p.path}
        columns={columns}
        empty={needle ? "No page matches." : "No visits in this period yet."}
        label={(p) => (
          <>
            <PickButton onClick={() => pick({ path: p.path })}>{nameOf(p.path)}</PickButton>
            <span className="flex flex-wrap gap-x-3 text-sm text-muted-foreground">
              <a
                href={p.path}
                target="_blank"
                rel="noreferrer"
                className="break-all hover:underline"
              >
                {p.path}
              </a>
              {names.has(p.path) && (
                <button type="button" className="underline" onClick={() => onOpenPage(p.path)}>
                  Edit
                </button>
              )}
            </span>
          </>
        )}
      />
    </Card>
  );
}

function NextCard({
  data,
  name,
  nameOf,
}: {
  data: Analytics;
  name: string;
  nameOf: (path: string) => string;
}) {
  return (
    <Card title={`Where people go after ${name}`}>
      <Bars
        rows={data.now.next.map((n) => ({
          name: n.path === null ? "They leave the site" : nameOf(n.path),
          visits: n.views,
        }))}
      />
    </Card>
  );
}

function SourcesCard({ data, pick }: { data: Analytics; pick: Pick }) {
  const [by, setBy] = useState<"channel" | "name">("channel");
  const rows = groupSources(data.now.sources, by);
  const all = data.now.totals.visits;
  return (
    <Card
      title="Where visitors come from"
      help="Press a source to see which pages its visitors open."
      action={
        <Choices
          label="Group by"
          value={by}
          options={[
            ["channel", "By type"],
            ["name", "By website"],
          ]}
          onChange={setBy}
        />
      }
    >
      <Table<SourceGroup>
        key={by}
        rows={rows}
        first="Source"
        keyOf={(s) => s.name}
        empty="No visits in this period yet."
        label={(s) => (
          <>
            <PickButton onClick={() => pick({ source: { name: s.name, raw: s.raw } })}>
              {s.name}
            </PickButton>
            <Bar part={ratio(s.visits, all)} />
          </>
        )}
        columns={[
          { name: "Visits", value: (s) => s.visits },
          rate(
            "Share",
            (s) => s.visits,
            () => all,
          ),
          rate(
            "Engagement",
            (s) => s.engaged,
            (s) => s.visits,
          ),
          time("Time per visit", (s) => s.visits),
          rate(
            "Played a game",
            (s) => s.played,
            (s) => s.visits,
          ),
        ]}
      />
    </Card>
  );
}

interface Detail {
  data: Analytics;
  nameOf: (path: string) => string;
  pick: Pick;
}

function GamesCard({ data, nameOf, pick }: Detail) {
  return (
    <Card
      title="Games"
      help="Which games people really play. Some games keep dealing questions, so they have no end to reach."
    >
      <Table<PageRow>
        rows={data.now.pages.filter((p) => /^\/games\/./.test(p.path) || p.starts > 0)}
        first="Game"
        keyOf={(p) => p.path}
        empty="Nobody opened a game in this period yet."
        label={(p) => (
          <PickButton onClick={() => pick({ path: p.path })}>{nameOf(p.path)}</PickButton>
        )}
        columns={[
          { name: "Opened", value: (p) => p.views },
          { name: "Started", value: (p) => p.starts },
          rate(
            "Started, %",
            (p) => p.starts,
            (p) => p.views,
          ),
          {
            name: "Finished, %",
            value: (p) => (hasEnd(p.path) ? ratio(p.finishes, p.starts) : -1),
            show: (p) =>
              !hasEnd(p.path) ? (
                <span className="text-muted-foreground">No end</span>
              ) : p.starts ? (
                percent(ratio(p.finishes, p.starts))
              ) : (
                "–"
              ),
          },
          {
            name: "Taps per game",
            value: (p) => ratio(p.taps, p.starts),
            show: (p) => count(Math.round(ratio(p.taps, p.starts))),
          },
          time("Time on page", (p) => p.views),
        ]}
      />
    </Card>
  );
}

function ReadingCard({ data, nameOf, pick }: Detail) {
  return (
    <Card
      title="From reading to playing"
      help="How many readers of a blog post or guide went on to play a game in the same visit."
    >
      <Table<PageRow>
        rows={data.now.pages.filter((p) => /^\/(blog|clusters)\/./.test(p.path))}
        first="Post or guide"
        keyOf={(p) => p.path}
        empty="Nobody opened a post or guide in this period yet."
        label={(p) => (
          <PickButton onClick={() => pick({ path: p.path })}>{nameOf(p.path)}</PickButton>
        )}
        columns={[
          { name: "Visits", value: (p) => p.visits },
          { name: "Went on to play", value: (p) => p.played_later },
          rate(
            "Went on to play, %",
            (p) => p.played_later,
            (p) => p.visits,
          ),
          time("Time on page", (p) => p.views),
        ]}
      />
    </Card>
  );
}

function CampaignsCard({ data }: { data: Analytics }) {
  return (
    <Card
      title="Campaign links"
      help="To see what a post or newsletter brings in, add tags to the link you share, such as omg-games.com/?utm_source=instagram&utm_campaign=january."
    >
      <Table<CampaignRow>
        rows={data.now.campaigns}
        first="Campaign"
        keyOf={(c) => JSON.stringify([c.campaign, c.source, c.medium])}
        empty="No visits from a campaign link in this period."
        label={(c) => (
          <>
            <b>{c.campaign}</b>
            <span className="block text-sm text-muted-foreground">
              {[nameSource(c.source, c.medium).name, c.medium].filter(Boolean).join(", ")}
            </span>
          </>
        )}
        columns={[
          { name: "Visits", value: (c) => c.visits },
          rate(
            "Engagement",
            (c) => c.engaged,
            (c) => c.visits,
          ),
          rate(
            "Played a game",
            (c) => c.played,
            (c) => c.visits,
          ),
        ]}
      />
    </Card>
  );
}

const Bar = ({ part }: { part: number }) => (
  <span className="mt-1 block h-2 w-full max-w-72 rounded-full bg-muted">
    <span
      className="block h-full min-w-1 rounded-full bg-pink"
      style={{ width: `${part * 100}%` }}
    />
  </span>
);

/** A short ranking with a bar for each share. */
function Bars({ rows }: { rows: { name: string; visits: number }[] }) {
  const all = rows.reduce((n, r) => n + r.visits, 0);
  if (!all) return <p className="text-muted-foreground">No visits in this period yet.</p>;
  return (
    <ul className="space-y-3">
      {rows.slice(0, 10).map((r) => (
        <li key={r.name} className="flex items-end justify-between gap-4">
          <span className="min-w-0 flex-1">
            <b>{r.name}</b>
            <Bar part={r.visits / all} />
          </span>
          <span className="tabular-nums">
            <b>{count(r.visits)}</b>{" "}
            <span className="inline-block w-10 text-right text-muted-foreground">
              {percent(r.visits / all)}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}
