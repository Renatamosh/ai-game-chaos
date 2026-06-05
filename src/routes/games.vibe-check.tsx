import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { VIBE_QUESTIONS, VIBES } from "@/data/extra-games";

export const Route = createFileRoute("/games/vibe-check")({
  head: () => ({
    meta: [
      { title: "Vibe Check Quiz — What Is My Vibe? | OMG Games" },
      { name: "description", content: "A 6-question vibe check quiz that diagnoses your exact vibe — from feral gremlin to cottagecore oracle. Free, fast, shareable." },
      { property: "og:title", content: "Vibe Check Quiz" },
      { property: "og:description", content: "Answer 6 questions. Get your vibe. Share it. No signup." },
      { property: "og:url", content: "/games/vibe-check" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/games/vibe-check" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Game",
        name: "Vibe Check Quiz",
        genre: "Party",
        gamePlatform: "Web Browser",
      }),
    }],
  }),
  component: Page,
});

function Page() {
  const [step, setStep] = useState(0);
  const [tally, setTally] = useState<Record<string, number>>({});

  const q = VIBE_QUESTIONS[step];
  const done = step >= VIBE_QUESTIONS.length;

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
    return VIBES[best] ?? Object.values(VIBES)[0];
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
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Party · 1 min</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
          Vibe <span className="text-gradient-chaos">Check</span> ✨
        </h1>
        <p className="mt-3 text-muted-foreground">
          Six questions. One verdict. Find out which extremely specific vibe you are.
        </p>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        {!done && q ? (
          <div className="rounded-3xl border border-border bg-card p-8 shadow-glow">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Question {step + 1} / {VIBE_QUESTIONS.length}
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

      <section className="mx-auto max-w-2xl px-4 py-8">
        <h2 className="text-2xl font-extrabold">What kind of vibe quiz is this?</h2>
        <p className="mt-4 text-foreground/85">
          Not a personality test. Not based on astrology. Just six fast questions designed to land you in one of
          six extremely specific archetypes — cottagecore oracle, feral gremlin, main character, quiet oracle,
          soft launch, or pure chaos agent. Share the result, get into a fight about it with your friends, retake.
        </p>
        <p className="mt-4 text-foreground/85">
          Want more party fuel? Try <a href="/games/truth-or-chaos" className="text-primary underline">Truth or Chaos</a> or
          run a round of <a href="/games/hot-take-roulette" className="text-primary underline">Hot Take Roulette</a>.
        </p>
      </section>

      <MoreGames slug="vibe-check" />
    </PageShell>
  );
}
