import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { GameHeading, PageBody } from "@/components/PageContent";
import type { Dilemma, DilemmaCategory } from "@/data/dilemmas";
import { bankItems } from "@/lib/question-banks";

const CATS: ("all" | DilemmaCategory)[] = ["all", "funny", "extreme", "moral", "weird"];

export const Route = createFileRoute("/games/would-you-rather")({
  loader: () => loadGamePage("would-you-rather"),
  head: gameHead("would-you-rather", { title: 'Would You Rather Infinite — Free Game | OMG Games', description: 'Vote on endless Would You Rather dilemmas online — funny, moral, extreme and weird — and see how the world split. Free, no signup, plays instantly.' }),
  component: WYR,
});

type Votes = Record<string, { a: number; b: number; my?: "a" | "b" }>;

function WYR() {
  const { page, questions } = Route.useLoaderData();
  const DILEMMAS = useMemo(() => bankItems<Dilemma>("would-you-rather", "dilemma", questions), [questions]);
  const [cat, setCat] = useState<(typeof CATS)[number]>("all");
  const pool = useMemo(() => (cat === "all" ? DILEMMAS : DILEMMAS.filter((d) => d.category === cat)), [cat, DILEMMAS]);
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
        <GameHeading content={page} />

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
        {!d && <p className="text-center text-muted-foreground">No dilemmas in this category yet.</p>}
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

      <PageBody content={page} />

      <MoreGames slug="would-you-rather" />
    </PageShell>
  );
}

function hash(s: string) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }
