import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useMemo, useState } from "react";
import { GameLayout } from "@/components/site/GameLayout";
import type { ParanoiaQuestion } from "@/data/seo-games";
import { bankItems } from "@/lib/question-banks";

export const Route = createFileRoute("/games/paranoia-questions")({
  loader: () => loadGamePage("paranoia-questions"),
  head: gameHead("paranoia-questions", {
    title: "Paranoia Game Questions — Free Online Generator | OMG Games",
    description:
      "Hundreds of paranoia game questions in mild, spicy and unhinged modes. Free pass-and-play generator, no signup.",
  }),
  component: Page,
});

const LEVELS = ["mild", "spicy", "unhinged"] as const;

function Page() {
  const data = Route.useLoaderData();
  const { questions } = data;
  const PARANOIA_QUESTIONS = useMemo(
    () => bankItems<ParanoiaQuestion>("paranoia-questions", "paranoia", questions),
    [questions],
  );
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("mild");
  const pool = useMemo(() => {
    const list = PARANOIA_QUESTIONS.filter((q) => q.level === level);
    return list.length ? list : PARANOIA_QUESTIONS;
  }, [level, PARANOIA_QUESTIONS]);
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [heads, setHeads] = useState(false);
  const q = pool[idx % pool.length];

  function next() {
    setRevealed(false);
    setIdx((i) => (i + 1) % pool.length);
  }

  return (
    <GameLayout slug="paranoia-questions" data={data}>
      <div className="mt-5 first:mt-0">
        <div className="mb-4 flex gap-2">
          {LEVELS.map((l) => (
            <button
              key={l}
              onClick={() => {
                setLevel(l);
                setIdx(0);
                setRevealed(false);
              }}
              className={`rounded-full px-4 py-2 text-sm font-bold capitalize transition ${
                level === l
                  ? "bg-gradient-chaos text-primary-foreground shadow-glow"
                  : "bg-secondary hover:bg-secondary/70"
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        <div className="rounded-3xl border border-border bg-card p-8 shadow-glow">
          <p className="text-2xl font-extrabold leading-snug">{q.text}</p>
          {revealed && (
            <p className="mt-4 rounded-xl bg-secondary p-4 font-bold">
              Coin flip:{" "}
              {heads ? "revealed — read it out loud! 🔥" : "secret — the question dies here. 🤐"}
            </p>
          )}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => {
                setHeads(Math.random() > 0.5);
                setRevealed(true);
              }}
              className="rounded-xl bg-secondary px-6 py-3 font-bold hover:bg-secondary/70"
            >
              Flip the coin
            </button>
            <button
              onClick={next}
              className="rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow"
            >
              Next question →
            </button>
          </div>
        </div>
      </div>
    </GameLayout>
  );
}
