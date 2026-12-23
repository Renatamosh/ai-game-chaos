import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { GameHeading, PageBody } from "@/components/PageContent";
import type { LyricRound } from "@/data/seo-games";
import { bankItems, nextIndex } from "@/lib/question-banks";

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
  const { page, questions } = Route.useLoaderData();
  const LYRIC_ROUNDS = useMemo(() => bankItems<LyricRound>("finish-the-lyric", "lyric", questions), [questions]);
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
    setIdx(nextIndex(idx, LYRIC_ROUNDS.length));
    setPick(null);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <GameHeading content={page} status={<>Streak: {streak} · Best: {best}</>} />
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

      <PageBody content={page} width="max-w-2xl" />

      <MoreGames slug="finish-the-lyric" />
    </PageShell>
  );
}
