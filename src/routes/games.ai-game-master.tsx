import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { gmTurn } from "@/lib/api/game-master.functions";

const SCENARIOS = [
  { id: "zombie", label: "Zombie Apocalypse", emoji: "🧟", blurb: "A city overrun. You have 3 days of supplies and a strange ham radio signal." },
  { id: "office", label: "Office Drama", emoji: "💼", blurb: "Monday. The Slack is on fire. HR called you in. Something about the printer." },
  { id: "space", label: "Deep-Space Mission", emoji: "🚀", blurb: "Three months from Earth. The AI just asked you a question it shouldn't know how to ask." },
] as const;

export const Route = createFileRoute("/games/ai-game-master")({
  head: () => ({
    meta: [
      { title: "AI Game Master — Interactive AI Story Game | OMG Games" },
      { name: "description", content: "Play an AI-narrated text adventure online. Pick a scenario, make choices, and watch the AI write your story turn by turn." },
      { property: "og:title", content: "AI Game Master — Interactive AI Story Game" },
      { property: "og:description", content: "An AI-narrated text adventure. Pick a scenario, choose your actions, get a unique story every time." },
      { property: "og:url", content: "/games/ai-game-master" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/games/ai-game-master" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Game",
        name: "AI Game Master",
        genre: "Interactive Fiction",
        gamePlatform: "Web Browser",
      }),
    }],
  }),
  component: GM,
  errorComponent: ({ error }) => (
    <PageShell>
      <div className="mx-auto max-w-xl p-12 text-center">
        <h1 className="text-2xl font-bold">Something broke</h1>
        <p className="mt-2 text-muted-foreground">{error.message}</p>
      </div>
    </PageShell>
  ),
});

interface Turn { narration: string; choices: string[]; choiceMade?: string }

function GM() {
  const [scenario, setScenario] = useState<typeof SCENARIOS[number] | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const m = useMutation({
    mutationFn: (input: { scenario: string; history: { narration: string; choice: string }[]; choice?: string }) =>
      gmTurn({ data: input }),
  });

  async function start(s: typeof SCENARIOS[number]) {
    setScenario(s);
    setTurns([]);
    const res = await m.mutateAsync({ scenario: s.label, history: [] });
    setTurns([{ narration: res.narration, choices: res.choices }]);
  }

  async function choose(choice: string) {
    if (!scenario) return;
    const updated = [...turns];
    updated[updated.length - 1] = { ...updated[updated.length - 1], choiceMade: choice };
    setTurns(updated);
    const history = updated
      .filter((t) => t.choiceMade)
      .map((t) => ({ narration: t.narration, choice: t.choiceMade! }));
    const res = await m.mutateAsync({ scenario: scenario.label, history, choice });
    setTurns([...updated, { narration: res.narration, choices: res.choices }]);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-4 pt-12">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">AI · 5–10 min</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">AI <span className="text-gradient-chaos">Game Master</span></h1>
        <p className="mt-3 text-muted-foreground">Pick a scenario. The AI writes the story. Your choices shape it.</p>
      </section>

      {!scenario ? (
        <section className="mx-auto max-w-3xl px-4 py-10">
          <div className="grid gap-4 sm:grid-cols-3">
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                onClick={() => start(s)}
                className="card-tilt rounded-2xl border border-border bg-card p-6 text-left"
              >
                <div className="text-4xl">{s.emoji}</div>
                <div className="mt-3 text-lg font-bold">{s.label}</div>
                <p className="mt-1 text-sm text-muted-foreground">{s.blurb}</p>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <section className="mx-auto max-w-3xl px-4 py-10">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-sm text-muted-foreground">Scenario: <span className="font-semibold text-foreground">{scenario.label}</span></div>
            <button onClick={() => setScenario(null)} className="text-sm text-primary hover:underline">← New scenario</button>
          </div>
          <div className="space-y-4">
            {turns.map((t, i) => (
              <div key={i} className="rounded-2xl border border-border bg-card p-5">
                <p className="whitespace-pre-wrap leading-relaxed">{t.narration}</p>
                {t.choiceMade ? (
                  <div className="mt-3 text-sm text-primary">→ You chose: <span className="font-semibold">{t.choiceMade}</span></div>
                ) : (
                  <div className="mt-4 grid gap-2">
                    {t.choices.map((c, j) => (
                      <button
                        key={j}
                        onClick={() => choose(c)}
                        disabled={m.isPending}
                        className="rounded-xl border border-border bg-secondary px-4 py-3 text-left font-medium hover:border-primary hover:bg-primary/10 disabled:opacity-50"
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {m.isPending && (
              <div className="rounded-2xl border border-border bg-card p-5 text-muted-foreground">
                <span className="inline-block animate-pulse">The AI is writing…</span>
              </div>
            )}
            {m.isError && (
              <div className="rounded-2xl border border-destructive bg-destructive/10 p-5 text-sm">
                The AI hit a snag: {(m.error as Error).message}
              </div>
            )}
          </div>
        </section>
      )}

      {/* SEO content */}
      <section className="mx-auto max-w-3xl px-4 py-10">
        <h2 className="text-2xl font-extrabold">An AI text adventure that actually adapts to you</h2>
        <div className="mt-4 space-y-4 text-foreground/85">
          <p>
            Interactive fiction has been around since the 70s — Zork, Choose Your Own Adventure books, the whole
            text-adventure renaissance of the 2010s. What's new in 2026 is that the story doesn't have to be written
            ahead of time. AI Game Master uses a large language model to narrate a fresh story every session, then
            offers you three choices at every branching point.
          </p>
          <h3 className="text-xl font-bold">The three opening scenarios</h3>
          <ul className="list-inside list-disc space-y-1">
            <li><strong>Zombie Apocalypse</strong> — classic survival horror.</li>
            <li><strong>Office Drama</strong> — corporate satire dialled up.</li>
            <li><strong>Deep-Space Mission</strong> — slow-burn sci-fi.</li>
          </ul>
          <p>
            Every choice you make is sent back to the AI as context for the next chapter, so your story is genuinely
            yours — not a path through a pre-written decision tree. If you like this format, our <a href="/blog/ai-entertainment-future" className="text-primary underline">post on the future of AI entertainment</a> goes
            deeper on why this matters.
          </p>
        </div>
      </section>

      <MoreGames slug="ai-game-master" />
    </PageShell>
  );
}
