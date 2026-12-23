import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { GameHeading, PageBody } from "@/components/PageContent";
import type { TTALSet } from "@/data/extra-games";
import { bankItems, nextIndex } from "@/lib/question-banks";

export const Route = createFileRoute("/games/two-truths-and-a-lie")({
  loader: () => loadGamePage("two-truths-and-a-lie"),
  head: gameHead("two-truths-and-a-lie", {
    title: "Two Truths and a Lie Generator — Free Online Game | OMG Games",
    description:
      "A free two truths and a lie generator with wild trivia sets. Guess the lie, keep the streak, no signup.",
  }),
  component: Page,
});

function Page() {
  const { page, questions } = Route.useLoaderData();
  const TTAL_SETS = useMemo(() => bankItems<TTALSet>("two-truths-and-a-lie", "set", questions), [questions]);
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * TTAL_SETS.length));
  const [guess, setGuess] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);

  const set = TTAL_SETS[idx];
  const order = useMemo(() => [0, 1, 2], [idx]); // keep order stable per round

  function pick(i: number) {
    if (guess !== null) return;
    setGuess(i);
    if (i === set.lieIndex) {
      setStreak((s) => {
        const n = s + 1;
        setBest((b) => Math.max(b, n));
        return n;
      });
    } else {
      setStreak(0);
    }
  }

  function next() {
    setIdx(nextIndex(idx, TTAL_SETS.length));
    setGuess(null);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <GameHeading content={page} status={<>Streak: {streak} · Best: {best}</>} />
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        <div className="space-y-3">
          {order.map((i) => {
            const isLie = i === set.lieIndex;
            const picked = guess === i;
            const revealed = guess !== null;
            const correct = revealed && isLie;
            const wrong = revealed && picked && !isLie;
            return (
              <button
                key={i}
                onClick={() => pick(i)}
                className={`w-full rounded-2xl border-2 p-5 text-left transition ${
                  !revealed
                    ? "border-border bg-card hover:border-primary/50"
                    : correct
                      ? "border-acid bg-acid/10"
                      : wrong
                        ? "border-destructive bg-destructive/10"
                        : "border-border bg-card opacity-70"
                }`}
              >
                <p className="text-lg font-bold leading-snug">{set.statements[i]}</p>
                {revealed && isLie && (
                  <p className="mt-2 text-sm font-semibold text-acid">← The lie</p>
                )}
              </button>
            );
          })}
        </div>

        {guess !== null && (
          <div className="mt-6 rounded-2xl border border-border bg-card p-5">
            {guess === set.lieIndex ? (
              <p className="font-bold text-acid">Nailed it. 🎯</p>
            ) : (
              <p className="font-bold text-destructive">
                Not quite — the lie was #{set.lieIndex + 1}.
              </p>
            )}
            {set.hint && <p className="mt-1 text-sm text-muted-foreground">{set.hint}</p>}
            <button
              onClick={next}
              className="mt-4 w-full rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow"
            >
              Next round →
            </button>
          </div>
        )}
      </section>

      <PageBody content={page} width="max-w-2xl" />

      <MoreGames slug="two-truths-and-a-lie" />
    </PageShell>
  );
}
