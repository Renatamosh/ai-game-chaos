import type { Game } from "@/lib/cms";
import { useImageAlt } from "@/lib/use-image-alt";

const CARD_COLORS = ["bg-game-peach", "bg-game-mint", "bg-game-sky", "bg-game-lilac", "bg-game-butter"];

export function GameCard({ game }: { game: Game }) {
  const imageAlt = useImageAlt();
  const colorIndex = Math.abs([...game.slug].reduce((total, letter) => total + letter.charCodeAt(0), 0)) % CARD_COLORS.length;
  const color = CARD_COLORS[colorIndex] ?? "bg-game-peach";

  return (
    <a
      href={`/games/${game.slug}`}
      className="card-tilt group relative flex flex-col overflow-hidden rounded-3xl border border-border/80 bg-card shadow-sm"
    >
      <div className={`relative flex h-32 items-center justify-center overflow-hidden ${color}`}>
        {game.image_url ? (
          <img src={game.image_url} alt={imageAlt(`game:${game.slug}`, game.title)} className="h-full w-full object-cover" />
        ) : (
          <>
            <span aria-hidden="true" className="absolute -left-5 -top-7 h-20 w-20 rounded-full bg-card/45" />
            <span aria-hidden="true" className="absolute -bottom-8 -right-3 h-24 w-24 rounded-full bg-card/50" />
            <span className="relative text-5xl transition-transform duration-200 group-hover:scale-105">{game.emoji}</span>
          </>
        )}
        <span className="absolute right-4 top-4 rounded-full border border-border/50 bg-card/90 px-3 py-1 text-xs font-bold text-foreground">
          {game.category}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-xl font-semibold leading-tight group-hover:text-primary">{game.title}</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{game.tagline}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm">
          <span className="text-muted-foreground">{game.time_label}</span>
          <span className="rounded-full bg-secondary px-3 py-1.5 font-bold text-secondary-foreground group-hover:bg-primary group-hover:text-primary-foreground">
            Play now <span aria-hidden="true">→</span>
          </span>
        </div>
      </div>
    </a>
  );
}
