// The break tracker: which games were played today and on which days. Kept in the visitor's browser.
import { useEffect, useState } from "react";
import { CupIcon } from "@/components/site/Character";

const KEY = "omg-cups";
interface Saved {
  /** Games played, by day. */
  days: Record<string, string[]>;
  /** Games still to play in the break the visitor started. */
  plan: string[];
}

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function read(): Saved {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (saved?.days && Array.isArray(saved.plan)) return saved;
  } catch {
    // Private browsing or damaged data: start fresh.
  }
  return { days: {}, plan: [] };
}
function write(saved: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(saved));
  } catch {
    // Without storage the tracker only lasts for this page.
  }
  window.dispatchEvent(new CustomEvent(KEY, { detail: saved }));
}

export function markPlayed(slug: string) {
  const saved = read();
  const today = saved.days[dayKey()] ?? [];
  if (today.includes(slug)) return;
  const recent = Object.entries(saved.days).sort().slice(-20);
  write({ ...saved, days: { ...Object.fromEntries(recent), [dayKey()]: [...today, slug] } });
}
export function startPlan(slugs: string[]) {
  write({ ...read(), plan: slugs });
}

/** Empty on the server and on the first render, so both draw the same page. */
export function useCups(): Saved {
  const [saved, setSaved] = useState<Saved>({ days: {}, plan: [] });
  useEffect(() => {
    setSaved(read());
    const update = (e: Event) => setSaved((e as CustomEvent<Saved>).detail);
    window.addEventListener(KEY, update);
    return () => window.removeEventListener(KEY, update);
  }, []);
  return saved;
}

export function CupsBox() {
  const { days } = useCups();
  const n = Math.min(3, days[dayKey()]?.length ?? 0);
  const left = 3 - n;
  return (
    <div
      aria-live="polite"
      className="flex items-center gap-3.5 self-start rounded-[20px] border-2 border-border bg-card px-4 py-3.5"
    >
      <span className="flex gap-1">
        {[0, 1, 2].map((i) => (
          <CupIcon key={i} full={i < n} />
        ))}
      </span>
      <span className="text-base leading-snug">
        <strong className="block">Your break: {n} of 3 cups.</strong>
        <span className="text-muted-foreground">
          {left === 0
            ? "Break complete. Nicely done."
            : n
              ? `${left} more quick game${left > 1 ? "s" : ""} to fill it.`
              : "Three quick games fill your break."}
        </span>
      </span>
    </div>
  );
}

export function WeekCups() {
  const { days } = useCups();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const day = (offset: number) => {
    const d = new Date(now!);
    d.setDate(d.getDate() + offset);
    return Boolean(days[dayKey(d)]?.length);
  };
  const monday = now ? -((now.getDay() + 6) % 7) : 0;
  let streak = 0;
  if (now) for (let i = day(0) ? 0 : -1; i > -20 && day(i); i--) streak++;
  return (
    <div className="flex flex-col gap-3.5 rounded-3xl bg-white/10 px-6 py-5">
      <p className="font-extrabold">Your week so far</p>
      <div className="flex flex-wrap gap-2.5">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((name, i) => (
          <span key={name} className="flex flex-col items-center gap-1.5 text-[15px] font-bold">
            <CupIcon full={now ? day(monday + i) : false} />
            {name}
          </span>
        ))}
      </div>
      <p className="text-[15px] opacity-85">
        {streak
          ? `${streak}-day streak. Come back tomorrow to keep it going.`
          : "Play one game today to start a streak."}
      </p>
    </div>
  );
}
