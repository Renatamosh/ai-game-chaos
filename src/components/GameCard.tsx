import { Link } from "@tanstack/react-router";
import type { GameMeta } from "@/data/games";

export function GameCard({ game }: { game: GameMeta }) {
  return (
    <Link
      to="/games/$slug"
      params={{ slug: game.slug }}
      className="card-tilt group relative flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <span className="text-4xl">{game.emoji}</span>
        <span className="rounded-full border border-border bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
          {game.category}
        </span>
      </div>
      <div>
        <h3 className="text-lg font-bold leading-tight group-hover:text-primary">{game.title}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{game.tagline}</p>
      </div>
      <div className="mt-auto flex items-center justify-between pt-2 text-sm">
        <span className="text-muted-foreground">{game.time}</span>
        <span className="font-semibold text-primary group-hover:underline">Play Now →</span>
      </div>
    </Link>
  );
}
