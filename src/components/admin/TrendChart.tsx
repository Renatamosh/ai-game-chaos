// One line over time, with the period before it in grey.
import { useState, type KeyboardEvent, type PointerEvent } from "react";
import type { Point, Unit } from "@/lib/analytics";

const NOW = "#ff2f6d";
const BEFORE = "#8f7a94";

/** A round number at or above the highest value, that splits into four even steps. */
function ceiling(max: number, whole: boolean): number {
  if (max <= 0) return whole ? 4 : 1;
  const size = 10 ** Math.floor(Math.log10(max));
  const top = [1, 2, 4, 6, 8, 10].map((n) => n * size).find((n) => n >= max)!;
  return whole ? Math.max(4, Math.ceil(top / 4) * 4) : top;
}

export function TrendChart({
  name,
  unit,
  points,
  before,
  value,
  format,
  share = false,
}: {
  name: string;
  unit: Unit;
  points: Point[];
  before: Point[];
  value: (p: Point) => number;
  format: (n: number) => string;
  /** The value is a part of a whole, shown as a percentage. */
  share?: boolean;
}) {
  const [at, setAt] = useState<number | null>(null);
  const now = points.map(value);
  const old = points.map((_, i) => (before[i] ? value(before[i]) : 0));
  const top = ceiling(Math.max(...now, ...old), !share);
  const last = Math.max(points.length - 1, 1);
  const x = (i: number) => (points.length === 1 ? 50 : (i / last) * 100);
  const y = (n: number) => 100 - (n / top) * 100;
  const line = (values: number[]) =>
    values.map((n, i) => `${i ? "L" : "M"}${x(i)} ${y(n)}`).join("");

  const label = (d: Date, long = false) =>
    unit === "hour"
      ? d.toLocaleString("en-US", {
          hour: "numeric",
          ...(long && { weekday: "short", day: "numeric", month: "short" }),
        })
      : unit === "day"
        ? d.toLocaleDateString("en-US", {
            day: "numeric",
            month: "short",
            ...(long && { weekday: "short" }),
          })
        : d.toLocaleDateString("en-US", { month: "short", year: "numeric" });
  const step = Math.max(1, Math.ceil(points.length / 6));

  function point(e: PointerEvent<HTMLDivElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - box.left) / box.width) * last);
    setAt(Math.min(Math.max(i, 0), points.length - 1));
  }
  function keys(e: KeyboardEvent) {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!move) return;
    e.preventDefault();
    setAt((i) => Math.min(Math.max((i ?? points.length) + move, 0), points.length - 1));
  }
  const shown = at !== null && at < points.length ? at : null;

  return (
    <figure>
      <figcaption className="mb-4 flex flex-wrap gap-x-5 text-sm font-bold">
        <span>
          <Key color={NOW} /> {name}
        </span>
        <span className="text-muted-foreground">
          <Key color={BEFORE} /> The period before
        </span>
      </figcaption>
      <div className="flex gap-3">
        <div className="relative h-56 w-12 shrink-0 text-right text-xs tabular-nums text-muted-foreground">
          {[1, 0.5, 0].map((part) => (
            <span
              key={part}
              className="absolute right-0 -translate-y-1/2 whitespace-nowrap"
              style={{ top: `${100 - part * 100}%` }}
            >
              {format(top * part)}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div
            tabIndex={0}
            role="img"
            aria-label={`${name} over time. Use the left and right arrow keys to read each point.`}
            className="relative h-56 touch-pan-y"
            onPointerMove={point}
            onPointerDown={point}
            onPointerLeave={() => setAt(null)}
            onKeyDown={keys}
            onBlur={() => setAt(null)}
          >
            {[0, 50, 100].map((t) => (
              <span
                key={t}
                className="absolute inset-x-0 border-t border-border"
                style={{ top: `${t}%` }}
              />
            ))}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible"
              fill="none"
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d={line(old)} stroke={BEFORE} vectorEffect="non-scaling-stroke" />
              <path
                d={`${line(now)}L${x(points.length - 1)} 100L${x(0)} 100Z`}
                fill={NOW}
                opacity="0.08"
              />
              <path
                d={line(now)}
                stroke={NOW}
                strokeWidth="2.5"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
            {shown !== null && (
              <span
                className="absolute inset-y-0 border-l border-plum/40"
                style={{ left: `${x(shown)}%` }}
              />
            )}
            {(shown !== null || points.length === 1) && (
              <span
                className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white"
                style={{
                  left: `${x(shown ?? 0)}%`,
                  top: `${y(now[shown ?? 0])}%`,
                  background: NOW,
                }}
              />
            )}
            {shown !== null && (
              <div
                aria-live="polite"
                className={`pointer-events-none absolute top-2 z-10 whitespace-nowrap rounded-xl bg-plum px-3 py-2 text-sm text-white ${x(shown) > 55 ? "-translate-x-full -ml-3" : "ml-3"}`}
                style={{ left: `${x(shown)}%` }}
              >
                <p className="opacity-80">{label(points[shown].date, true)}</p>
                <p>
                  <Key color={NOW} /> <b className="text-base">{format(now[shown])}</b>
                </p>
                <p>
                  <Key color="#cbbccf" /> <b>{format(old[shown])}</b>{" "}
                  {before[shown] && (
                    <span className="opacity-80">{label(before[shown].date, true)}</span>
                  )}
                </p>
              </div>
            )}
          </div>
          <div className="relative mt-2 h-5 text-xs text-muted-foreground" aria-hidden="true">
            {points.map(
              (p, i) =>
                i % step === 0 && (
                  <span
                    key={+p.date}
                    className={`absolute whitespace-nowrap ${i === 0 && points.length > 1 ? "" : x(i) > 94 ? "-translate-x-full" : "-translate-x-1/2"}`}
                    style={{ left: `${x(i)}%` }}
                  >
                    {label(p.date)}
                  </span>
                ),
            )}
          </div>
        </div>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold">See the numbers</summary>
        <div className="mt-2 max-h-72 overflow-auto">
          <table className="w-full max-w-md text-left tabular-nums">
            <thead>
              <tr className="text-muted-foreground">
                <th className="py-1">When</th>
                <th className="text-right">{name}</th>
                <th className="text-right">Period before</th>
              </tr>
            </thead>
            <tbody>
              {points.map((p, i) => (
                <tr key={+p.date} className="border-t border-border">
                  <td className="py-1">{label(p.date, true)}</td>
                  <td className="text-right font-bold">{format(now[i])}</td>
                  <td className="text-right">{format(old[i])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}

const Key = ({ color }: { color: string }) => (
  <span
    className="mr-1 inline-block h-[3px] w-4 rounded-full align-middle"
    style={{ background: color }}
  />
);
