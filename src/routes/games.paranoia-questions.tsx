import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { PARANOIA_QUESTIONS } from "@/data/seo-games";

export const Route = createFileRoute("/games/paranoia-questions")({
  loader: () => loadGamePage("paranoia-questions"),
  head: gameHead("paranoia-questions", {
    title: "Paranoia Game Questions — Free Online Generator | OMG Games",
    description:
      "Hundreds of paranoia game questions in mild, spicy and unhinged modes. Free pass-and-play generator, no signup.",
  }),
  component: Page,
});

const LEVELS = ["mild", "spicy", "unhinged"] as const;

function Page() {
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("mild");
  const pool = useMemo(() => PARANOIA_QUESTIONS.filter((q) => q.level === level), [level]);
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const q = pool[idx % pool.length];

  function next() {
    setRevealed(false);
    setIdx((i) => (i + 1) % pool.length);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Party · Pass &amp; play</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
          Paranoia <span className="text-gradient-chaos">Questions</span> 👀
        </h1>
        <p className="mt-3 text-muted-foreground">
          Whisper a question to the person next to you. They answer out loud with a name — but nobody else hears
          the question unless the coin flip says so.
        </p>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        <div className="mb-4 flex gap-2">
          {LEVELS.map((l) => (
            <button
              key={l}
              onClick={() => {
                setLevel(l);
                setIdx(0);
                setRevealed(false);
              }}
              className={`rounded-full px-4 py-2 text-sm font-bold capitalize transition ${
                level === l ? "bg-gradient-chaos text-primary-foreground shadow-glow" : "bg-secondary hover:bg-secondary/70"
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        <div className="rounded-3xl border border-border bg-card p-8 shadow-glow">
          <p className="text-2xl font-extrabold leading-snug">{q.text}</p>
          {revealed && (
            <p className="mt-4 rounded-xl bg-secondary p-4 font-bold">
              Coin flip: {Math.random() > 0.5 ? "revealed — read it out loud! 🔥" : "secret — the question dies here. 🤐"}
            </p>
          )}
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => setRevealed(true)}
              className="rounded-xl bg-secondary px-6 py-3 font-bold hover:bg-secondary/70"
            >
              Flip the coin
            </button>
            <button
              onClick={next}
              className="rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow"
            >
              Next question →
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        <h2 className="text-2xl font-extrabold">How to play the paranoia game</h2>
        <p className="mt-4 text-foreground/85">
          One player whispers a question to the person on their right. That player says a name out loud — everyone
          hears the answer but not the question. Then flip the coin: heads, the question is read aloud; tails, it
          stays a secret forever. That gap between answer and question is where the paranoia lives.
        </p>
        <h2 className="mt-8 text-2xl font-extrabold">Three heat levels</h2>
        <p className="mt-4 text-foreground/85">
          Mild works for family game night, spicy suits a group of friends who overshare, and unhinged is for
          people who will still be arguing about it next week.
        </p>
        <p className="mt-4 text-foreground/85">
          More prompt games:{" "}
          <a href="/games/never-have-i-ever" className="text-primary underline">
            Never Have I Ever
          </a>{" "}
          and{" "}
          <a href="/games/truth-or-chaos" className="text-primary underline">
            Truth or Chaos
          </a>
          .
        </p>
      </section>

      <MoreGames slug="paranoia-questions" />
    </PageShell>
  );
}
