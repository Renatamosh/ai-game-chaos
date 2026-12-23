import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useEffect, useMemo, useState } from "react";
import { seeded, shuffled } from "@/lib/utils";
import { GameLayout } from "@/components/site/GameLayout";
import type { EmojiPuzzle } from "@/data/extra-games";
import { bankItems } from "@/lib/question-banks";

export const Route = createFileRoute("/games/emoji-movie-decoder")({
  loader: () => loadGamePage("emoji-movie-decoder"),
  head: gameHead("emoji-movie-decoder", {
    title: "Emoji Movie Decoder — Guess the Film | OMG Games",
    description:
      "Decode a string of emoji into the movie it represents. 10 multiple-choice rounds, streaks and high scores — free in your browser, no signup.",
  }),
  component: Page,
});

function Page() {
  const data = Route.useLoaderData();
  const { questions } = data;
  const EMOJI_PUZZLES = useMemo(
    () => bankItems<EmojiPuzzle>("emoji-movie-decoder", "movie", questions),
    [questions],
  );
  const [game, setGame] = useState(0);
  const deck = useMemo(
    () => shuffled(EMOJI_PUZZLES, seeded(data.seed + game)).slice(0, 10),
    [EMOJI_PUZZLES, data.seed, game],
  );
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const card = deck[i];
  const done = i >= deck.length;
  const options = useMemo(
    () => (card ? shuffled(card.options, seeded(data.seed + i)) : []),
    [card, data.seed, i],
  );

  // best score in localStorage
  const [best, setBest] = useState(0);
  useEffect(() => {
    try {
      setBest(Number(localStorage.getItem("emoji-best") || "0"));
    } catch {}
  }, []);
  useEffect(() => {
    if (done) {
      try {
        const prev = Number(localStorage.getItem("emoji-best") || "0");
        if (score > prev) {
          localStorage.setItem("emoji-best", String(score));
          setBest(score);
        }
      } catch {}
    }
  }, [done, score]);

  function pick(opt: string) {
    if (picked) return;
    setPicked(opt);
    if (opt === card.answer) setScore((s) => s + 1);
    setTimeout(() => {
      setPicked(null);
      setI((x) => x + 1);
    }, 900);
  }

  return (
    <GameLayout slug="emoji-movie-decoder" data={data}>
      <div className="mt-5 first:mt-0">
        {!done && card ? (
          <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-glow">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Round {i + 1} / {deck.length} · Score {score}
            </div>
            <p className="my-6 text-6xl leading-tight">{card.emoji}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {options.map((opt) => {
                const isCorrect = picked && opt === card.answer;
                const isWrong = picked === opt && opt !== card.answer;
                return (
                  <button
                    key={opt}
                    onClick={() => pick(opt)}
                    className={`rounded-xl border px-4 py-3 text-left font-semibold transition ${
                      isCorrect
                        ? "border-acid bg-acid text-acid-foreground"
                        : isWrong
                          ? "border-destructive bg-destructive text-destructive-foreground"
                          : "border-border bg-secondary hover:border-primary"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-glow">
            <p className="text-sm uppercase tracking-wider text-muted-foreground">Final score</p>
            <p className="mt-2 text-6xl font-extrabold text-gradient-chaos">
              {score} / {deck.length}
            </p>
            <p className="mt-3 text-muted-foreground">Best ever on this device: {best}</p>
            <button
              onClick={() => {
                setI(0);
                setScore(0);
                setGame(game + 1);
              }}
              className="mt-6 rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow"
            >
              Play again
            </button>
          </div>
        )}
      </div>
    </GameLayout>
  );
}
