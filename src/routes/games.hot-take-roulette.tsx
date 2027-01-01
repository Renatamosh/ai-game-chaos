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
      "Spin random spicy takes about food, the internet, life and relationships. Tap agree or recoil, then defend your side.",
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
  const [idx, setIdx] = useState(() => Math.floor(data.seed * HOT_TAKES.length));
  const [voted, setVoted] = useState<null | "agree" | "recoil">(null);
  const take = HOT_TAKES[idx];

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
              <p role="status" className="text-lg font-semibold">
                {voted === "agree" ? "You agree 🔥" : "You recoil 😬"}
              </p>
              <p className="text-sm text-muted-foreground">
                Playing with others? Ask who's on the other side and give them 30 seconds to change
                your mind.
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
