import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { MOST_LIKELY_TO } from "@/data/seo-games";

export const Route = createFileRoute("/games/most-likely-to")({
  loader: () => loadGamePage("most-likely-to"),
  head: gameHead("most-likely-to", {
    title: "Most Likely To — Free Online Party Game | OMG Games",
    description:
      "Play Most Likely To online free. Endless who's-most-likely prompts for groups, no signup and no download.",
  }),
  component: Page,
});

function Page() {
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * MOST_LIKELY_TO.length));
  const [count, setCount] = useState(1);

  function next() {
    let n = idx;
    while (n === idx) n = Math.floor(Math.random() * MOST_LIKELY_TO.length);
    setIdx(n);
    setCount((c) => c + 1);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Party · Group game</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
          Most <span className="text-gradient-chaos">Likely To</span> 👉
        </h1>
        <p className="mt-3 text-muted-foreground">
          Read the prompt, everyone points at once. Round {count}.
        </p>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-glow">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Who is most likely to…</p>
          <p className="mt-4 text-3xl font-extrabold leading-snug">{MOST_LIKELY_TO[idx]}?</p>
          <button
            onClick={next}
            className="mt-8 w-full rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow"
          >
            Next prompt →
          </button>
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        <h2 className="text-2xl font-extrabold">How to play Most Likely To</h2>
        <p className="mt-4 text-foreground/85">
          Gather two or more people around one screen. Read the prompt out loud, count to three, and everyone
          points at the person they think fits. Whoever gets the most fingers explains themselves. That&apos;s the
          whole game — and it&apos;s the reason it never stops being funny.
        </p>
        <h2 className="mt-8 text-2xl font-extrabold">Works anywhere</h2>
        <p className="mt-4 text-foreground/85">
          No cards, no app, no signup. Road trips, dinner tables, waiting rooms, video calls — just pass the phone
          and keep tapping.
        </p>
        <p className="mt-4 text-foreground/85">
          Try{" "}
          <a href="/games/paranoia-questions" className="text-primary underline">
            Paranoia Questions
          </a>{" "}
          or{" "}
          <a href="/games/this-or-that" className="text-primary underline">
            This or That
          </a>{" "}
          next.
        </p>
      </section>

      <MoreGames slug="most-likely-to" />
    </PageShell>
  );
}
