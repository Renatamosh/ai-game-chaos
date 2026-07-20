// Per-game-route helper: fetch the DB row + its content rows so each
// route can use admin-edited metadata in its <head> and component while
// keeping the existing in-route game logic as a fallback for content.
import { fetchGame, fetchGameContent, fetchSections } from "@/lib/cms";

export async function loadGamePage(slug: string) {
  const [game, content, sections] = await Promise.all([
    fetchGame(slug),
    fetchGameContent(slug),
    fetchSections(`game:${slug}`),
  ]);
  return { game, content, sections };
}

export type GamePageLoaderData = Awaited<ReturnType<typeof loadGamePage>>;

export function gameHead(slug: string, fallback: { title: string; description: string }) {
  return (ctx: { loaderData?: GamePageLoaderData }) => {
    const g = ctx.loaderData?.game;
    const title = g?.seo_title || (g?.title ? `${g.title} | OMG Games` : fallback.title);
    const desc = g?.seo_description || g?.description || fallback.description;
    const path = `/games/${slug}`;
    const url = `https://omg-games.com${path}`;
    const img = g?.image_url;
    return {
      meta: [
        { title },
        { name: "description", content: desc },
        { property: "og:title", content: g?.title ?? title },
        { property: "og:description", content: desc },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
        ...(img ? [{ property: "og:image", content: img }, { name: "twitter:image", content: img }] : []),
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: g?.title ?? title },
        { name: "twitter:description", content: desc },
        ...(g?.keywords?.length ? [{ name: "keywords", content: g.keywords.join(", ") }] : []),
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "VideoGame",
                name: g?.title ?? fallback.title,
                description: desc,
                url,
                image: img || undefined,
                genre: g?.category ?? "Party",
                gamePlatform: "Web Browser",
                applicationCategory: "GameApplication",
                operatingSystem: "Any",
                inLanguage: "en",
                isAccessibleForFree: true,
                offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
                publisher: { "@type": "Organization", name: "OMG Games", url: "https://omg-games.com/" },
              },
              {
                "@type": "BreadcrumbList",
                itemListElement: [
                  { "@type": "ListItem", position: 1, name: "Home", item: "https://omg-games.com/" },
                  { "@type": "ListItem", position: 2, name: "Games", item: "https://omg-games.com/games" },
                  { "@type": "ListItem", position: 3, name: g?.title ?? fallback.title, item: url },
                ],
              },
            ],
          }),
        },
      ],
    };
  };
}
