import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useMemo, useState } from "react";
import { GameLayout } from "@/components/site/GameLayout";
import type { KmkRound } from "@/data/seo-games";
import { bankItems, nextIndex } from "@/lib/question-banks";

export const Route = createFileRoute("/games/kiss-marry-kill")({
  loader: () => loadGamePage("kiss-marry-kill"),
  head: gameHead("kiss-marry-kill", {
    title: "Kiss Marry Kill Game — Free Online Generator | OMG Games",
    description:
      "Play the kiss marry kill game online free. Random trios of everyday things — assign all three roles and move on.",
  }),
  component: Page,
});

const ROLES = ["Kiss", "Marry", "Kill"] as const;
type Role = (typeof ROLES)[number];

function Page() {
  const data = Route.useLoaderData();
  const { questions } = data;
  const KMK_ROUNDS = useMemo(
    () => bankItems<KmkRound>("kiss-marry-kill", "trio", questions),
    [questions],
  );
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * KMK_ROUNDS.length));
  const [picks, setPicks] = useState<Record<string, Role>>({});
  const round = KMK_ROUNDS[idx];
  const usedRoles = Object.values(picks);
  const done = usedRoles.length === 3;

  function assign(item: string, role: Role) {
    if (picks[item] || usedRoles.includes(role)) return;
    setPicks((p) => ({ ...p, [item]: role }));
  }

  function next() {
    setIdx(nextIndex(idx, KMK_ROUNDS.length));
    setPicks({});
  }

  return (
    <GameLayout slug="kiss-marry-kill" data={data} status={<>Theme: {round.theme}.</>}>
      <div className="mt-5 first:mt-0">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-glow">
          <div className="space-y-4">
            {round.items.map((item) => (
              <div key={item} className="rounded-2xl bg-secondary/50 p-4">
                <p className="text-xl font-extrabold">{item}</p>
                <div className="mt-3 flex gap-2">
                  {ROLES.map((r) => {
                    const active = picks[item] === r;
                    const taken = usedRoles.includes(r) && !active;
                    return (
                      <button
                        key={r}
                        disabled={taken || Boolean(picks[item])}
                        onClick={() => assign(item, r)}
                        className={`flex-1 rounded-xl px-3 py-2 text-sm font-bold transition ${
                          active
                            ? "bg-acid text-acid-foreground shadow-acid"
                            : taken
                              ? "bg-muted text-muted-foreground opacity-50"
                              : "bg-background hover:bg-background/70"
                        }`}
                      >
                        {r}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {done && (
            <button
              onClick={next}
              className="mt-6 w-full rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow"
            >
              Next trio →
            </button>
          )}
        </div>
      </div>
    </GameLayout>
  );
}
