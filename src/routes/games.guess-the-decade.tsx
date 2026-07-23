import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { DECADE_CLUES } from "@/data/extra-games";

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
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * DECADE_CLUES.length));
  const [guess, setGuess] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const round = DECADE_CLUES[idx];

  const options = useMemo(() => {
    // 4 options including the correct one, deterministic per round
    const seed = round.decade.charCodeAt(0);
    const others = DECADES.filter((d) => d !== round.decade);
    const shuffled = [...others].sort((a, b) => ((a.charCodeAt(0) + seed) % 7) - ((b.charCodeAt(0) + seed) % 7));
    const picks = shuffled.slice(0, 3);
    return [...picks, round.decade].sort((a, b) => ((a.charCodeAt(2) * seed) % 5) - ((b.charCodeAt(2) * seed) % 5));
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
    let n = idx;
    while (n === idx && DECADE_CLUES.length > 1) n = Math.floor(Math.random() * DECADE_CLUES.length);
    setIdx(n);
    setGuess(null);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Brain · Trivia</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
          Guess the <span className="text-gradient-chaos">Decade</span> 📻
        </h1>
        <p className="mt-3 text-muted-foreground">
          Three pop-culture clues. Pick the decade. Streak: {streak} · Best: {best}
        </p>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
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
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        <h2 className="text-2xl font-extrabold">A pop-culture decade quiz that respects your time</h2>
        <p className="mt-4 text-foreground/85">
          Three clues, four decades, one right answer. Fashion, tech, film, music — a quick nostalgia hit
          that gets harder the closer to the present it gets.
        </p>
        <p className="mt-4 text-foreground/85">
          Love trivia? Try{" "}
          <a href="/games/two-truths-and-a-lie" className="text-primary underline">
            Two Truths and a Lie
          </a>{" "}
          or{" "}
          <a href="/games/emoji-movie-decoder" className="text-primary underline">
            Emoji Movie Decoder
          </a>
          .
        </p>
      </section>

      <MoreGames slug="guess-the-decade" />
    </PageShell>
  );
}
