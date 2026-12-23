import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageShell } from "@/components/Layout";
import { Markdown, PageBody } from "@/components/PageContent";
import { Character } from "@/components/site/Character";
import { GameGrid, GameRow, Section } from "@/components/site/blocks";
import { CupsBox, startPlan, WeekCups } from "@/components/site/cups";
import { BREAK_PLANS, homeGameCollections, pickGames } from "@/lib/game-collections";
import { gameListSchema, pageHead, resolvePageContent, SITE_URL } from "@/lib/page-content";
import { fetchGames, fetchSections, fetchSiteSettings, getSection, type Game } from "@/lib/cms";
import { useSite } from "@/lib/site";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    const [games, sections, settings] = await Promise.all([
      context.queryClient.ensureQueryData({ queryKey: ["games"], queryFn: fetchGames }),
      fetchSections("home"),
      fetchSiteSettings(),
    ]);
    return { games, sections, settings };
  },
  head: ({ loaderData }) => {
    const s = loaderData?.sections ?? [];
    const seo = getSection(s, "seo");
    const hero = getSection(s, "hero");
    const settings = loaderData?.settings;
    const title =
      seo?.title ||
      hero?.title ||
      settings?.site_name ||
      "OMG Games — Instant Fun, AI-Powered Browser Games";
    const description =
      seo?.body ||
      hero?.subtitle ||
      settings?.default_description ||
      "Play free online party games, AI story adventures, and daily challenges.";
    return pageHead({
      path: "/",
      title,
      description,
      content: resolvePageContent("home", s),
      schema: [
        { "@type": "CollectionPage", name: title, description, url: `${SITE_URL}/` },
        gameListSchema("Free browser games", loaderData?.games ?? []),
      ],
    });
  },
  component: Home,
});

function Home() {
  const { games, sections, settings } = Route.useLoaderData();
  const content = resolvePageContent("home", sections);
  const area = (slot: string) => getSection(sections, slot);
  const hero = area("hero");
  const daily = area("daily-cta");
  const longform = area("longform");
  const planner = area("planner");
  const allGames = area("all-games");
  const steps = area("how-it-works");
  const group = area("group-play");
  const collections = homeGameCollections(games, area("featured")?.body, area("trending")?.body);

  return (
    <PageShell
      head={
        <div className="mt-10 flex flex-wrap items-center gap-10 lg:mt-14">
          <div className="flex min-w-0 flex-1 basis-[min(440px,100%)] flex-col items-start gap-6">
            {hero?.cta_label && <p className="pill">{hero.cta_label}</p>}
            <h1 className="font-display text-[clamp(2.75rem,6.4vw,5.25rem)] font-bold leading-[0.98]">
              {hero?.title || settings.site_name || "OMG Games"}{" "}
              {hero?.subtitle && <span className="text-coral">{hero.subtitle}</span>}
            </h1>
            {hero?.body && (
              <p className="max-w-xl text-xl leading-relaxed text-muted-foreground">{hero.body}</p>
            )}
            <div className="flex flex-wrap items-center gap-4">
              <a href="#break-planner" className="btn pl-3 text-lg">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-white">
                  <svg width="18" height="20" viewBox="0 0 18 20" aria-hidden="true">
                    <path d="M3 2l13 8-13 8z" fill="#2B2140" />
                  </svg>
                </span>
                Play a quick one
              </a>
              <a href="/games/daily-challenge" className="px-2 py-3 text-lg font-extrabold">
                Today's challenge →
              </a>
            </div>
            <CupsBox />
          </div>
          {hero?.image_url ? (
            <img
              src={hero.image_url}
              alt={content.alts.hero || "OMG Games browser games"}
              className="w-full min-w-0 flex-1 basis-[min(440px,100%)] rounded-[36px] border-4 border-border object-cover"
            />
          ) : (
            <HeroCards games={collections.featured.slice(0, 5)} />
          )}
        </div>
      }
    >
      <BreakPlanner
        label={planner?.cta_label || "Today's menu"}
        title={planner?.title || "How long is your break?"}
        games={games}
        plans={BREAK_PLANS.map((plan) => {
          const saved = area(plan.slot);
          return {
            ...plan,
            title: saved?.title || plan.title,
            subtitle: saved?.subtitle || plan.subtitle,
            body: saved?.body || plan.body,
          };
        })}
      />

      {daily && (daily.title || daily.body) && (
        <Section id="daily">
          <div className="flex flex-wrap items-center gap-8 rounded-[32px] bg-plum p-6 text-cream sm:p-10">
            {daily.image_url ? (
              <img
                src={daily.image_url}
                alt={content.alts["daily-cta"] || daily.title}
                className="h-40 w-40 rounded-full object-cover"
              />
            ) : (
              <span className="grid h-40 w-40 shrink-0 place-items-center rounded-full bg-candy-mint">
                <Character character="cup" size={112} />
              </span>
            )}
            <div className="min-w-0 flex-1 basis-[min(380px,100%)]">
              <p className="kicker mb-2 text-candy-yellow">Today's special</p>
              <h2 className="title-2">{daily.title}</h2>
              {daily.body && <p className="mt-3 max-w-lg text-lg opacity-90">{daily.body}</p>}
              <a
                href={daily.cta_href || "/games/daily-challenge"}
                className="btn mt-6 bg-candy-yellow text-plum"
              >
                {daily.cta_label || "Play today →"}
              </a>
            </div>
            <WeekCups />
          </div>
        </Section>
      )}

      <Section
        kicker="Trending now"
        title={area("trending")?.title || "What everyone's playing"}
        action={
          <a href="/games" className="font-extrabold underline underline-offset-4">
            See all {games.length} games →
          </a>
        }
      >
        <div className="grid gap-4 md:grid-cols-2">
          {collections.trending.map((g, i) => (
            <GameRow key={g.slug} game={g} number={i + 1} />
          ))}
        </div>
      </Section>

      <AllGames games={games} title={allGames?.title} text={allGames?.body} />

      {steps?.body && (
        <Section title={steps.title || "How it works"} center>
          <div className="grid gap-5 md:grid-cols-3">
            {steps.body
              .split("\n")
              .filter((line) => line.trim())
              .map((line, i) => {
                const [name, ...text] = line.split(":");
                return (
                  <div key={line} className="rounded-[28px] border-2 border-border bg-card p-7">
                    <span className="grid h-11 w-11 place-items-center rounded-full bg-candy-yellow font-display text-xl font-bold">
                      {i + 1}
                    </span>
                    <h3 className="mt-4 text-2xl">{text.length ? name : ""}</h3>
                    <p className="mt-2 text-muted-foreground">
                      {text.length ? text.join(":").trim() : name}
                    </p>
                  </div>
                );
              })}
          </div>
        </Section>
      )}

      {group?.body && (
        <Section title={group.title} narrow>
          <p className="text-lg leading-relaxed">
            {group.body
              .split(/(Would You Rather|Never Have I Ever|Most Likely To)/g)
              .map((text, i) =>
                i % 2 ? (
                  <a
                    key={i}
                    href={`/games/${text.toLowerCase().replace(/ /g, "-")}`}
                    className="font-bold text-primary underline underline-offset-4"
                  >
                    {text}
                  </a>
                ) : (
                  text
                ),
              )}
          </p>
        </Section>
      )}

      {longform && (longform.title || longform.body) && (
        <Section title={longform.title} narrow>
          {longform.image_url && (
            <img
              src={longform.image_url}
              alt={content.alts.longform || longform.title}
              loading="lazy"
              className="mb-6 w-full rounded-[24px] object-cover"
            />
          )}
          <Markdown text={longform.body} allowH1={content.managed} />
        </Section>
      )}
      <PageBody content={content} />
    </PageShell>
  );
}

const TILT = [
  "lg:left-0 lg:top-4 lg:-rotate-6",
  "lg:left-[34%] lg:top-0 lg:rotate-3",
  "lg:right-0 lg:top-10 lg:rotate-6",
  "lg:left-[10%] lg:bottom-0 lg:rotate-3",
  "lg:right-[10%] lg:bottom-0 lg:-rotate-3",
];

/** The loose pile of game cards in the top banner. On small screens it is a row that scrolls. */
function HeroCards({ games }: { games: Game[] }) {
  const { look } = useSite();
  return (
    <div className="-mx-1 flex w-full min-w-0 snap-x gap-3.5 overflow-x-auto px-1 pb-3 lg:relative lg:h-[540px] lg:w-auto lg:flex-1 lg:basis-[480px] lg:overflow-visible">
      {games.map((g, i) => {
        const { character, text, color } = look(`game:${g.slug}`);
        return (
          <a
            key={g.slug}
            href={`/games/${g.slug}`}
            className={`lift flex h-60 w-[190px] shrink-0 snap-start flex-col items-center justify-center gap-2.5 rounded-[28px] border-[5px] bg-white px-3 text-center shadow-[0_18px_40px_rgba(43,33,64,.12)] lg:absolute lg:hover:z-10 border-candy-${color} ${TILT[i]}`}
          >
            <Character character={character} text={text} size={88} />
            <span className="font-display text-[22px] font-semibold leading-tight">{g.title}</span>
            {g.time_label && (
              <span
                className={`rounded-full px-3 py-0.5 text-sm font-extrabold bg-tint-${color}`}
              >
                {g.time_label}
              </span>
            )}
          </a>
        );
      })}
    </div>
  );
}

function BreakPlanner({
  label,
  title,
  plans,
  games,
}: {
  label: string;
  title: string;
  plans: typeof BREAK_PLANS;
  games: Game[];
}) {
  const [active, setActive] = useState(1);
  const plan = plans[active];
  const lineup = pickGames(games, plan.body);
  return (
    <Section
      id="break-planner"
      kicker={label}
      title={title}
      action={
        <div
          role="tablist"
          aria-label="Break length"
          className="flex flex-wrap gap-1.5 rounded-[28px] border-2 border-border bg-card p-1.5"
        >
          {plans.map((p, i) => (
            <button
              key={p.slot}
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={`min-h-11 rounded-full px-4 font-extrabold ${i === active ? "bg-plum text-cream" : "hover:bg-secondary"}`}
            >
              {p.title}
            </button>
          ))}
        </div>
      }
    >
      <div className="grid gap-8 rounded-[32px] bg-tint-salmon p-6 sm:p-10 lg:grid-cols-[0.9fr_1.2fr]">
        <div>
          <p className="font-display text-[clamp(4rem,8vw,6rem)] font-bold leading-none">
            {String(plan.minutes).padStart(2, "0")}:00
          </p>
          <p className="mt-3 max-w-md text-lg">{plan.subtitle}</p>
          {lineup.length > 0 && (
            <a
              href={`/games/${lineup[0].slug}`}
              onClick={() => startPlan(lineup.map((g) => g.slug))}
              className="btn mt-6"
            >
              Start my {plan.minutes}-minute break →
            </a>
          )}
        </div>
        <div className="flex flex-col gap-3.5">
          <h3 className="text-2xl">Your {plan.minutes}-minute line-up</h3>
          {lineup.map((g, i) => (
            <GameRow key={g.slug} game={g} number={i + 1} />
          ))}
        </div>
      </div>
    </Section>
  );
}

function AllGames({ games, title, text }: { games: Game[]; title?: string; text?: string }) {
  const [kind, setKind] = useState("All");
  const kinds = ["All", ...new Set(games.map((g) => g.category).filter(Boolean))];
  return (
    <Section
      id="all-games"
      kicker="The full menu"
      title={title || `All ${games.length} free games`}
      text={text}
      action={
        <div className="flex flex-wrap gap-2" role="group" aria-label="Kind of game">
          {kinds.map((k) => (
            <button
              key={k}
              aria-pressed={k === kind}
              onClick={() => setKind(k)}
              className={`min-h-11 rounded-full border-2 px-4 font-extrabold ${k === kind ? "border-plum bg-plum text-cream" : "border-border bg-card hover:border-plum"}`}
            >
              {k}
            </button>
          ))}
        </div>
      }
    >
      <GameGrid games={games.filter((g) => kind === "All" || g.category === kind)} />
    </Section>
  );
}
