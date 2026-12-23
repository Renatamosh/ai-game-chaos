import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { GameHeading, PageBody } from "@/components/PageContent";
import { bankItems, type Scenario } from "@/lib/question-banks";
import { gmTurn } from "@/lib/api/game-master.functions";

export const Route = createFileRoute("/games/ai-game-master")({
  loader: () => loadGamePage("ai-game-master"),
  head: gameHead("ai-game-master", { title: 'AI Game Master — AI Story Game | OMG Games', description: 'Play a free AI-narrated text adventure online. Pick a scenario — zombie apocalypse, office drama, space mission — and shape the story turn by turn.' }),
  component: GM,
  errorComponent: ({ error }) => (
    <PageShell>
      <div className="mx-auto max-w-xl p-12 text-center">
        <h1 className="text-2xl font-bold">Something broke</h1>
        <p className="mt-2 text-muted-foreground">{error instanceof Error ? error.message : "Something went wrong."}</p>
      </div>
    </PageShell>
  ),
});

interface Turn { narration: string; choices: string[]; choiceMade?: string }

function GM() {
  const { page, questions } = Route.useLoaderData();
  const scenarios = bankItems<Scenario>("ai-game-master", "scenario", questions);
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const m = useMutation({
    mutationFn: (input: { scenario: string; history: { narration: string; choice: string }[]; choice?: string }) =>
      gmTurn({ data: input }),
  });

  async function start(s: Scenario) {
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
        <GameHeading content={page} />
      </section>

      {!scenario ? (
        <section className="mx-auto max-w-3xl px-4 py-10">
          <div className="grid gap-4 sm:grid-cols-3">
            {scenarios.map((s) => (
              <button
                key={s.label}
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

      <PageBody content={page} />

      <MoreGames slug="ai-game-master" />
    </PageShell>
  );
}
