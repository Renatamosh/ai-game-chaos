import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { GameHeading, PageBody } from "@/components/PageContent";
import type { ThisOrThat } from "@/data/extra-games";
import { bankItems, nextIndex } from "@/lib/question-banks";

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
  const { page, questions } = Route.useLoaderData();
  const THIS_OR_THAT = useMemo(() => bankItems<ThisOrThat>("this-or-that", "pair", questions), [questions]);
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
    setIdx(nextIndex(idx, THIS_OR_THAT.length));
    setPicked(null);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <GameHeading content={page} labelSuffix={q.category} />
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

      <PageBody content={page} width="max-w-2xl" />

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
