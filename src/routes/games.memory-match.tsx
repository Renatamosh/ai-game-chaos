import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { GameLayout } from "@/components/site/GameLayout";
import { gameHead, loadGamePage } from "@/lib/game-page-loader";
import { bankItems } from "@/lib/question-banks";
import { shuffled } from "@/lib/utils";

const PAIRS = 8;
const BEST_KEY = "memory-match-best";

export const Route = createFileRoute("/games/memory-match")({
  loader: () => loadGamePage("memory-match"),
  head: gameHead("memory-match", {
    title: "Memory Match Game — Free Online Memory Game | OMG Games",
    description:
      "Play a free online memory match game: flip the cards, find every pair in as few moves as you can and beat your best score. A calm 2-minute brain break.",
  }),
  component: MemoryMatch,
});

function MemoryMatch() {
  const data = Route.useLoaderData();
  const { questions } = data;
  const symbols = useMemo(
    () => bankItems<{ text: string }>("memory-match", "symbol", questions).map((s) => s.text),
    [questions],
  );
  // Dealt after the first render, so the server and the browser draw the same page.
  const [cards, setCards] = useState<string[]>(() => Array(PAIRS * 2).fill(""));
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [best, setBest] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function deal() {
    clearTimeout(timer.current);
    const set = shuffled([...new Set(symbols)]).slice(0, PAIRS);
    setCards(shuffled([...set, ...set]));
    setOpen([]);
    setFound([]);
    setMoves(0);
  }
  useEffect(() => {
    deal();
    try {
      setBest(Number(localStorage.getItem(BEST_KEY)) || null);
    } catch {
      // Private browsing: the best score only lasts for this visit.
    }
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbols]);

  const won = cards[0] !== "" && found.length * 2 === cards.length;

  function flip(i: number) {
    if (!cards[i] || open.length === 2 || open.includes(i) || found.includes(cards[i])) return;
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    const count = moves + 1;
    setMoves(count);
    if (cards[next[0]] !== cards[next[1]]) {
      timer.current = setTimeout(() => setOpen([]), 800);
      return;
    }
    setOpen([]);
    setFound([...found, cards[i]]);
    if ((found.length + 1) * 2 === cards.length && (best === null || count < best)) {
      setBest(count);
      try {
        localStorage.setItem(BEST_KEY, String(count));
      } catch {
        // See above.
      }
    }
  }

  return (
    <GameLayout
      slug="memory-match"
      data={data}
      finished={won}
      status={
        <>
          Moves: {moves} · Pairs: {found.length}/{cards.length / 2} · Best: {best ?? "–"}
        </>
      }
    >
      <div className="mx-auto grid max-w-md grid-cols-4 gap-2.5 sm:gap-3">
        {cards.map((symbol, i) => {
          const matched = symbol !== "" && found.includes(symbol);
          const up = matched || open.includes(i);
          return (
            <button
              key={i}
              onClick={() => flip(i)}
              aria-label={up ? symbol : `Hidden card ${i + 1}`}
              className={`grid aspect-square place-items-center rounded-2xl border-2 text-4xl transition ${
                matched
                  ? "border-candy-mint bg-candy-mint/25"
                  : up
                    ? "border-plum bg-card"
                    : "border-plum bg-candy-blue hover:-translate-y-0.5"
              }`}
            >
              {up ? symbol : ""}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" className="mt-5 min-h-7 text-center text-lg font-bold">
        {won &&
          `All pairs found in ${moves} moves. ${moves === best ? "That's your best score!" : ""}`}
      </p>
      <div className="mt-3 text-center">
        <button onClick={deal} className="btn">
          {won ? "Play again" : "Shuffle and restart"}
        </button>
      </div>
    </GameLayout>
  );
}
