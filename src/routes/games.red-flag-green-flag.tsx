import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { GameHeading, PageBody } from "@/components/PageContent";
import type { FlagItem } from "@/data/extra-games";
import { bankItems } from "@/lib/question-banks";

export const Route = createFileRoute("/games/red-flag-green-flag")({
  loader: () => loadGamePage("red-flag-green-flag"),
  head: gameHead("red-flag-green-flag", { title: 'Red Flag or Green Flag — Free Game | OMG Games', description: 'We show you a behaviour, you decide: red flag or green flag. Judge dating, friendship and roommate scenarios and see how your radar compares.' }),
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
  const FLAG_ITEMS = useMemo(() => bankItems<FlagItem>("red-flag-green-flag", "flag", questions), [questions]);
  const deck = useMemo(() => shuffle(FLAG_ITEMS).slice(0, 10), [FLAG_ITEMS]);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [last, setLast] = useState<null | { correct: boolean; meant: string }>(null);

  const card = deck[i];
  const done = i >= deck.length;

  function judge(playerThinksGreen: boolean) {
    if (!card) return;
    const correct = playerThinksGreen === card.green;
    setLast({ correct, meant: card.green ? "Green flag 🟢" : "Red flag 🚩" });
    if (correct) setScore((s) => s + 1);
    setTimeout(() => {
      setLast(null);
      setI((x) => x + 1);
    }, 700);
  }

  function reset() {
    setI(0); setScore(0); setLast(null);
    location.reload();
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <GameHeading content={page} />
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        {!done && card ? (
          <div className="rounded-3xl border border-border bg-card p-8 shadow-glow">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {card.category} · {i + 1} / {deck.length}
            </div>
            <p className="mt-4 text-2xl font-bold leading-snug">"{card.text}"</p>

            {last ? (
              <div className={`mt-6 rounded-xl p-4 text-center font-bold ${last.correct ? "bg-acid text-acid-foreground" : "bg-destructive text-destructive-foreground"}`}>
                {last.correct ? "Matches the crowd ✓" : "Crowd disagrees ✗"} — most say {last.meant}
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-2 gap-3">
                <button onClick={() => judge(false)} className="rounded-xl bg-destructive px-6 py-4 text-lg font-extrabold text-destructive-foreground">
                  🚩 Red
                </button>
                <button onClick={() => judge(true)} className="rounded-xl bg-acid px-6 py-4 text-lg font-extrabold text-acid-foreground shadow-acid">
                  🟢 Green
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-glow">
            <p className="text-sm uppercase tracking-wider text-muted-foreground">Final score</p>
            <p className="mt-2 text-6xl font-extrabold text-gradient-chaos">{score} / {deck.length}</p>
            <p className="mt-3 text-muted-foreground">
              {score >= 8 ? "Elite radar. You see through everything." :
               score >= 5 ? "Solid instincts. A few blind spots." :
               "Your radar needs calibration. We'll allow it."}
            </p>
            <button onClick={reset} className="mt-6 rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow">
              Play again
            </button>
          </div>
        )}
      </section>

      <PageBody content={page} width="max-w-2xl" />

      <MoreGames slug="red-flag-green-flag" />
    </PageShell>
  );
}
