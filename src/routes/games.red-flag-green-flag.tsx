import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { FLAG_ITEMS } from "@/data/extra-games";

export const Route = createFileRoute("/games/red-flag-green-flag")({
  head: () => ({
    meta: [
      { title: "Red Flag or Green Flag — Free Swipe Judgement Game | OMG Games" },
      { name: "description", content: "Swipe-judge dating, friendship and roommate scenarios. Decide: red flag or green flag. See how your radar compares to the crowd." },
      { property: "og:title", content: "Red Flag or Green Flag" },
      { property: "og:description", content: "Swipe through scenarios. Red flag or green flag? See how you score." },
      { property: "og:url", content: "/games/red-flag-green-flag" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/games/red-flag-green-flag" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Game",
        name: "Red Flag or Green Flag",
        genre: "Party",
        gamePlatform: "Web Browser",
      }),
    }],
  }),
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
  const deck = useMemo(() => shuffle(FLAG_ITEMS).slice(0, 10), []);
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
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Party · swipe judge</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
          Red Flag <span className="text-gradient-chaos">or</span> Green Flag
        </h1>
        <p className="mt-3 text-muted-foreground">
          10 behaviours. You decide: deal-breaker or keeper. See how your radar matches the crowd.
        </p>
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

      <section className="mx-auto max-w-2xl px-4 py-8">
        <h2 className="text-2xl font-extrabold">A red-flag green-flag game that's actually fun</h2>
        <p className="mt-4 text-foreground/85">
          Most "red flag" quizzes online are 40 questions about astrology. This one is 10 fast scenarios,
          covering dating, friendship, roommates and work — the four arenas where flags really show up.
          Try it solo, or pass the phone and watch a friend lose their mind over a salt-shaker preference.
        </p>
        <p className="mt-4 text-foreground/85">
          Calibrated your radar? Try <a href="/games/hot-take-roulette" className="text-primary underline">Hot Take Roulette</a> next,
          or duel a friend with <a href="/games/would-you-rather" className="text-primary underline">Would You Rather Infinite</a>.
        </p>
      </section>

      <MoreGames slug="red-flag-green-flag" />
    </PageShell>
  );
}
