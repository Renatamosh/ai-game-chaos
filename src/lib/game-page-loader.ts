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
    const url = `/games/${slug}`;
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
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Game",
            name: g?.title ?? fallback.title,
            genre: g?.category ?? "Party",
            gamePlatform: "Web Browser",
            applicationCategory: "Game",
          }),
        },
      ],
    };
  };
}
