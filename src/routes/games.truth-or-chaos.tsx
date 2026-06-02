import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { TRUTHS, DARES, type ChaosLevel } from "@/data/prompts";

const LEVELS: ChaosLevel[] = ["mild", "spicy", "unhinged"];

export const Route = createFileRoute("/games/truth-or-chaos")({
  head: () => ({
    meta: [
      { title: "Truth or Chaos — Online Truth or Dare Generator | OMG Games" },
      { name: "description", content: "A random truth or dare generator with three chaos levels. Pass-and-play with friends, in a browser tab. Free, no signup." },
      { property: "og:title", content: "Truth or Chaos — Online Truth or Dare" },
      { property: "og:description", content: "Random truth or dare prompts. Mild, spicy, or unhinged. Pass-and-play." },
      { property: "og:url", content: "/games/truth-or-chaos" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/games/truth-or-chaos" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Game",
        name: "Truth or Chaos",
        genre: "Party",
        gamePlatform: "Web Browser",
      }),
    }],
  }),
  component: TOC,
});

function TOC() {
  const [level, setLevel] = useState<ChaosLevel>("spicy");
  const [pick, setPick] = useState<{ kind: "truth" | "dare"; text: string } | null>(null);

  function roll(kind: "truth" | "dare") {
    const list = kind === "truth" ? TRUTHS[level] : DARES[level];
    setPick({ kind, text: list[Math.floor(Math.random() * list.length)] });
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-4 pt-12">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Multiplayer · pass &amp; play</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">Truth or <span className="text-gradient-chaos">Chaos</span></h1>
        <p className="mt-3 text-muted-foreground">Pass the phone. Pick truth or dare. Pick your chaos level.</p>

        <div className="mt-6 flex flex-wrap gap-2">
          {LEVELS.map((l) => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold capitalize ${
                level === l ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10">
        <div className="rounded-3xl border border-border bg-card p-6 shadow-glow">
          {pick ? (
            <>
              <div className="text-xs font-bold uppercase tracking-wider text-primary">{pick.kind}</div>
              <p className="mt-3 text-2xl font-bold leading-snug">{pick.text}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button onClick={() => roll("truth")} className="rounded-xl bg-electric px-5 py-2.5 font-bold text-electric-foreground">
                  New truth
                </button>
                <button onClick={() => roll("dare")} className="rounded-xl bg-gradient-chaos px-5 py-2.5 font-bold text-primary-foreground shadow-glow">
                  New dare
                </button>
                <button onClick={() => setPick(null)} className="rounded-xl border border-border bg-secondary px-5 py-2.5 font-bold">
                  Pass phone
                </button>
              </div>
            </>
          ) : (
            <div className="text-center">
              <p className="text-lg text-muted-foreground">Hand the phone to the next player.</p>
              <div className="mt-6 flex justify-center gap-3">
                <button onClick={() => roll("truth")} className="rounded-xl bg-electric px-6 py-3 font-bold text-electric-foreground">
                  Truth
                </button>
                <button onClick={() => roll("dare")} className="rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow">
                  Dare
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10">
        <h2 className="text-2xl font-extrabold">An online truth or dare that doesn't suck</h2>
        <div className="mt-4 space-y-4 text-foreground/85">
          <p>
            Most online truth-or-dare generators are either way too tame ("what's your favourite colour?") or instantly
            cross the line. Truth or Chaos splits the difference with three explicit chaos levels — <strong>mild</strong>,
            <strong> spicy</strong>, and <strong>unhinged</strong> — so you can pick the energy of the room before you start.
          </p>
          <p>
            It's designed for pass-and-play: one phone, a circle of friends, and a "Pass phone" button so nobody has
            to type. Pair it with <a href="/games/would-you-rather" className="text-primary underline">Would You Rather Infinite</a> for
            full chaotic-evening mode, or wind the night down with <a href="/games/ai-game-master" className="text-primary underline">AI Game Master</a>.
          </p>
        </div>
      </section>

      <MoreGames slug="truth-or-chaos" />
    </PageShell>
  );
}
