import { describe, expect, test } from "bun:test";
import { FEATURED_GAME_SLUGS, TRENDING_GAME_SLUGS, POPULAR_GAME_SLUGS, homeGameCollections, selectGames } from "../lib/game-collections";

const games = [...FEATURED_GAME_SLUGS, ...TRENDING_GAME_SLUGS, "guess-the-decade", "paranoia-questions"].map((slug) => ({ slug, published: true }));

describe("homepage game collections", () => {
  test("shows six hand-picked featured games and six different trending games", () => {
    const { featured, trending } = homeGameCollections(games);
    expect(featured.map((g) => g.slug)).toEqual(FEATURED_GAME_SLUGS);
    expect(trending.map((g) => g.slug)).toEqual(TRENDING_GAME_SLUGS);
    expect(new Set([...featured, ...trending].map((g) => g.slug)).size).toBe(12);
  });
  test("editable selections cannot duplicate games across sections", () => {
    const { featured, trending } = homeGameCollections(games, "ai-game-master\nai-game-master\nmissing", "ai-game-master,would-you-rather");
    expect(featured).toHaveLength(6);
    expect(trending).toHaveLength(6);
    expect(featured[0].slug).toBe("ai-game-master");
    expect(trending.some((g) => g.slug === "would-you-rather")).toBe(false);
    expect(new Set([...featured, ...trending].map((g) => g.slug)).size).toBe(12);
  });
  test("unpublished games never appear and shortages never introduce duplicates", () => {
    const { featured, trending } = homeGameCollections([{ slug: "would-you-rather", published: false }, { slug: "this-or-that", published: true }]);
    expect(featured.map((g) => g.slug)).toEqual(["this-or-that"]);
    expect(trending).toEqual([]);
  });
  test("footer shows exactly six popular games in the selected order", () => {
    expect(selectGames(games, undefined, POPULAR_GAME_SLUGS).map((g) => g.slug)).toEqual(POPULAR_GAME_SLUGS);
  });
});