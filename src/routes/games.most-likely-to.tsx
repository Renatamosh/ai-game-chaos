import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useMemo, useState } from "react";
import { GameLayout } from "@/components/site/GameLayout";
import { bankItems, nextIndex } from "@/lib/question-banks";

export const Route = createFileRoute("/games/most-likely-to")({
  loader: () => loadGamePage("most-likely-to"),
  head: gameHead("most-likely-to", {
    title: "Most Likely To — Free Online Party Game | OMG Games",
    description:
      "Play Most Likely To online free. Endless who's-most-likely prompts for groups, no signup and no download.",
  }),
  component: Page,
});

function Page() {
  const data = Route.useLoaderData();
  const { questions } = data;
  const MOST_LIKELY_TO = useMemo(
    () => bankItems<{ text: string }>("most-likely-to", "likely", questions),
    [questions],
  );
  const [idx, setIdx] = useState(() => Math.floor(data.seed * MOST_LIKELY_TO.length));
  const [count, setCount] = useState(1);

  function next() {
    setIdx(nextIndex(idx, MOST_LIKELY_TO.length));
    setCount((c) => c + 1);
  }

  return (
    <GameLayout slug="most-likely-to" data={data} status={<>Round {count}.</>}>
      <div className="mt-5 first:mt-0">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            Who is most likely to…
          </p>
          <p className="mt-4 text-4xl font-extrabold leading-tight text-balance">
            {MOST_LIKELY_TO[idx].text}?
          </p>
          <button
            onClick={next}
            className="mt-8 w-full rounded-xl bg-plum px-6 py-3 font-bold text-primary-foreground"
          >
            Next prompt →
          </button>
        </div>
      </div>
    </GameLayout>
  );
}
