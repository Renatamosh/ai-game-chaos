import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { GameCard } from "@/components/GameCard";
import { GAMES } from "@/data/games";

const CATEGORIES = ["All", "Party", "AI", "Brain", "Multiplayer"] as const;

export const Route = createFileRoute("/games/")({
  head: () => ({
    meta: [
      { title: "All Games — Free Online Browser Games | OMG Games" },
      { name: "description", content: "Browse every OMG Games title — party games, AI adventures, brain teasers, and multiplayer chaos. All free, all in your browser." },
      { property: "og:title", content: "All Games — OMG Games" },
      { property: "og:description", content: "Every OMG Games title. Free. In your browser." },
      { property: "og:url", content: "/games" },
    ],
    links: [{ rel: "canonical", href: "/games" }],
  }),
  component: GamesIndex,
});

function GamesIndex() {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>("All");
  const filtered = useMemo(
    () => (cat === "All" ? GAMES : GAMES.filter((g) => g.category === cat)),
    [cat],
  );
  return (
    <PageShell>
      <section className="mx-auto max-w-6xl px-4 pt-16">
        <h1 className="text-4xl font-extrabold sm:text-5xl">All <span className="text-gradient-chaos">OMG</span> Games</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Every game on the platform — small, fast, designed to send to a friend. Filter by what kind of chaos you want.
        </p>
        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                cat === c
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:border-primary/50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((g) => <GameCard key={g.slug} game={g} />)}
        </div>
      </section>
    </PageShell>
  );
}
