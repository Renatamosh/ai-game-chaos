// Loads what a game page needs from the CMS and builds its <head>.
import { notFound } from "@tanstack/react-router";
import { fetchGame, fetchGameContent, fetchSections, type Category } from "@/lib/cms";
import {
  crumbSchema,
  pageHead,
  resolvePageContent,
  SITE_URL,
  type Crumb,
} from "@/lib/page-content";
import type { SiteIndex } from "@/lib/site";

export async function loadGamePage(slug: string) {
  const [game, questions, sections] = await Promise.all([
    fetchGame(slug),
    fetchGameContent(slug),
    fetchSections(`game:${slug}`),
  ]);
  if (game?.published === false) throw notFound();
  // The seed picks the first question. It travels with the page, so server and browser agree on it.
  return {
    game,
    questions,
    seed: Math.random(),
    page: resolvePageContent(`game:${slug}`, sections),
  };
}

export type GamePageLoaderData = Awaited<ReturnType<typeof loadGamePage>>;

export function gameCrumbs(
  slug: string,
  name: string,
  category: Pick<Category, "title" | "slug"> | null | undefined,
): Crumb[] {
  return [
    { name: "Home", path: "/" },
    category
      ? { name: category.title, path: `/categories/${category.slug}` }
      : { name: "All games", path: "/games" },
    { name, path: `/games/${slug}` },
  ];
}

/** "2 min" → PT2M, for schema.org. */
function duration(time: string): string | undefined {
  const longest = Math.max(0, ...(time.match(/\d+/g) ?? []).map(Number));
  return longest ? `PT${longest}${/sec/.test(time) ? "S" : "M"}` : undefined;
}
function playerCount(players: string): object {
  const min = parseInt(players, 10);
  if (!min) return {};
  return {
    numberOfPlayers: {
      "@type": "QuantitativeValue",
      minValue: min,
      ...(players.includes("+") ? {} : { maxValue: min }),
    },
  };
}

export function gameHead(slug: string, fallback: { title: string; description: string }) {
  return (ctx: { loaderData?: GamePageLoaderData; matches?: { loaderData?: unknown }[] }) => {
    const g = ctx.loaderData?.game;
    const page = ctx.loaderData?.page;
    const site = (ctx.matches?.[0]?.loaderData as { site?: SiteIndex } | undefined)?.site;
    const categories = (site?.categories ?? []).filter(
      (c) => g && site?.members[c.id]?.includes(g.id),
    );
    const main = categories.find((c) => c.slug === page?.game.category) ?? categories[0];
    const name = g?.title ?? fallback.title;
    const description = g?.seo_description || g?.description || fallback.description;
    const url = `${SITE_URL}/games/${slug}`;
    return pageHead({
      path: `/games/${slug}`,
      title: g?.seo_title || (g?.title ? `${g.title} | OMG Games` : fallback.title),
      socialTitle: name,
      description,
      image: g?.image_url,
      keywords: g?.keywords,
      content: page,
      schema: [
        {
          "@type": "VideoGame",
          name,
          description,
          url,
          image: g?.image_url || undefined,
          genre: categories.length ? categories.map((c) => c.title) : (g?.category ?? "Party"),
          gamePlatform: "Web Browser",
          applicationCategory: "GameApplication",
          operatingSystem: "Any",
          timeRequired: duration(g?.time_label ?? ""),
          ...playerCount(page?.game.players ?? ""),
          inLanguage: "en",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          publisher: { "@type": "Organization", name: "OMG Games", url: `${SITE_URL}/` },
        },
        crumbSchema(gameCrumbs(slug, name, main)),
      ],
    });
  };
}
