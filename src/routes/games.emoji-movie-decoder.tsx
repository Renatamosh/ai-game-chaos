import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { EMOJI_PUZZLES } from "@/data/extra-games";

export const Route = createFileRoute("/games/emoji-movie-decoder")({
  head: () => ({
    meta: [
      { title: "Emoji Movie Decoder — Guess the Movie From Emoji | OMG Games" },
      { name: "description", content: "Free emoji movie quiz. Decode 10 emoji puzzles into the movie they represent. Multiple choice, streaks, no signup." },
      { property: "og:title", content: "Emoji Movie Decoder" },
      { property: "og:description", content: "Guess the movie from the emoji. 10 rounds. Free." },
      { property: "og:url", content: "/games/emoji-movie-decoder" },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/games/emoji-movie-decoder" }],
    scripts: [{
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Game",
        name: "Emoji Movie Decoder",
        genre: "Brain",
        gamePlatform: "Web Browser",
      }),
    }],
  }),
  component: Page,
});

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function Page() {
  const deck = useMemo(() => shuffle(EMOJI_PUZZLES).slice(0, 10), []);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const card = deck[i];
  const done = i >= deck.length;
  const options = useMemo(() => (card ? shuffle(card.options) : []), [card]);

  // best score in localStorage
  const [best, setBest] = useState(0);
  useEffect(() => {
    try { setBest(Number(localStorage.getItem("emoji-best") || "0")); } catch {}
  }, []);
  useEffect(() => {
    if (done) {
      try {
        const prev = Number(localStorage.getItem("emoji-best") || "0");
        if (score > prev) { localStorage.setItem("emoji-best", String(score)); setBest(score); }
      } catch {}
    }
  }, [done, score]);

  function pick(opt: string) {
    if (picked) return;
    setPicked(opt);
    if (opt === card.answer) setScore((s) => s + 1);
    setTimeout(() => { setPicked(null); setI((x) => x + 1); }, 900);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">Brain · 3 min</p>
        <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
          Emoji Movie <span className="text-gradient-chaos">Decoder</span> 🎬
        </h1>
        <p className="mt-3 text-muted-foreground">
          We give you the emoji. You give us the movie. 10 rounds. Best score saved to your device.
        </p>
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        {!done && card ? (
          <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-glow">
            <div className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Round {i + 1} / {deck.length} · Score {score}
            </div>
            <p className="my-6 text-6xl leading-tight">{card.emoji}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {options.map((opt) => {
                const isCorrect = picked && opt === card.answer;
                const isWrong = picked === opt && opt !== card.answer;
                return (
                  <button
                    key={opt}
                    onClick={() => pick(opt)}
                    className={`rounded-xl border px-4 py-3 text-left font-semibold transition ${
                      isCorrect ? "border-acid bg-acid text-acid-foreground" :
                      isWrong ? "border-destructive bg-destructive text-destructive-foreground" :
                      "border-border bg-secondary hover:border-primary"
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-glow">
            <p className="text-sm uppercase tracking-wider text-muted-foreground">Final score</p>
            <p className="mt-2 text-6xl font-extrabold text-gradient-chaos">{score} / {deck.length}</p>
            <p className="mt-3 text-muted-foreground">Best ever on this device: {best}</p>
            <button onClick={() => location.reload()} className="mt-6 rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow">
              Play again
            </button>
          </div>
        )}
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        <h2 className="text-2xl font-extrabold">Guess the movie from emojis — instantly</h2>
        <p className="mt-4 text-foreground/85">
          Emoji movie quizzes are a tradition at this point, but most of them are 200 questions long and behind
          a paywall. Ours is 10 rounds, multiple choice, and you can play it on a coffee break. Try beating your
          own high score, or pass the phone and turn it into a quiz night.
        </p>
        <p className="mt-4 text-foreground/85">
          Brain warm? Sharpen up on <a href="/games/daily-challenge" className="text-primary underline">Daily Challenge Arena</a> or
          fire up <a href="/games/ai-game-master" className="text-primary underline">AI Game Master</a>.
        </p>
      </section>

      <MoreGames slug="emoji-movie-decoder" />
    </PageShell>
  );
}
