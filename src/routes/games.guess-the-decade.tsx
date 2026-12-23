import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useMemo, useState } from "react";
import { GameLayout } from "@/components/site/GameLayout";
import type { DecadeClue } from "@/data/extra-games";
import { bankItems, nextIndex } from "@/lib/question-banks";

export const Route = createFileRoute("/games/guess-the-decade")({
  loader: () => loadGamePage("guess-the-decade"),
  head: gameHead("guess-the-decade", {
    title: "Guess the Decade — Pop Culture Trivia Game | OMG Games",
    description:
      "Three clues, one decade. A free pop-culture trivia game — streak-based, no signup, deceptively hard.",
  }),
  component: Page,
});

const DECADES = ["1950s", "1960s", "1970s", "1980s", "1990s", "2000s", "2010s"] as const;

function Page() {
  const data = Route.useLoaderData();
  const { questions } = data;
  const DECADE_CLUES = useMemo(
    () => bankItems<DecadeClue>("guess-the-decade", "clue", questions),
    [questions],
  );
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * DECADE_CLUES.length));
  const [guess, setGuess] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const round = DECADE_CLUES[idx];

  const options = useMemo(() => {
    // 4 options including the correct one, deterministic per round
    const seed = round.decade.charCodeAt(0);
    const others = DECADES.filter((d) => d !== round.decade);
    const shuffled = [...others].sort(
      (a, b) => ((a.charCodeAt(0) + seed) % 7) - ((b.charCodeAt(0) + seed) % 7),
    );
    const picks = shuffled.slice(0, 3);
    return [...picks, round.decade].sort(
      (a, b) => ((a.charCodeAt(2) * seed) % 5) - ((b.charCodeAt(2) * seed) % 5),
    );
  }, [round]);

  function pick(d: string) {
    if (guess) return;
    setGuess(d);
    if (d === round.decade) {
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
    setIdx(nextIndex(idx, DECADE_CLUES.length));
    setGuess(null);
  }

  return (
    <GameLayout
      slug="guess-the-decade"
      data={data}
      status={
        <>
          Streak: {streak} · Best: {best}
        </>
      }
    >
      <div className="mt-5 first:mt-0">
        <div className="rounded-3xl border border-border bg-card p-8 shadow-glow">
          <ul className="space-y-2 text-lg font-semibold">
            {round.clues.map((c, i) => (
              <li key={i}>
                <span className="text-primary">{i + 1}.</span> {c}
              </li>
            ))}
          </ul>

          <div className="mt-6 grid grid-cols-2 gap-3">
            {options.map((d) => {
              const isRight = guess !== null && d === round.decade;
              const isWrong = guess === d && d !== round.decade;
              return (
                <button
                  key={d}
                  onClick={() => pick(d)}
                  className={`rounded-xl px-4 py-3 font-extrabold transition ${
                    isRight
                      ? "bg-acid text-acid-foreground shadow-acid"
                      : isWrong
                        ? "bg-destructive text-destructive-foreground"
                        : "bg-secondary hover:bg-secondary/70"
                  }`}
                >
                  {d}
                </button>
              );
            })}
          </div>

          {guess && (
            <div className="mt-6">
              <p className="text-lg font-bold">
                {guess === round.decade
                  ? `Correct — that's the ${round.decade}. 🎯`
                  : `Nope, it was the ${round.decade}.`}
              </p>
              <button
                onClick={next}
                className="mt-4 w-full rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow"
              >
                Next round →
              </button>
            </div>
          )}
        </div>
      </div>
    </GameLayout>
  );
}
