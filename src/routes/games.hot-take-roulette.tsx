import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useMemo, useState } from "react";
import { GameLayout } from "@/components/site/GameLayout";
import type { HotTake } from "@/data/extra-games";
import { bankItems, nextIndex } from "@/lib/question-banks";

export const Route = createFileRoute("/games/hot-take-roulette")({
  loader: () => loadGamePage("hot-take-roulette"),
  head: gameHead("hot-take-roulette", {
    title: "Hot Take Roulette — Opinion Generator | OMG Games",
    description:
      "Spin random spicy takes about food, the internet, life and relationships. Tap agree or recoil and see how the global split compares to yours.",
  }),
  component: Page,
});

function Page() {
  const data = Route.useLoaderData();
  const { questions } = data;
  const HOT_TAKES = useMemo(
    () => bankItems<HotTake>("hot-take-roulette", "take", questions),
    [questions],
  );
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
    setIdx(nextIndex(idx, HOT_TAKES.length));
    setVoted(null);
  }

  return (
    <GameLayout slug="hot-take-roulette" data={data}>
      <div className="mt-5 first:mt-0">
        <div className="rounded-3xl border border-border bg-card p-8 shadow-glow">
          <p className="text-2xl font-bold leading-snug">"{take.text}"</p>

          {!voted ? (
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                onClick={() => setVoted("recoil")}
                className="rounded-xl bg-destructive px-6 py-4 font-extrabold text-destructive-foreground"
              >
                😬 Recoil
              </button>
              <button
                onClick={() => setVoted("agree")}
                className="rounded-xl bg-acid px-6 py-4 font-extrabold text-acid-foreground shadow-acid"
              >
                🔥 Agree
              </button>
            </div>
          ) : (
            <div className="mt-6 space-y-3">
              <Bar
                label="Agree 🔥"
                pct={split.agree}
                highlight={voted === "agree"}
                color="bg-acid"
              />
              <Bar
                label="Recoil 😬"
                pct={split.recoil}
                highlight={voted === "recoil"}
                color="bg-destructive"
              />
              <p className="pt-2 text-sm text-muted-foreground">
                You're with the{" "}
                {voted === "agree"
                  ? split.agree >= 50
                    ? "majority"
                    : "minority"
                  : split.recoil >= 50
                    ? "majority"
                    : "minority"}
                .
              </p>
              <button
                onClick={next}
                className="mt-2 w-full rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow"
              >
                Next take →
              </button>
            </div>
          )}
        </div>
      </div>
    </GameLayout>
  );
}

function Bar({
  label,
  pct,
  highlight,
  color,
}: {
  label: string;
  pct: number;
  highlight: boolean;
  color: string;
}) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm font-semibold">
        <span className={highlight ? "text-primary" : ""}>
          {label} {highlight && "← you"}
        </span>
        <span>{pct}%</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-secondary">
        <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
