import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { LYRIC_ROUNDS } from "@/data/seo-games";

export const Route = createFileRoute("/games/finish-the-lyric")({
  loader: () => loadGamePage("finish-the-lyric"),
  head: gameHead("finish-the-lyric", {
    title: "Finish the Lyric Game — Free Online Quiz | OMG Games",
    description:
      "Play the finish the lyric game online free. Fill in the missing word, build a streak, no signup needed.",
  }),
  component: Page,
});

function Page() {
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * LYRIC_ROUNDS.length));
  const [pick, setPick] = useState<string | null>(null);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const round = LYRIC_ROUNDS[idx];

  function choose(o: string) {
    if (pick) return;
    setPick(o);
    if (o === round.answer) {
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
    while (n === idx) n = Math.floor(Math.random() * LYRIC_ROUNDS.length);
    setIdx(n);
    setPick(null);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Brain · Music quiz</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
          Finish the <span className="text-gradient-chaos">Lyric</span> 🎤
        </h1>
        <p className="mt-3 text-muted-foreground">
          One missing word. Three options. Streak: {streak} · Best: {best}
        </p>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        <div className="rounded-3xl border border-border bg-card p-8 shadow-glow">
          <p className="text-2xl font-extrabold leading-snug">&ldquo;{round.line}&rdquo;</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {round.options.map((o) => {
              const right = pick !== null && o === round.answer;
              const wrong = pick === o && o !== round.answer;
              return (
                <button
                  key={o}
                  onClick={() => choose(o)}
                  className={`rounded-xl px-4 py-3 font-extrabold transition ${
                    right
                      ? "bg-acid text-acid-foreground shadow-acid"
                      : wrong
                        ? "bg-destructive text-destructive-foreground"
                        : "bg-secondary hover:bg-secondary/70"
                  }`}
                >
                  {o}
                </button>
              );
            })}
          </div>

          {pick && (
            <div className="mt-6">
              <p className="text-lg font-bold">
                {pick === round.answer ? "Correct! 🎯" : `Nope — it's "${round.answer}".`}{" "}
                <span className="text-muted-foreground">From: {round.song}</span>
              </p>
              <button
                onClick={next}
                className="mt-4 w-full rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow"
              >
                Next lyric →
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        <h2 className="text-2xl font-extrabold">A finish the lyric game you can play in seconds</h2>
        <p className="mt-4 text-foreground/85">
          We show a line with one word missing. Pick the right word, keep your streak alive, and see how far you
          get before your brain betrays you. Every round names the song afterwards, so you always learn something.
        </p>
        <h2 className="mt-8 text-2xl font-extrabold">Great for groups</h2>
        <p className="mt-4 text-foreground/85">
          Shout answers out loud and let the fastest person tap. First to five in a row wins bragging rights.
        </p>
        <p className="mt-4 text-foreground/85">
          More quizzes:{" "}
          <a href="/games/emoji-movie-decoder" className="text-primary underline">
            Emoji Movie Decoder
          </a>{" "}
          and{" "}
          <a href="/games/guess-the-decade" className="text-primary underline">
            Guess the Decade
          </a>
          .
        </p>
      </section>

      <MoreGames slug="finish-the-lyric" />
    </PageShell>
  );
}
