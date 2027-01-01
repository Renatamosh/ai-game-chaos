import { describe, expect, test } from "bun:test";
import { PLAYER_GROUPS, POPULAR_GAMES, pickGames } from "../lib/game-collections";
import content from "../data/site-content.json";

const slugs = (games) => games.map((g) => g.slug);

describe("homepage game suggestions", () => {
  test("every suggested game exists, and no list repeats one", () => {
    for (const list of [...PLAYER_GROUPS.map((g) => g.games), POPULAR_GAMES]) {
      expect(slugs(pickGames(content.games, list))).toEqual(list.split(" "));
    }
  });

  test("games keep the picked order, without repeats or unknown games", () => {
    const games = [{ slug: "a" }, { slug: "b" }, { slug: "c" }];
    expect(slugs(pickGames(games, "c, a\nmissing a,c"))).toEqual(["c", "a"]);
    expect(pickGames(games, "")).toEqual([]);
  });
});
