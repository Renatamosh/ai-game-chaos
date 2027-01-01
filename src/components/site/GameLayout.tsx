// The page around every game: heading, the game itself, how to play, what to play next and the text.
import { useEffect, useMemo, type ReactNode } from "react";
import { PageShell } from "@/components/Layout";
import { AccentText, PageBody } from "@/components/PageContent";
import { GamePicture } from "@/components/GameCard";
import {
  Band,
  Crumbs,
  Facts,
  GameGrid,
  GameRow,
  MoreCategories,
  Section,
} from "@/components/site/blocks";
import { categoryColor } from "@/lib/art";
import { gameCrumbs, type GamePageLoaderData } from "@/lib/game-page-loader";
import { plainHeading } from "@/lib/page-content";
import { questionLists } from "@/lib/question-lists";
import { useSite } from "@/lib/site";
import { countFinish, countTap } from "@/lib/visits";
import type { Game } from "@/lib/cms";

export function GameLayout({
  slug,
  data,
  labelSuffix,
  status,
  finished = false,
  children,
}: {
  slug: string;
  data: GamePageLoaderData;
  /** Shown after the label in the bar above the game. */
  labelSuffix?: string;
  status?: ReactNode;
  /** True once the game has been played to its end. Games that go on forever leave it out. */
  finished?: boolean;
  children: ReactNode;
}) {
  const { game, page, questions } = data;
  const site = useSite();
  useEffect(() => {
    if (finished) countFinish();
  }, [finished]);
  const lists = useMemo(() => questionLists(slug, questions), [slug, questions]);
  const name = game?.title || plainHeading(page.h1);
  const main = game && mainCategory(game, page.game.category, site);

  const find = (slugs: string[]) =>
    slugs.flatMap((s) => site.games.filter((g) => g.slug === s && s !== slug));
  const sameCategory = main ? site.gamesIn(main).filter((g) => g.slug !== slug) : [];
  const related = unique([
    ...find(page.game.related),
    ...sameCategory,
    ...site.games.filter((g) => g.slug !== slug),
  ]).slice(0, 4);
  const questionCount = lists.groups.reduce((n, g) => n + g.items.length, 0);
  const label = [page.label, labelSuffix].filter(Boolean).join(" · ");

  return (
    <PageShell
      head={
        <Band color={categoryColor(main?.slug)} className="pb-12 pt-6">
          <Crumbs items={gameCrumbs(slug, name, main)} />
          <h1 className="title-2">
            <AccentText text={page.h1 || name} />
          </h1>
          {(page.lead || game?.tagline) && (
            <p className="mt-2.5 max-w-3xl text-lg sm:text-xl">{page.lead || game?.tagline}</p>
          )}
          <Facts items={[game?.time_label, page.game.players, "Free, no sign-up"]} />
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
            <div className="overflow-hidden rounded-[26px] bg-white">
              {(label || status) && (
                <p className="flex flex-wrap justify-between gap-x-4 px-5 pt-4 font-bold sm:px-7">
                  <span>{label}</span>
                  <span>{status}</span>
                </p>
              )}
              <div
                className="play p-4 sm:p-7"
                onClickCapture={(e) => (e.target as Element).closest("button") && countTap()}
              >
                <div className="min-w-0">{children}</div>
              </div>
            </div>
            <aside className="space-y-6 rounded-[26px] bg-white/60 p-5 sm:p-6">
              {page.game.steps.length > 0 && (
                <div>
                  <h2 className="text-2xl">How to play {name}</h2>
                  <ol className="mt-2 list-decimal space-y-1.5 pl-5">
                    {page.game.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                </div>
              )}
              {game && (
                <GamePicture
                  game={game}
                  className="hidden aspect-[3/2] w-full rounded-[18px] object-[50%_30%] lg:block"
                />
              )}
              {related.length > 0 && (
                <div>
                  <p className="text-2xl font-extrabold">Play next</p>
                  {related.slice(0, 2).map((g) => (
                    <GameRow key={g.slug} game={g} />
                  ))}
                </div>
              )}
            </aside>
          </div>
        </Band>
      }
    >
      <PageBody content={page} name={name}>
        {questionCount > 0 && (
          <section className="cms-content">
            <h2>
              {questionCount} {page.game.listTitle || `${name} questions`}
            </h2>
            {lists.groups.map((g) => (
              <div key={g.title}>
                {g.title && <h3>{g.title}</h3>}
                <ul className="mt-3">
                  {[...new Set(g.items)].map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        )}
        {lists.rounds.length > 0 && (
          <section>
            <h2 className="title-2">
              {lists.rounds.length} {page.game.listTitle || `${name} rounds to try`}
            </h2>
            <p className="mt-3 text-muted-foreground">Try to answer before you open each one.</p>
            <div className="mt-4 space-y-2">
              {lists.rounds.map((r) => (
                <details key={r.question} className="border-b-2 border-border py-3">
                  <summary className="cursor-pointer font-bold">{r.question}</summary>
                  <p className="mt-2 font-bold text-primary">{r.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}
      </PageBody>
      {related.length > 0 && (
        <Section title={`If you like ${name}, try these`}>
          <GameGrid games={related} />
        </Section>
      )}
      <MoreCategories />
    </PageShell>
  );
}

function mainCategory(game: Game, slug: string, site: ReturnType<typeof useSite>) {
  const all = site.categoriesOf(game);
  return all.find((c) => c.slug === slug) ?? all[0];
}
const unique = (games: Game[]) => games.filter((g, i) => games.indexOf(g) === i);
