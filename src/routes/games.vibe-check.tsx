import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { GameHeading, PageBody } from "@/components/PageContent";
import type { VibeQuestion } from "@/data/extra-games";
import { bankItems, type VibeResult } from "@/lib/question-banks";

export const Route = createFileRoute("/games/vibe-check")({
  loader: () => loadGamePage("vibe-check"),
  head: gameHead("vibe-check", { title: 'Vibe Check Quiz — Free Online | OMG Games', description: 'Take the free Vibe Check quiz: six quick questions diagnose your exact vibe, from feral gremlin to cottagecore oracle. Share your result.' }),
  component: Page,
});

function Page() {
  const { page, questions } = Route.useLoaderData();
  const quiz = bankItems<VibeQuestion>("vibe-check", "question", questions);
  const results = bankItems<VibeResult>("vibe-check", "vibe", questions);
  const [step, setStep] = useState(0);
  const [tally, setTally] = useState<Record<string, number>>({});

  const q = quiz[step];
  const done = step >= quiz.length;

  function answer(tags: string[]) {
    setTally((prev) => {
      const next = { ...prev };
      tags.forEach((t) => { next[t] = (next[t] || 0) + 1; });
      return next;
    });
    setStep((s) => s + 1);
  }

  const winner = (() => {
    if (!done) return null;
    let best = ""; let max = -1;
    for (const k of Object.keys(tally)) {
      if (tally[k] > max) { max = tally[k]; best = k; }
    }
    return results.find((r) => r.key === best) ?? results[0];
  })();

  function reset() { setStep(0); setTally({}); }

  function share() {
    if (!winner) return;
    const text = `My vibe is: ${winner.emoji} ${winner.name} — find yours at omg-games.com/games/vibe-check`;
    if (navigator.share) {
      navigator.share({ title: "My vibe", text }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(text);
    }
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <GameHeading content={page} />
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        {!done && q ? (
          <div className="rounded-3xl border border-border bg-card p-8 shadow-glow">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Question {step + 1} / {quiz.length}
            </div>
            <p className="mt-3 text-2xl font-bold leading-snug">{q.q}</p>
            <div className="mt-6 grid gap-3">
              {q.options.map((o) => (
                <button
                  key={o.label}
                  onClick={() => answer(o.tags)}
                  className="rounded-xl border border-border bg-secondary px-4 py-3 text-left font-semibold hover:border-primary"
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        ) : winner ? (
          <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-glow">
            <p className="text-sm uppercase tracking-wider text-muted-foreground">Your vibe is</p>
            <p className="mt-2 text-7xl">{winner.emoji}</p>
            <p className="mt-2 text-3xl font-extrabold text-gradient-chaos">{winner.name}</p>
            <p className="mt-3 text-foreground/85">{winner.blurb}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button onClick={share} className="rounded-xl bg-electric px-5 py-2.5 font-bold text-electric-foreground">
                Share my vibe
              </button>
              <button onClick={reset} className="rounded-xl border border-border bg-secondary px-5 py-2.5 font-bold">
                Re-take
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <PageBody content={page} width="max-w-2xl" />

      <MoreGames slug="vibe-check" />
    </PageShell>
  );
}
