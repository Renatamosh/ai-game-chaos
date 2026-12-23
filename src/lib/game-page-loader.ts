// Loads what a game page needs from the CMS and builds its <head>.
import { notFound } from "@tanstack/react-router";
import { fetchGame, fetchGameContent, fetchSections } from "@/lib/cms";
import { pageHead, resolvePageContent, SITE_URL } from "@/lib/page-content";

export async function loadGamePage(slug: string) {
  const [game, questions, sections] = await Promise.all([
    fetchGame(slug),
    fetchGameContent(slug),
    fetchSections(`game:${slug}`),
  ]);
  if (game?.published === false) throw notFound();
  return { game, questions, page: resolvePageContent(`game:${slug}`, sections) };
}

export type GamePageLoaderData = Awaited<ReturnType<typeof loadGamePage>>;

export function gameHead(slug: string, fallback: { title: string; description: string }) {
  return (ctx: { loaderData?: GamePageLoaderData }) => {
    const g = ctx.loaderData?.game;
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
      content: ctx.loaderData?.page,
      schema: [
        {
          "@type": "VideoGame",
          name,
          description,
          url,
          image: g?.image_url || undefined,
          genre: g?.category ?? "Party",
          gamePlatform: "Web Browser",
          applicationCategory: "GameApplication",
          operatingSystem: "Any",
          inLanguage: "en",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          publisher: { "@type": "Organization", name: "OMG Games", url: `${SITE_URL}/` },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: "Games", item: `${SITE_URL}/games` },
            { "@type": "ListItem", position: 3, name, item: url },
          ],
        },
      ],
    });
  };
}
