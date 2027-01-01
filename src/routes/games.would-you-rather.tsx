import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useEffect, useMemo, useState } from "react";
import { GameLayout } from "@/components/site/GameLayout";
import type { Dilemma, DilemmaCategory } from "@/data/dilemmas";
import { bankItems } from "@/lib/question-banks";

const CATS: ("all" | DilemmaCategory)[] = ["all", "funny", "extreme", "moral", "weird", "work"];

export const Route = createFileRoute("/games/would-you-rather")({
  loader: () => loadGamePage("would-you-rather"),
  head: gameHead("would-you-rather", {
    title: "Would You Rather Infinite — Free Game | OMG Games",
    description:
      "Endless Would You Rather dilemmas online: funny, moral, extreme and weird. Pick a side and defend it. Free, no signup, plays instantly.",
  }),
  component: WYR,
});

function WYR() {
  const data = Route.useLoaderData();
  const { questions } = data;
  const DILEMMAS = useMemo(
    () => bankItems<Dilemma>("would-you-rather", "dilemma", questions),
    [questions],
  );
  const [cat, setCat] = useState<(typeof CATS)[number]>("all");
  const pool = useMemo(
    () => (cat === "all" ? DILEMMAS : DILEMMAS.filter((d) => d.category === cat)),
    [cat, DILEMMAS],
  );
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<null | "a" | "b">(null);

  useEffect(() => {
    setIdx(Math.floor(Math.random() * pool.length));
    setPicked(null);
  }, [pool]);

  const d = pool[idx];

  function next() {
    setIdx((i) => (i + 1) % pool.length);
    setPicked(null);
  }

  return (
    <GameLayout slug="would-you-rather" data={data}>
      <div className="flex flex-wrap gap-2">
        {CATS.map((c) => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={`rounded-full border px-3 py-1 text-sm font-semibold capitalize ${
              cat === c
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:border-primary/50"
            }`}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="mt-5 first:mt-0">
        {!d && (
          <p className="text-center text-muted-foreground">No dilemmas in this category yet.</p>
        )}
        {d && (
          <div className="rounded-3xl border border-border bg-card p-6 shadow-glow">
            <div className="grid gap-4 sm:grid-cols-2">
              {(["a", "b"] as const).map((side) => {
                const text = side === "a" ? d.a : d.b;
                return (
                  <button
                    key={side}
                    aria-pressed={picked === side}
                    onClick={() => setPicked(side)}
                    className={`rounded-2xl border-2 p-6 text-left transition ${
                      picked === side
                        ? "border-primary bg-primary/10"
                        : "border-border bg-secondary hover:border-primary hover:-translate-y-0.5"
                    }`}
                  >
                    <div className="text-xs font-bold uppercase text-muted-foreground">
                      {picked === side ? "Your pick" : `Option ${side.toUpperCase()}`}
                    </div>
                    <div className="mt-2 text-xl font-bold">{text}</div>
                  </button>
                );
              })}
            </div>
            {picked && (
              <p role="status" className="mt-5 font-semibold">
                Now defend it: why not “{picked === "a" ? d.b : d.a}”?
              </p>
            )}
            <div className="mt-6 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">
                Category: <span className="capitalize text-foreground">{d.category}</span>
              </span>
              <button
                onClick={next}
                className="rounded-xl bg-gradient-chaos px-5 py-2.5 font-bold text-primary-foreground shadow-glow"
              >
                Next dilemma →
              </button>
            </div>
          </div>
        )}
      </div>
    </GameLayout>
  );
}
