import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useMemo, useState } from "react";
import { GameLayout } from "@/components/site/GameLayout";
import type { ThisOrThat } from "@/data/extra-games";
import { bankItems, nextIndex } from "@/lib/question-banks";

export const Route = createFileRoute("/games/this-or-that")({
  loader: () => loadGamePage("this-or-that"),
  head: gameHead("this-or-that", {
    title: "This or That Questions Online — Free Game | OMG Games",
    description:
      "Play This or That online free. Two options, one tap, no wrong answers. Food, life, chaos rounds — no signup.",
  }),
  component: Page,
});

function Page() {
  const data = Route.useLoaderData();
  const { questions } = data;
  const THIS_OR_THAT = useMemo(
    () => bankItems<ThisOrThat>("this-or-that", "pair", questions),
    [questions],
  );
  const [idx, setIdx] = useState(() => Math.floor(data.seed * THIS_OR_THAT.length));
  const [picked, setPicked] = useState<null | "a" | "b">(null);
  const [rounds, setRounds] = useState(0);
  const q = THIS_OR_THAT[idx];

  function pick(side: "a" | "b") {
    if (!picked) setRounds((n) => n + 1);
    setPicked(side);
  }

  function next() {
    setIdx(nextIndex(idx, THIS_OR_THAT.length));
    setPicked(null);
  }

  return (
    <GameLayout slug="this-or-that" data={data} labelSuffix={q.category}>
      <p className="text-sm font-semibold">Picks made: {rounds}</p>
      <div className="mt-5 first:mt-0">
        <div className="grid gap-4 sm:grid-cols-2">
          <Choice
            label={q.a}
            picked={picked === "a"}
            onClick={() => pick("a")}
          />
          <Choice
            label={q.b}
            picked={picked === "b"}
            onClick={() => pick("b")}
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
      </div>
    </GameLayout>
  );
}

function Choice({
  label,
  picked,
  onClick,
}: {
  label: string;
  picked: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-pressed={picked}
      className={`rounded-3xl border-2 p-6 text-left transition ${
        picked ? "border-primary bg-primary/10 shadow-glow" : "border-border bg-card hover:border-primary/50"
      }`}
    >
      <p className="text-xl font-bold leading-snug">{label}</p>
      {picked && <p className="mt-3 text-sm font-semibold text-muted-foreground">Your pick</p>}
    </button>
  );
}
