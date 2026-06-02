import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";

export const Route = createFileRoute("/games/daily-challenge")({
  head: () => ({
    meta: [
      { title: "Daily Challenge Arena — A New Browser Mini-Game Every Day | OMG Games" },
      { name: "description", content: "One new mini-game every 24 hours. Build your streak, beat your best, share your result. Free daily browser games." },
      { property: "og:title", content: "Daily Challenge Arena" },
      { property: "og:description", content: "A new browser mini-game every day. Streaks, leaderboards, shareable cards." },
      { property: "og:url", content: "/games/daily-challenge" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/games/daily-challenge" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Game",
        name: "Daily Challenge Arena",
        genre: "Puzzle",
        gamePlatform: "Web Browser",
      }),
    }],
  }),
  component: Daily,
});

function dayKey() {
  const d = new Date();
  return `${d.getUTCFullYear()}-${d.getUTCMonth() + 1}-${d.getUTCDate()}`;
}

function Daily() {
  // Daily reaction game: hit the button as soon as it turns acid-yellow. 5 rounds.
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
        setStreak(s.streak ?? 0);
        setBest(s.best ?? null);
        if (s.lastPlayed === dayKey()) setTodayDone(true);
      }
    } catch {}
    return () => { if (timeoutRef.current) clearTimeout(timeoutRef.current); };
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
      localStorage.setItem("daily-challenge", JSON.stringify({ streak: nextStreak, best: nextBest, lastPlayed: today }));
    } catch {}
  }

  const avg = useMemo(() => times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) : 0, [times]);

  const bg =
    phase === "go" ? "bg-acid text-acid-foreground"
    : phase === "waiting" ? "bg-destructive text-destructive-foreground"
    : phase === "early" ? "bg-destructive text-destructive-foreground"
    : "bg-card";
  const msg =
    phase === "idle" ? "Tap to start"
    : phase === "waiting" ? "Wait for it…"
    : phase === "go" ? "TAP!"
    : phase === "early" ? "Too early! Tap to retry"
    : "Done!";

  function share() {
    const text = `OMG Daily Challenge — avg ${avg}ms · streak ${streak} 🔥\nhttps://omg-games.com/games/daily-challenge`;
    if (navigator.share) navigator.share({ text }).catch(() => {});
    else navigator.clipboard?.writeText(text);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-4 pt-12">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Brain · 30 sec</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">Daily <span className="text-gradient-chaos">Challenge Arena</span></h1>
        <p className="mt-3 text-muted-foreground">Today's mini-game: <strong>Reaction Rush</strong>. Five rounds. Hit the button the moment it flashes.</p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Stat label="Your streak" value={`${streak} 🔥`} />
          <Stat label="Best avg" value={best != null ? `${best} ms` : "—"} />
          <Stat label="Today" value={todayDone ? "Played ✓" : "Not yet"} />
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10">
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
              <div className="mt-1 text-sm opacity-70">{times.map((t) => `${t}ms`).join(" · ")}</div>
            </div>
          )}
        </button>
        {phase === "done" && (
          <div className="mt-4 flex flex-wrap gap-3">
            <button onClick={onClick} className="rounded-xl bg-gradient-chaos px-5 py-2.5 font-bold text-primary-foreground shadow-glow">
              Play again
            </button>
            <button onClick={share} className="rounded-xl border border-border bg-card px-5 py-2.5 font-bold">
              Share result
            </button>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10">
        <h2 className="text-2xl font-extrabold">How the Daily Challenge works</h2>
        <div className="mt-4 space-y-4 text-foreground/85">
          <p>
            The Daily Challenge Arena rotates a new bite-sized browser game every 24 hours. Today it's a five-round
            reaction test — wait for the panel to flash acid yellow, then tap as fast as you can. Tap too early and
            you have to restart. Your best average and your daily streak save automatically.
          </p>
          <p>
            Tomorrow's challenge will be something else entirely — a sequence-memory test, a colour-matching puzzle, a
            speed-typing burst. The point is showing up: every day you play, your streak goes up. Miss a day and it
            resets to zero. Simple, mean, addictive.
          </p>
          <p>
            Want something less time-pressured? Try <a href="/games/would-you-rather" className="text-primary underline">Would You Rather Infinite</a> for
            slow-vote chaos, or <a href="/games/ai-game-master" className="text-primary underline">AI Game Master</a> for a longer story.
          </p>
        </div>
      </section>

      <MoreGames slug="daily-challenge" />
    </PageShell>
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
