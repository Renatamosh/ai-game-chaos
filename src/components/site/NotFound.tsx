// The 404 page: a small Would You Rather that leads back to the homepage or to the games.
import { PageShell } from "@/components/Layout";
import { CategoryCards, GameGrid, Section } from "@/components/site/blocks";
import { Sofa } from "@/components/site/Sofa";
import { pickGames, POPULAR_GAMES } from "@/lib/game-collections";
import { useSite } from "@/lib/site";

const choice =
  "flex min-h-[92px] flex-1 flex-col justify-center rounded-[22px] px-6 py-4 text-left leading-snug transition-transform hover:-translate-y-1 motion-reduce:transform-none";

export function NotFound() {
  const { games } = useSite();
  const popular = pickGames(games, POPULAR_GAMES);
  return (
    <PageShell
      head={
        <section className="gutter grid items-center gap-x-10 overflow-hidden bg-[#ffe08a] lg:grid-cols-[1.08fr_1fr]">
          <div className="py-10 lg:py-16">
            <p className="mb-2 font-extrabold">Error 404</p>
            <h1 className="title-1">This page has left the party</h1>
            <p className="mt-5 max-w-lg text-lg sm:text-xl">
              It said it was just going to get more ice. That was a while ago, and nobody has the
              heart to call it.
            </p>
            <h2 className="mb-3 mt-7 text-2xl">So, would you rather…</h2>
            <div className="flex max-w-xl flex-col gap-3 sm:flex-row">
              <a href="/" className={`${choice} bg-plum text-white`}>
                <strong className="text-xl font-black">Go back to the homepage</strong>
                <span>and act like this never happened</span>
              </a>
              <span className="self-center font-black">or</span>
              <a href="#game-types" className={`${choice} bg-white`}>
                <strong className="text-xl font-black">Pick a type of game</strong>
                <span>and forget why you came here</span>
              </a>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[520px] self-end lg:max-w-none">
            <Sofa group="lost" />
          </div>
        </section>
      }
    >
      <Section id="game-types" title="What are you in the mood for?">
        <CategoryCards />
      </Section>
      {popular.length > 0 && (
        <Section title="Games that did show up">
          <GameGrid games={popular} />
          <a href="/games" className="big-link mt-6">
            See all {games.length} games
          </a>
        </Section>
      )}
    </PageShell>
  );
}
