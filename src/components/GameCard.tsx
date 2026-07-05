import type { Game } from "@/lib/cms";

export function GameCard({ game }: { game: Game }) {
  return (
    <a
      href={`/games/${game.slug}`}
      className="card-tilt group relative flex flex-col gap-3 overflow-hidden rounded-2xl border border-border bg-card p-5 shadow-sm"
    >
      {game.image_url && (
        <img src={game.image_url} alt={game.title} className="-mx-5 -mt-5 mb-1 h-32 w-[calc(100%+2.5rem)] object-cover" />
      )}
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
        <span className="text-muted-foreground">{game.time_label}</span>
        <span className="font-semibold text-primary group-hover:underline">Play Now →</span>
      </div>
    </a>
  );
}
