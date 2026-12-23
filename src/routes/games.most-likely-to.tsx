import { createFileRoute } from "@tanstack/react-router";
import { loadGamePage, gameHead } from "@/lib/game-page-loader";
import { useMemo, useState } from "react";
import { PageShell } from "@/components/Layout";
import { MoreGames } from "@/components/MoreGames";
import { GameHeading, PageBody } from "@/components/PageContent";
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
  const { page, questions } = Route.useLoaderData();
  const MOST_LIKELY_TO = useMemo(() => bankItems<{ text: string }>("most-likely-to", "likely", questions), [questions]);
  const [idx, setIdx] = useState(() => Math.floor(Math.random() * MOST_LIKELY_TO.length));
  const [count, setCount] = useState(1);

  function next() {
    setIdx(nextIndex(idx, MOST_LIKELY_TO.length));
    setCount((c) => c + 1);
  }

  return (
    <PageShell>
      <section className="mx-auto max-w-2xl px-4 pt-12">
        <GameHeading content={page} status={<>Round {count}.</>} />
      </section>

      <section className="mx-auto max-w-2xl px-4 py-8">
        <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-glow">
          <p className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Who is most likely to…</p>
          <p className="mt-4 text-3xl font-extrabold leading-snug">{MOST_LIKELY_TO[idx].text}?</p>
          <button
            onClick={next}
            className="mt-8 w-full rounded-xl bg-gradient-chaos px-6 py-3 font-bold text-primary-foreground shadow-glow"
          >
            Next prompt →
          </button>
        </div>
      </section>

      <PageBody content={page} width="max-w-2xl" />

      <MoreGames slug="most-likely-to" />
    </PageShell>
  );
}
