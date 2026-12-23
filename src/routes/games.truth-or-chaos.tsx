import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useState } from "react";
import { GameLayout } from "@/components/site/GameLayout";
import { bankItems, type TruthOrDare } from "@/lib/question-banks";

type ChaosLevel = TruthOrDare["level"];
const LEVELS: ChaosLevel[] = ["mild", "spicy", "unhinged"];

export const Route = createFileRoute("/games/truth-or-chaos")({
  loader: () => loadGamePage("truth-or-chaos"),
  head: gameHead("truth-or-chaos", {
    title: "Truth or Chaos — Online Truth or Dare Generator | OMG Games",
    description: "A random truth or dare generator with three chaos levels.",
  }),
  component: TOC,
});

function TOC() {
  const data = Route.useLoaderData();
  const { questions } = data;
  const prompts = bankItems<TruthOrDare>("truth-or-chaos", "prompt", questions);
  const [level, setLevel] = useState<ChaosLevel>("spicy");
  const [pick, setPick] = useState<{ kind: "truth" | "dare"; text: string } | null>(null);

  function roll(kind: "truth" | "dare") {
    const all = prompts.filter((p) => p.kind === kind);
    const list = all.filter((p) => p.level === level);
    const pool = list.length ? list : all;
    if (pool.length) setPick({ kind, text: pool[Math.floor(Math.random() * pool.length)].text });
  }

  return (
    <GameLayout slug="truth-or-chaos" data={data}>
      <div className="mt-6 flex flex-wrap gap-2">
        {LEVELS.map((l) => (
          <button
            key={l}
            onClick={() => setLevel(l)}
            className={`rounded-full border px-4 py-1.5 text-sm font-semibold capitalize ${
              level === l
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:border-primary/50"
            }`}
          >
            {l}
          </button>
        ))}
      </div>
      <div className="mt-5 first:mt-0">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-glow">
          {pick ? (
            <>
              <div className="text-xs font-bold uppercase tracking-wider text-primary">
                {pick.kind}
              </div>
              <p className="mt-3 text-2xl font-bold leading-snug">{pick.text}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => roll("truth")}
                  className="rounded-xl bg-electric px-5 py-2.5 font-bold text-electric-foreground"
                >
                  New truth
                </button>
                <button
                  onClick={() => roll("dare")}
                  className="rounded-xl bg-gradient-chaos px-5 py-2.5 font-bold text-primary-foreground shadow-glow"
                >
                  New dare
                </button>
                <button
                  onClick={() => setPick(null)}
                  className="rounded-xl border border-border bg-secondary px-5 py-2.5 font-bold"
                >
                  Pass phone
                </button>
              </div>
            </>
          ) : (
            <div className="text-center">
              <p className="text-lg text-muted-foreground">Hand the phone to the next player.</p>
              <div className="mt-6 flex justify-center gap-3">
                <button
                  onClick={() => roll("truth")}
                  className="rounded-xl bg-electric px-6 py-3 font-bold text-electric-foreground"
                >
                  Truth
                </button>
                <button
                  onClick={() => roll("dare")}
                  className="rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow"
                >
                  Dare
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </GameLayout>
  );
}
