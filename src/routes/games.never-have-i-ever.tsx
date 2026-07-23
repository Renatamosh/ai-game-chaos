import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { NHIE_PROMPTS } from "@/data/extra-games";

export const Route = createFileRoute("/games/never-have-i-ever")({
  loader: () => loadGamePage("never-have-i-ever"),
  head: gameHead("never-have-i-ever", {
    title: "Never Have I Ever Online — Free Generator | OMG Games",
    description:
      "Play Never Have I Ever online free. Mild, spicy, and unhinged rounds — endless prompts, no signup.",
  }),
  component: Page,
});

const SPICE_LABEL: Record<number, string> = { 1: "Mild", 2: "Spicy", 3: "Unhinged" };

function pickPrompt(spice: number, exclude?: string) {
  const pool = NHIE_PROMPTS.filter((p) => p.spice === spice && p.text !== exclude);
  return pool[Math.floor(Math.random() * pool.length)];
}

function Page() {
  const [spice, setSpice] = useState<1 | 2 | 3>(1);
  const [prompt, setPrompt] = useState(() => pickPrompt(1));
  const [fingers, setFingers] = useState(10);

  const shown = useMemo(() => prompt, [prompt]);

  function next() {
    setPrompt(pickPrompt(spice, prompt.text));
  }

  function guilty() {
    setFingers((f) => Math.max(0, f - 1));
    next();
  }

  function changeSpice(s: 1 | 2 | 3) {
    setSpice(s);
    setPrompt(pickPrompt(s));
  }

  function reset() {
    setFingers(10);
    setPrompt(pickPrompt(spice));
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Party · Group</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
          Never Have I <span className="text-gradient-chaos">Ever</span> 🖐️
        </h1>
        <p className="mt-3 text-muted-foreground">
          Ten fingers up. Drop one when it's true. Last hand standing wins — or loses, depending on the round.
        </p>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-6">
        <div className="flex flex-wrap gap-2">
          {([1, 2, 3] as const).map((s) => (
            <button
              key={s}
              onClick={() => changeSpice(s)}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${
                spice === s
                  ? "bg-primary text-primary-foreground shadow-glow"
                  : "border border-border bg-card hover:border-primary/50"
              }`}
            >
              {SPICE_LABEL[s]}
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 pb-8">
        <div className="rounded-3xl border border-border bg-card p-8 shadow-glow">
          <p className="text-2xl font-bold leading-snug">"{shown.text}"</p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              onClick={guilty}
              className="rounded-xl bg-destructive px-6 py-4 font-extrabold text-destructive-foreground"
            >
              👇 Guilty (–1 finger)
            </button>
            <button
              onClick={next}
              className="rounded-xl bg-acid px-6 py-4 font-extrabold text-acid-foreground shadow-acid"
            >
              😇 Never (next)
            </button>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between rounded-2xl border border-border bg-card px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase text-muted-foreground">Fingers left</p>
            <p className="text-3xl font-extrabold">{fingers} / 10</p>
          </div>
          {fingers === 0 ? (
            <button
              onClick={reset}
              className="rounded-xl bg-gradient-chaos px-4 py-2 font-bold text-primary-foreground shadow-glow"
            >
              You're out — reset
            </button>
          ) : (
            <button
              onClick={reset}
              className="rounded-xl border border-border px-4 py-2 text-sm font-semibold hover:border-primary/50"
            >
              Reset
            </button>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        <h2 className="text-2xl font-extrabold">Never Have I Ever, the online version</h2>
        <p className="mt-4 text-foreground/85">
          The classic party game — with a spice dial. Start on Mild for family game night, jump to Unhinged when the
          group chat is unsupervised. No signup, no download, works on any browser.
        </p>
        <p className="mt-4 text-foreground/85">
          For more group chaos, try{" "}
          <a href="/games/truth-or-chaos" className="text-primary underline">
            Truth or Chaos
          </a>{" "}
          or{" "}
          <a href="/games/would-you-rather" className="text-primary underline">
            Would You Rather Infinite
          </a>
          .
        </p>
      </section>

      <MoreGames slug="never-have-i-ever" />
    </PageShell>
  );
}
