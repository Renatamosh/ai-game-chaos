import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { HOT_TAKES } from "@/data/extra-games";

export const Route = createFileRoute("/games/hot-take-roulette")({
  head: () => ({
    meta: [
      { title: "Hot Take Roulette — Spicy Opinion Generator | OMG Games" },
      { name: "description", content: "A random hot take generator. Tap agree or recoil, then see how the rest of the internet voted. Free, fast, no signup." },
      { property: "og:title", content: "Hot Take Roulette" },
      { property: "og:description", content: "Spicy random opinions. Agree or recoil. See the global split." },
      { property: "og:url", content: "/games/hot-take-roulette" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/games/hot-take-roulette" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Game",
        name: "Hot Take Roulette",
        genre: "Party",
        gamePlatform: "Web Browser",
      }),
    }],
  }),
  component: Page,
});

function Page() {
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * HOT_TAKES.length));
  const [voted, setVoted] = useState<null | "agree" | "recoil">(null);
  const take = HOT_TAKES[idx];

  const split = useMemo(() => {
    // Add small jitter so it feels alive, deterministic per take
    const seed = take.text.length;
    const jitter = ((seed * 17) % 9) - 4;
    const agree = Math.max(5, Math.min(95, take.baselineAgree + jitter));
    return { agree, recoil: 100 - agree };
  }, [take]);

  function next() {
    let n = idx;
    while (n === idx) n = Math.floor(Math.random() * HOT_TAKES.length);
    setIdx(n);
    setVoted(null);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Party · 30 seconds</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
          Hot Take <span className="text-gradient-chaos">Roulette</span> 🌶️
        </h1>
        <p className="mt-3 text-muted-foreground">
          Random spicy opinions, one at a time. Tap how you feel. See if the world agrees.
        </p>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        <div className="rounded-3xl border border-border bg-card p-8 shadow-glow">
          <p className="text-2xl font-bold leading-snug">"{take.text}"</p>

          {!voted ? (
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button onClick={() => setVoted("recoil")} className="rounded-xl bg-destructive px-6 py-4 font-extrabold text-destructive-foreground">
                😬 Recoil
              </button>
              <button onClick={() => setVoted("agree")} className="rounded-xl bg-acid px-6 py-4 font-extrabold text-acid-foreground shadow-acid">
                🔥 Agree
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              <Bar label="Agree 🔥" pct={split.agree} highlight={voted === "agree"} color="bg-acid" />
              <Bar label="Recoil 😬" pct={split.recoil} highlight={voted === "recoil"} color="bg-destructive" />
              <p className="pt-2 text-sm text-muted-foreground">
                You're with the {voted === "agree" ? (split.agree >= 50 ? "majority" : "minority") : (split.recoil >= 50 ? "majority" : "minority")}.
              </p>
              <button onClick={next} className="mt-2 w-full rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow">
                Next take →
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        <h2 className="text-2xl font-extrabold">Why we built a hot take generator</h2>
        <p className="mt-4 text-foreground/85">
          The internet runs on opinions. Hot Take Roulette is the quickest possible version of that loop —
          one tap, one spicy statement, one number telling you whether you're with the crowd or wildly off-grid.
          Great for ice-breakers, road trips, or when a meeting cancels.
        </p>
        <p className="mt-4 text-foreground/85">
          For more chaos in two-button form, try <a href="/games/would-you-rather" className="text-primary underline">Would You Rather Infinite</a> or
          test your radar in <a href="/games/red-flag-green-flag" className="text-primary underline">Red Flag or Green Flag</a>.
        </p>
      </section>

      <MoreGames slug="hot-take-roulette" />
    </PageShell>
  );
}

function Bar({ label, pct, highlight, color }: { label: string; pct: number; highlight: boolean; color: string }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm font-semibold">
        <span className={highlight ? "text-primary" : ""}>{label} {highlight && "← you"}</span>
        <span>{pct}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-secondary">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
