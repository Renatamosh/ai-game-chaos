import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { GameHeading, PageBody } from "@/components/PageContent";
import type { NHIEPrompt } from "@/data/extra-games";
import { bankItems } from "@/lib/question-banks";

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

function pickPrompt(prompts: NHIEPrompt[], spice: number, exclude?: string) {
  const level = prompts.filter((p) => p.spice === spice);
  const all = level.length ? level : prompts;
  const fresh = all.filter((p) => p.text !== exclude);
  const pool = fresh.length ? fresh : all;
  return pool[Math.floor(Math.random() * pool.length)];
}

function Page() {
  const { page, questions } = Route.useLoaderData();
  const NHIE_PROMPTS = useMemo(() => bankItems<NHIEPrompt>("never-have-i-ever", "statement", questions), [questions]);
  const [spice, setSpice] = useState<1 | 2 | 3>(1);
  const [prompt, setPrompt] = useState(() => pickPrompt(NHIE_PROMPTS, 1));
  const [fingers, setFingers] = useState(10);

  const shown = useMemo(() => prompt, [prompt]);

  function next() {
    setPrompt(pickPrompt(NHIE_PROMPTS, spice, prompt.text));
  }

  function guilty() {
    setFingers((f) => Math.max(0, f - 1));
    next();
  }

  function changeSpice(s: 1 | 2 | 3) {
    setSpice(s);
    setPrompt(pickPrompt(NHIE_PROMPTS, s));
  }

  function reset() {
    setFingers(10);
    setPrompt(pickPrompt(NHIE_PROMPTS, spice));
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <GameHeading content={page} />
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

      <PageBody content={page} width="max-w-2xl" />

      <MoreGames slug="never-have-i-ever" />
    </PageShell>
  );
}
