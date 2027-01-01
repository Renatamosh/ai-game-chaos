import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { GameLayout } from "@/components/site/GameLayout";
import { gameHead, loadGamePage } from "@/lib/game-page-loader";
import { bankItems } from "@/lib/question-banks";
import { shuffled } from "@/lib/utils";

const ROUND = 10;

export const Route = createFileRoute("/games/word-scramble")({
  loader: () => loadGamePage("word-scramble"),
  head: gameHead("word-scramble", {
    title: "Word Scramble Game — Unscramble Words Online | OMG Games",
    description:
      "Play a free word scramble game online: ten jumbled words, one minute of thinking. Unscramble the letters, use a hint when stuck and beat your score.",
  }),
  component: WordScramble,
});

function scramble(word: string): string {
  let mixed = word;
  while (mixed === word) mixed = shuffled([...word]).join("");
  return mixed;
}

function WordScramble() {
  const data = Route.useLoaderData();
  const { questions } = data;
  const all = useMemo(
    () =>
      bankItems<{ text: string }>("word-scramble", "word", questions).map((w) =>
        w.text.toLowerCase(),
      ),
    [questions],
  );
  const [words, setWords] = useState<{ word: string; mixed: string }[]>([]);
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [hint, setHint] = useState(false);
  const [guess, setGuess] = useState("");
  const [message, setMessage] = useState("");

  function start() {
    setWords(
      shuffled([...new Set(all)])
        .slice(0, ROUND)
        .map((word) => ({ word, mixed: scramble(word) })),
    );
    setIndex(0);
    setScore(0);
    setStreak(0);
    nextWord("");
  }
  function nextWord(text: string) {
    setHint(false);
    setGuess("");
    setMessage(text);
  }
  // Mixed after the first render, so the server and the browser draw the same page.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(start, [all]);

  const current = words[index];
  const done = words.length > 0 && !current;

  function check(e: FormEvent) {
    e.preventDefault();
    if (!guess.trim()) return;
    if (guess.trim().toLowerCase() !== current.word) {
      setMessage("Not quite. Try again.");
      setStreak(0);
      return;
    }
    setScore(score + 1);
    setStreak(hint ? 0 : streak + 1);
    setIndex(index + 1);
    nextWord(`Yes, “${current.word}”!`);
  }

  return (
    <GameLayout
      slug="word-scramble"
      data={data}
      finished={done}
      status={
        <>
          Word {Math.min(index + 1, ROUND)}/{ROUND} · Score: {score} · Streak: {streak}
        </>
      }
    >
      <div className="text-center">
        {done ? (
          <>
            <p className="font-display text-6xl font-bold">
              {score}/{words.length}
            </p>
            <button onClick={start} className="btn mt-6">
              New round
            </button>
          </>
        ) : (
          <>
            <p
              className="flex min-h-14 flex-wrap justify-center gap-2"
              aria-label={`Scrambled letters: ${[...(current?.mixed ?? "")].join(" ")}`}
            >
              {[...(current?.mixed ?? "")].map((letter, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="grid h-12 w-11 place-items-center rounded-xl border-2 border-plum bg-candy-yellow font-display text-2xl font-bold sm:h-14 sm:w-12"
                >
                  {letter.toUpperCase()}
                </span>
              ))}
            </p>
            <form onSubmit={check} className="mt-6 flex flex-wrap justify-center gap-3">
              <input
                aria-label="Your answer"
                value={guess}
                onChange={(e) => setGuess(e.target.value)}
                placeholder="Type the word"
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                className="min-h-12 w-60 rounded-2xl border-2 border-input bg-card px-4 text-lg"
              />
              <button className="btn">Check</button>
            </form>
            <p aria-live="polite" className="mt-4 min-h-7 font-bold">
              {message}{" "}
              {hint && current && `It starts with ${current.word.charAt(0).toUpperCase()}.`}
            </p>
            <div className="mt-2 flex justify-center gap-3">
              <button
                onClick={() => setHint(true)}
                className="rounded-full border-2 border-border bg-card px-5 py-2 font-bold"
              >
                Hint
              </button>
              <button
                onClick={() => {
                  if (!current) return;
                  setStreak(0);
                  setIndex(index + 1);
                  nextWord(`It was “${current.word}”.`);
                }}
                className="rounded-full border-2 border-border bg-card px-5 py-2 font-bold"
              >
                Skip
              </button>
            </div>
          </>
        )}
      </div>
    </GameLayout>
  );
}
