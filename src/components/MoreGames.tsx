import type { GameMeta } from "@/data/games";
import { otherGames } from "@/data/games";
import { GameCard } from "./GameCard";

export function MoreGames({ slug }: { slug: string }) {
  const others: GameMeta[] = otherGames(slug, 3);
  return (
    <section className="mx-auto max-w-6xl px-4 py-12">
      <h2 className="mb-6 text-2xl font-extrabold">More games like this</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {others.map((g) => <GameCard key={g.slug} game={g} />)}
      </div>
    </section>
  );
}
