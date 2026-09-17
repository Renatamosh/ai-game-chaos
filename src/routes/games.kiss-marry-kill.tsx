import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { KMK_ROUNDS } from "@/data/seo-games";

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
    let n = idx;
    while (n === idx) n = Math.floor(Math.random() * KMK_ROUNDS.length);
    setIdx(n);
    setPicks({});
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Party · Snap decisions</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
          Kiss, Marry, <span className="text-gradient-chaos">Kill</span> 💋
        </h1>
        <p className="mt-3 text-muted-foreground">
          Three things. Three roles. No skipping. Theme: {round.theme}.
        </p>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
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
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        <h2 className="text-2xl font-extrabold">How the kiss marry kill game works</h2>
        <p className="mt-4 text-foreground/85">
          You get three options and three roles: kiss, marry, kill. Every option must get exactly one role, so
          there&apos;s no dodging the awkward one. Our version uses everyday things — chores, snacks, weather,
          commutes — which somehow makes the arguments longer, not shorter.
        </p>
        <h2 className="mt-8 text-2xl font-extrabold">Play solo or with friends</h2>
        <p className="mt-4 text-foreground/85">
          Alone it&apos;s a fast decision drill. In a group, everyone locks in an answer before you reveal — then
          defend your choices.
        </p>
        <p className="mt-4 text-foreground/85">
          Also try{" "}
          <a href="/games/would-you-rather" className="text-primary underline">
            Would You Rather
          </a>{" "}
          and{" "}
          <a href="/games/red-flag-green-flag" className="text-primary underline">
            Red Flag or Green Flag
          </a>
          .
        </p>
      </section>

      <MoreGames slug="kiss-marry-kill" />
    </PageShell>
  );
}
