import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useEffect, useMemo, useRef, useState } from "react";
import { GameLayout } from "@/components/site/GameLayout";

export const Route = createFileRoute("/games/daily-challenge")({
  loader: () => loadGamePage("daily-challenge"),
  head: gameHead("daily-challenge", {
    title: "Daily Challenge Arena — Free Daily Game | OMG Games",
    description:
      "A new browser mini-game every 24 hours: rotating reaction puzzles with streaks and a shareable result card. Free, no signup.",
  }),
  component: Daily,
});

function dayKey(d = new Date()) {
  return `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`;
}

function Daily() {
  const data = Route.useLoaderData();
  // Daily reaction game: hit the button as soon as it turns green. 5 rounds.
  const [phase, setPhase] = useState<"idle" | "waiting" | "go" | "done" | "early">("idle");
  const [round, setRound] = useState(0);
  const [times, setTimes] = useState<number[]>([]);
  const startRef = useRef<number>(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const [todayDone, setTodayDone] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("daily-challenge");
      if (raw) {
        const s = JSON.parse(raw);
        // A missed day starts the streak again.
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        if ([dayKey(), dayKey(yesterday)].includes(s.lastPlayed)) setStreak(s.streak ?? 0);
        setBest(s.best ?? null);
        if (s.lastPlayed === dayKey()) setTodayDone(true);
      }
    } catch {}
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  function startRound() {
    setPhase("waiting");
    const delay = 800 + Math.random() * 2200;
    timeoutRef.current = setTimeout(() => {
      startRef.current = performance.now();
      setPhase("go");
    }, delay);
  }

  function onClick() {
    if (phase === "idle" || phase === "done" || phase === "early") {
      setTimes([]);
      setRound(0);
      startRound();
      return;
    }
    if (phase === "waiting") {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setPhase("early");
      return;
    }
    if (phase === "go") {
      const ms = Math.round(performance.now() - startRef.current);
      const next = [...times, ms];
      setTimes(next);
      if (next.length >= 5) {
        finish(next);
      } else {
        setRound((r) => r + 1);
        startRound();
      }
    }
  }

  function finish(all: number[]) {
    const avg = Math.round(all.reduce((a, b) => a + b, 0) / all.length);
    setPhase("done");
    const today = dayKey();
    let nextStreak = streak;
    let nextBest = best;
    if (!todayDone) {
      nextStreak = streak + 1;
      setStreak(nextStreak);
      setTodayDone(true);
    }
    if (best == null || avg < best) {
      nextBest = avg;
      setBest(avg);
    }
    try {
      localStorage.setItem(
        "daily-challenge",
        JSON.stringify({ streak: nextStreak, best: nextBest, lastPlayed: today }),
      );
    } catch {}
  }

  const avg = useMemo(
    () => (times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0),
    [times],
  );

  const bg =
    phase === "go"
      ? "bg-candy-mint text-plum"
      : phase === "waiting"
        ? "bg-destructive text-destructive-foreground"
        : phase === "early"
          ? "bg-destructive text-destructive-foreground"
          : "bg-card";
  const msg =
    phase === "idle"
      ? "Tap to start"
      : phase === "waiting"
        ? "Wait for it…"
        : phase === "go"
          ? "TAP!"
          : phase === "early"
            ? "Too early! Tap to retry"
            : "Done!";

  function share() {
    const text = `OMG Daily Challenge — avg ${avg}ms · streak ${streak} 🔥\nhttps://omg-games.com/games/daily-challenge`;
    if (navigator.share) navigator.share({ text }).catch(() => {});
    else navigator.clipboard?.writeText(text).catch(() => {});
  }

  return (
    <GameLayout slug="daily-challenge" data={data} finished={phase === "done"}>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Your streak" value={`${streak} 🔥`} />
        <Stat label="Best avg" value={best != null ? `${best} ms` : "—"} />
        <Stat label="Today" value={todayDone ? "Played ✓" : "Not yet"} />
      </div>
      <div className="mt-5 first:mt-0">
        <button
          onClick={onClick}
          className={`flex h-72 w-full select-none flex-col items-center justify-center rounded-3xl border-2 border-border text-4xl font-black transition ${bg}`}
        >
          <span>{msg}</span>
          {phase === "go" || phase === "waiting" ? (
            <span className="mt-2 text-base font-semibold opacity-80">Round {round + 1} / 5</span>
          ) : null}
          {phase === "done" && (
            <div className="mt-4 text-center text-base font-semibold">
              <div>Avg: {avg} ms</div>
              <div className="mt-1 text-sm opacity-70">
                {times.map((t) => `${t}ms`).join(" · ")}
              </div>
            </div>
          )}
        </button>
        {phase === "done" && (
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={onClick}
              className="rounded-xl bg-plum px-5 py-2.5 font-bold text-primary-foreground"
            >
              Play again
            </button>
            <button
              onClick={share}
              className="rounded-xl border border-border bg-card px-5 py-2.5 font-bold"
            >
              Share result
            </button>
          </div>
        )}
      </div>
    </GameLayout>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-4">
      <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="mt-1 text-2xl font-extrabold">{value}</div>
    </div>
  );
}
