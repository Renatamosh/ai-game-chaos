import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { THIS_OR_THAT } from "@/data/extra-games";

export const Route = createFileRoute("/games/this-or-that")({
  loader: () => loadGamePage("this-or-that"),
  head: gameHead("this-or-that", {
    title: "This or That Questions Online — Free Game | OMG Games",
    description:
      "Play This or That online free. Tap between two options and see how the world split. Food, life, chaos rounds — no signup.",
  }),
  component: Page,
});

function Page() {
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * THIS_OR_THAT.length));
  const [picked, setPicked] = useState<null | "a" | "b">(null);
  const [streak, setStreak] = useState(0);
  const q = THIS_OR_THAT[idx];

  const split = useMemo(() => {
    const jitter = ((q.a.length * 7) % 7) - 3;
    const a = Math.max(5, Math.min(95, q.aPct + jitter));
    return { a, b: 100 - a };
  }, [q]);

  function pick(side: "a" | "b") {
    setPicked(side);
    const withMajority = (side === "a" && split.a >= 50) || (side === "b" && split.b >= 50);
    setStreak((s) => (withMajority ? s + 1 : 0));
  }

  function next() {
    let n = idx;
    while (n === idx) n = Math.floor(Math.random() * THIS_OR_THAT.length);
    setIdx(n);
    setPicked(null);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Party · {q.category}</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
          This or <span className="text-gradient-chaos">That</span> 🅰️🅱️
        </h1>
        <p className="mt-3 text-muted-foreground">
          Two options. One tap. Ride the majority streak.
        </p>
        <p className="mt-1 text-sm font-semibold">Majority streak: {streak} 🔥</p>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label={q.a}
            pct={split.a}
            picked={picked === "a"}
            revealed={picked !== null}
            onClick={() => !picked && pick("a")}
          />
          <Choice
            label={q.b}
            pct={split.b}
            picked={picked === "b"}
            revealed={picked !== null}
            onClick={() => !picked && pick("b")}
          />
        </div>

        {picked && (
          <button
            onClick={next}
            className="mt-6 w-full rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow"
          >
            Next round →
          </button>
        )}
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        <h2 className="text-2xl font-extrabold">This or That, the fastest version</h2>
        <p className="mt-4 text-foreground/85">
          This or That is the perfect ice-breaker: no rules, no setup, no losers. We give you two things
          and you tap the one you'd pick. The score shows how everyone else split — sometimes you're with
          the crowd, sometimes you're wildly alone.
        </p>
        <p className="mt-4 text-foreground/85">
          If you love this, try{" "}
          <a href="/games/would-you-rather" className="text-primary underline">
            Would You Rather Infinite
          </a>{" "}
          for harder dilemmas, or{" "}
          <a href="/games/hot-take-roulette" className="text-primary underline">
            Hot Take Roulette
          </a>{" "}
          for spicier ones.
        </p>
      </section>

      <MoreGames slug="this-or-that" />
    </PageShell>
  );
}

function Choice({
  label,
  pct,
  picked,
  revealed,
  onClick,
}: {
  label: string;
  pct: number;
  picked: boolean;
  revealed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`relative overflow-hidden rounded-3xl border-2 p-6 text-left transition ${
        picked ? "border-primary shadow-glow" : "border-border hover:border-primary/50"
      } bg-card`}
    >
      {revealed && (
        <div
          className="absolute inset-y-0 left-0 bg-primary/15"
          style={{ width: `${pct}%` }}
        />
      )}
      <div className="relative">
        <p className="text-xl font-bold leading-snug">{label}</p>
        {revealed && (
          <p className="mt-3 text-sm font-semibold text-muted-foreground">{pct}% picked this</p>
        )}
      </div>
    </button>
  );
}
