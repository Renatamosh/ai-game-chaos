import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { GamePicture } from "@/components/GameCard";
import { PageShell } from "@/components/Layout";
import { PageBody } from "@/components/PageContent";
import { CategoryCards, GameGrid, Section } from "@/components/site/blocks";
import { Sofa } from "@/components/site/Sofa";
import { HOME_READING } from "@/data/reading";
import { pickGames, PLAYER_GROUPS, POPULAR_GAMES, type GroupId } from "@/lib/game-collections";
import { gameListSchema, pageHead, resolvePageContent, SITE_URL } from "@/lib/page-content";
import { fetchGames, fetchPostLinks, fetchSections, getSection } from "@/lib/cms";

const HEADING = "Fun games to play when you’re bored";
const INTRO = "Free online games for one person, two people or a whole group. Nothing to download.";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const [games, sections] = await Promise.all([
      context.queryClient.ensureQueryData({ queryKey: ["games"], queryFn: fetchGames }),
      fetchSections("home"),
    ]);
    const posts = await fetchPostLinks(getSection(sections, "read")?.body ?? HOME_READING);
    return { games, sections, posts };
  },
  head: ({ loaderData }) => {
    const s = loaderData?.sections ?? [];
    const seo = getSection(s, "seo");
    const hero = getSection(s, "hero");
    const title = seo?.title || hero?.title || HEADING;
    const description = seo?.body || hero?.body || INTRO;
    return pageHead({
      path: "/",
      title,
      description,
      content: resolvePageContent("home", s),
      schema: [
        { "@type": "CollectionPage", name: title, description, url: `${SITE_URL}/` },
        gameListSchema("Free online games", loaderData?.games ?? []),
      ],
    });
  },
  component: Home,
});

function Home() {
  const { games, sections, posts } = Route.useLoaderData();
  const content = resolvePageContent("home", sections);
  const area = (slot: string) => getSection(sections, slot);
  const groups = PLAYER_GROUPS.map((g) => ({
    id: g.id,
    label: area(g.slot)?.title || g.label,
    games: pickGames(games, area(g.slot)?.body || g.games),
  }));

  return (
    <PageShell
      head={
        <WhoIsPlaying
          title={area("hero")?.title || HEADING}
          text={area("hero")?.body || INTRO}
          groups={groups}
        />
      }
    >
      <Section id="categories" title={area("categories")?.title || "Pick a category"}>
        <CategoryCards />
      </Section>
      <Section title={area("popular")?.title || "Popular games"}>
        <GameGrid games={pickGames(games, area("popular")?.body || POPULAR_GAMES).slice(0, 4)} />
        <a href="/games" className="big-link mt-6">
          See all {games.length} games
        </a>
      </Section>
      <PageBody content={content} links={posts} />
    </PageShell>
  );
}

/** The top banner: say who is playing, and it suggests a game and fills the sofa. */
function WhoIsPlaying({
  title,
  text,
  groups,
}: {
  title: string;
  text: string;
  groups: { id: GroupId; label: string; games: Parameters<typeof GamePicture>[0]["game"][] }[];
}) {
  const [id, setId] = useState<GroupId>("few");
  const [turn, setTurn] = useState(0);
  const group = groups.find((g) => g.id === id)!;
  const game = group.games[turn % group.games.length];
  return (
    <section className="gutter grid items-center gap-x-10 overflow-hidden bg-[#ffe08a] lg:min-h-[min(720px,100svh-76px)] lg:grid-cols-[1fr_1.08fr]">
      <div className="pt-8 lg:pb-8">
        <h1 className="text-[clamp(2.5rem,min(5.2vw,9vh),4.6rem)] font-black leading-none tracking-[-0.025em] text-balance">
          {title}
        </h1>
        <p className="mt-4 max-w-md text-lg sm:text-xl">{text}</p>
        <p id="who" className="mb-2 mt-5 font-extrabold">
          Who is playing?
        </p>
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby="who">
          {groups.map((g) => (
            <button
              key={g.id}
              className="chip max-sm:px-3.5"
              aria-pressed={g.id === id}
              onClick={() => {
                setId(g.id);
                setTurn(0);
              }}
            >
              {g.label}
            </button>
          ))}
        </div>
        {game && (
          <>
            <div
              className="my-3.5 flex max-w-[470px] items-center gap-4 rounded-[22px] bg-white p-3"
              aria-live="polite"
            >
              <GamePicture game={game} className="h-21 w-21 shrink-0 rounded-[14px]" />
              <div className="leading-snug">
                <p className="text-2xl font-black tracking-[-0.02em]">{game.title}</p>
                <p>{game.tagline}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <a className="btn" href={`/games/${game.slug}`}>
                Play this
              </a>
              {group.games.length > 1 && (
                <button className="quiet" onClick={() => setTurn(turn + 1)}>
                  Show me another
                </button>
              )}
            </div>
          </>
        )}
      </div>
      <div className="mx-auto w-full max-w-[560px] self-end max-lg:mt-4 lg:max-w-none">
        <Sofa group={id} />
      </div>
    </section>
  );
}
