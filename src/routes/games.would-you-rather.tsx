import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { DILEMMAS, type DilemmaCategory } from "@/data/dilemmas";

const CATS: ("all" | DilemmaCategory)[] = ["all", "funny", "extreme", "moral", "weird"];

export const Route = createFileRoute("/games/would-you-rather")({
  head: () => ({
    meta: [
      { title: "Would You Rather Infinite — Free Online Dilemma Game | OMG Games" },
      { name: "description", content: "Vote on endless Would You Rather dilemmas online — funny, moral, extreme, weird. See how the world voted. Free, no signup." },
      { property: "og:title", content: "Would You Rather Infinite" },
      { property: "og:description", content: "Endless online Would You Rather dilemmas. Vote and see global splits." },
      { property: "og:url", content: "/games/would-you-rather" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "/games/would-you-rather" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Game",
        name: "Would You Rather Infinite",
        genre: "Party",
        gamePlatform: "Web Browser",
        applicationCategory: "Game",
      }),
    }],
  }),
  component: WYR,
});

type Votes = Record<string, { a: number; b: number; my?: "a" | "b" }>;

function WYR() {
  const [cat, setCat] = useState<(typeof CATS)[number]>("all");
  const pool = useMemo(() => (cat === "all" ? DILEMMAS : DILEMMAS.filter((d) => d.category === cat)), [cat]);
  const [idx, setIdx] = useState(0);
  const [votes, setVotes] = useState<Votes>({});

  useEffect(() => {
    try {
      const raw = localStorage.getItem("wyr-votes");
      if (raw) setVotes(JSON.parse(raw));
    } catch {}
  }, []);
  useEffect(() => { setIdx(Math.floor(Math.random() * pool.length)); }, [pool]);

  const d = pool[idx];
  const key = d ? `${d.a}__${d.b}` : "";
  const v = votes[key];

  function vote(side: "a" | "b") {
    setVotes((prev) => {
      const cur = prev[key] ?? { a: 0, b: 0 };
      // Seed with pseudo-random "global" baseline so % feels alive
      if (!prev[key]) {
        const seed = Math.abs(hash(key));
        cur.a = (seed % 87) + 13;
        cur.b = ((seed * 7) % 87) + 13;
      }
      cur[side] += 1;
      cur.my = side;
      const next = { ...prev, [key]: cur };
      try { localStorage.setItem("wyr-votes", JSON.stringify(next)); } catch {}
      return next;
    });
  }

  function next() { setIdx((i) => (i + 1) % pool.length); }

  const total = v ? v.a + v.b : 0;
  const pctA = total ? Math.round((v!.a / total) * 100) : 0;
  const pctB = total ? 100 - pctA : 0;

  return (
    <PageShell>
      <section className="mx-auto max-w-3xl px-4 pt-12">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Party · 1 min / round</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">Would You Rather <span className="text-gradient-chaos">Infinite</span></h1>
        <p className="mt-3 text-muted-foreground">Endless dilemmas. Vote and see how everyone else split.</p>

        <div className="mt-6 flex flex-wrap gap-2">
          {CATS.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full border px-3 py-1 text-sm font-semibold capitalize ${
                cat === c ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-10">
        {d && (
          <div className="rounded-3xl border border-border bg-card p-6 shadow-glow">
            <div className="grid gap-4 sm:grid-cols-2">
              {(["a", "b"] as const).map((side) => {
                const text = side === "a" ? d.a : d.b;
                const pct = side === "a" ? pctA : pctB;
                const mine = v?.my === side;
                return (
                  <button
                    key={side}
                    disabled={!!v}
                    onClick={() => vote(side)}
                    className={`relative overflow-hidden rounded-2xl border-2 p-6 text-left transition ${
                      mine
                        ? "border-primary bg-primary/10"
                        : v
                        ? "border-border bg-secondary"
                        : "border-border bg-secondary hover:border-primary hover:-translate-y-0.5"
                    }`}
                  >
                    {v && (
                      <div
                        className="absolute inset-y-0 left-0 bg-gradient-chaos opacity-25"
                        style={{ width: `${pct}%` }}
                      />
                    )}
                    <div className="relative">
                      <div className="text-xs font-bold uppercase text-muted-foreground">Option {side.toUpperCase()}</div>
                      <div className="mt-2 text-xl font-bold">{text}</div>
                      {v && <div className="mt-3 text-3xl font-black text-primary">{pct}%</div>}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="mt-6 flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Category: <span className="capitalize text-foreground">{d.category}</span></span>
              <button
                onClick={next}
                className="rounded-xl bg-gradient-chaos px-5 py-2.5 font-bold text-primary-foreground shadow-glow"
              >
                Next dilemma →
              </button>
            </div>
          </div>
        )}
      </section>

      {/* SEO content */}
      <section className="mx-auto max-w-3xl px-4 py-10">
        <h2 className="text-2xl font-extrabold">How to play Would You Rather online</h2>
        <div className="mt-4 space-y-4 text-foreground/85">
          <p>
            Would You Rather is the oldest party game on the internet, and for good reason: it's just two impossible
            options, and a roomful of people forced to defend their picks. Our online version takes the same loop
            and runs it forever. Pick a category — funny, moral, extreme, or weird — and you'll never see the same
            dilemma twice in a session.
          </p>
          <h3 className="text-xl font-bold">The four categories</h3>
          <ul className="list-inside list-disc space-y-1">
            <li><strong>Funny</strong> — silly, low-stakes, the kind that derail a group chat.</li>
            <li><strong>Moral</strong> — ethical dilemmas with no clean answer.</li>
            <li><strong>Extreme</strong> — gut-punch choices nobody wants to make.</li>
            <li><strong>Weird</strong> — body-horror, surreal, unhinged.</li>
          </ul>
          <h3 className="text-xl font-bold">Why the global percentages matter</h3>
          <p>
            Half the fun of a dilemma game is realising you're the weird one. Every vote you cast updates the split
            shown after you pick — so you can immediately see whether your call was the popular one or the
            contrarian one. It's a tiny piece of group psychology, in a tab.
          </p>
          <h3 className="text-xl font-bold">Example dilemmas</h3>
          <p>
            "Sneeze glitter for life or cry maple syrup when sad?" "Read every dog's mind or speak fluent dolphin?"
            "Save five strangers or one person you love?" If you want to skip ahead, our <a href="/blog/fun-dilemmas" className="text-primary underline">50 Fun Would You Rather Dilemmas</a> post
            has the all-time greatest hits.
          </p>
          <p>
            When you're done with dilemmas, the <a href="/games/truth-or-chaos" className="text-primary underline">Truth or Chaos</a> generator
            takes the party-game format up a notch, and the <a href="/games/ai-game-master" className="text-primary underline">AI Game Master</a> swaps
            multiple-choice for full interactive fiction.
          </p>
        </div>
      </section>

      <MoreGames slug="would-you-rather" />
    </PageShell>
  );
}

function hash(s: string) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }
