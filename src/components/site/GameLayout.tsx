// The page around every game: heading, the game itself, how to play, what to play next and the text.
import { useMemo, type ReactNode } from "react";
import { PageShell } from "@/components/Layout";
import { AccentText, PageBody } from "@/components/PageContent";
import { Character } from "@/components/site/Character";
import { CategoryCards, Crumbs, Facts, GameGrid, GameRow, Section } from "@/components/site/blocks";
import { CupsBox, markPlayed, useCups } from "@/components/site/cups";
import { gameCrumbs, type GamePageLoaderData } from "@/lib/game-page-loader";
import { plainHeading } from "@/lib/page-content";
import { questionLists } from "@/lib/question-lists";
import { cupSize, useSite } from "@/lib/site";
import type { Game } from "@/lib/cms";

export function GameLayout({
  slug,
  data,
  labelSuffix,
  status,
  children,
}: {
  slug: string;
  data: GamePageLoaderData;
  /** Shown after the label in the bar above the game. */
  labelSuffix?: string;
  status?: ReactNode;
  children: ReactNode;
}) {
  const { game, page, questions } = data;
  const site = useSite();
  const { plan } = useCups();
  const lists = useMemo(() => questionLists(slug, questions), [slug, questions]);
  const name = game?.title || plainHeading(page.h1);
  const look = site.look(`game:${slug}`);
  const main = game && mainCategory(game, page.game.category, site);

  const find = (slugs: string[]) =>
    slugs.flatMap((s) => site.games.filter((g) => g.slug === s && s !== slug));
  const sameCategory = main ? site.gamesIn(main).filter((g) => g.slug !== slug) : [];
  const related = unique([
    ...find(page.game.related),
    ...sameCategory,
    ...site.games.filter((g) => g.slug !== slug),
  ]).slice(0, Math.max(3, find(page.game.related).length));
  // In a planned break the next game of the plan comes first.
  const step = plan.indexOf(slug);
  const nextUp = unique([...(step >= 0 ? find(plan.slice(step + 1)) : []), ...related]).slice(0, 2);
  const questionCount = lists.groups.reduce((n, g) => n + g.items.length, 0);
  const label = [page.label, labelSuffix].filter(Boolean).join(" · ");

  return (
    <PageShell
      head={
        <div className="mt-9">
          <Crumbs items={gameCrumbs(slug, name, main)} />
          <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
            <AccentText text={page.h1 || name} />
          </h1>
          {(page.lead || game?.tagline) && (
            <p className="mt-2.5 max-w-3xl text-lg text-muted-foreground sm:text-xl">
              {page.lead || game?.tagline}
            </p>
          )}
          <Facts
            items={[
              game?.time_label && `${cupSize(game.time_label)} · ${game.time_label}`,
              page.game.players,
              main && (
                <a href={`/categories/${main.slug}`} className="underline underline-offset-4">
                  {main.title}
                </a>
              ),
              "Free, no sign-up",
            ]}
          />
          <div className="mt-7 grid items-start gap-7 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
            <div
              className="overflow-hidden rounded-[30px] border-4 border-plum bg-background"
              onClickCapture={() => markPlayed(slug)}
            >
              <div
                className={`flex flex-wrap items-center gap-3 px-5 py-2.5 font-bold bg-candy-${look.color}`}
              >
                <Character character={look.character} text={look.text} size={40} />
                <span className="font-display text-xl font-semibold">{name}</span>
                {(label || status) && (
                  <span className="ml-auto text-[15px]">
                    {label}
                    {label && status ? " · " : ""}
                    {status}
                  </span>
                )}
              </div>
              <div className="p-4 sm:p-7">{children}</div>
            </div>
            <aside className="space-y-6">
              {nextUp.length > 0 && (
                <div className="space-y-3">
                  <p className="kicker text-[15px]">Room for one more?</p>
                  {nextUp.map((g) => (
                    <GameRow key={g.slug} game={g} />
                  ))}
                </div>
              )}
              <CupsBox />
              {page.game.steps.length > 0 && (
                <div className="rounded-3xl border-2 border-border bg-card p-6">
                  <h2 className="font-display text-2xl font-semibold">How to play {name}</h2>
                  <ol className="mt-3 list-decimal space-y-2 pl-5 text-muted-foreground">
                    {page.game.steps.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                </div>
              )}
            </aside>
          </div>
        </div>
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
                  {g.items.map((q) => (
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
                <details
                  key={r.question}
                  className="rounded-2xl border-2 border-border bg-card px-4 py-3"
                >
                  <summary className="cursor-pointer font-bold">{r.question}</summary>
                  <p className="mt-2 font-bold text-primary">{r.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}
      </PageBody>
      {related.length > 0 && (
        <Section kicker="More like this" title={`If you like ${name}, try these`}>
          <GameGrid games={related} />
        </Section>
      )}
      <Section title="Pick another mood">
        <CategoryCards />
      </Section>
    </PageShell>
  );
}

function mainCategory(game: Game, slug: string, site: ReturnType<typeof useSite>) {
  const all = site.categoriesOf(game);
  return all.find((c) => c.slug === slug) ?? all[0];
}
const unique = (games: Game[]) => games.filter((g, i) => games.indexOf(g) === i);
