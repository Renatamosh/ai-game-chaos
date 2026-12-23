import { Character } from "@/components/site/Character";
import type { Game } from "@/lib/cms";
import { cupSize, useSite } from "@/lib/site";

export function GameCard({ game }: { game: Game }) {
  const { look, alt } = useSite();
  const key = `game:${game.slug}`;
  const { character, text, color } = look(key);
  return (
    <a
      href={`/games/${game.slug}`}
      className="lift flex flex-col gap-2.5 rounded-[26px] border-2 border-border bg-card p-4"
    >
      <span
        className={`relative grid h-[132px] place-items-center overflow-hidden rounded-[18px] bg-candy-${color}`}
      >
        {game.image_url ? (
          <img
            src={game.image_url}
            alt={alt(key, game.title)}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <Character character={character} text={text} size={104} />
        )}
        {game.time_label && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white px-2.5 py-1 text-sm font-extrabold">
            {cupSize(game.time_label)}
          </span>
        )}
      </span>
      <strong className="font-display text-[22px] font-semibold leading-tight">{game.title}</strong>
      <span className="text-muted-foreground">{game.tagline}</span>
      <span className="mt-auto flex items-center justify-between gap-2 pt-1">
        <span className="text-[15px] font-bold text-muted-foreground">
          {[game.category, game.time_label].filter(Boolean).join(" · ")}
        </span>
        <span className="rounded-full bg-plum px-3.5 py-1.5 text-[15px] font-extrabold text-cream">
          Play →
        </span>
      </span>
    </a>
  );
}
