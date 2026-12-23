import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { GameHeading, PageBody } from "@/components/PageContent";
import type { EmojiPuzzle } from "@/data/extra-games";
import { bankItems } from "@/lib/question-banks";

export const Route = createFileRoute("/games/emoji-movie-decoder")({
  loader: () => loadGamePage("emoji-movie-decoder"),
  head: gameHead("emoji-movie-decoder", { title: 'Emoji Movie Decoder — Guess the Film | OMG Games', description: 'Decode a string of emoji into the movie it represents. 10 multiple-choice rounds, streaks and high scores — free in your browser, no signup.' }),
  component: Page,
});

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Page() {
  const { page, questions } = Route.useLoaderData();
  const EMOJI_PUZZLES = useMemo(() => bankItems<EmojiPuzzle>("emoji-movie-decoder", "movie", questions), [questions]);
  const deck = useMemo(() => shuffle(EMOJI_PUZZLES).slice(0, 10), [EMOJI_PUZZLES]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const card = deck[i];
  const done = i >= deck.length;
  const options = useMemo(() => (card ? shuffle(card.options) : []), [card]);

  // best score in localStorage
  const [best, setBest] = useState(0);
  useEffect(() => {
    try { setBest(Number(localStorage.getItem("emoji-best") || "0")); } catch {}
  }, []);
  useEffect(() => {
    if (done) {
      try {
        const prev = Number(localStorage.getItem("emoji-best") || "0");
        if (score > prev) { localStorage.setItem("emoji-best", String(score)); setBest(score); }
      } catch {}
    }
  }, [done, score]);

  function pick(opt: string) {
    if (picked) return;
    setPicked(opt);
    if (opt === card.answer) setScore((s) => s + 1);
    setTimeout(() => { setPicked(null); setI((x) => x + 1); }, 900);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <GameHeading content={page} />
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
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
                      isCorrect ? "border-acid bg-acid text-acid-foreground" :
                      isWrong ? "border-destructive bg-destructive text-destructive-foreground" :
                      "border-border bg-secondary hover:border-primary"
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
            <p className="mt-2 text-6xl font-extrabold text-gradient-chaos">{score} / {deck.length}</p>
            <p className="mt-3 text-muted-foreground">Best ever on this device: {best}</p>
            <button onClick={() => location.reload()} className="mt-6 rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow">
              Play again
            </button>
          </div>
        )}
      </section>

      <PageBody content={page} width="max-w-2xl" />

      <MoreGames slug="emoji-movie-decoder" />
    </PageShell>
  );
}
