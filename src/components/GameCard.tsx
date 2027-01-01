import type { Game } from "@/lib/cms";
import { lettering, poster } from "@/lib/art";
import { useSite } from "@/lib/site";

/** The picture of a game: its cover image from the CMS, or else its drawn poster. */
export function GamePicture({ game, className = "" }: { game: Game; className?: string }) {
  const { alt } = useSite();
  const src = game.image_url || poster(game.slug);
  if (!src) return <span className={`block bg-plum ${className}`} />;
  return (
    <img
      src={src}
      // The name of the game stands next to every drawn poster.
      alt={game.image_url ? alt(`game:${game.slug}`, game.title) : ""}
      loading="lazy"
      className={`object-cover ${className}`}
    />
  );
}

/** A game as a poster. */
export function GameCard({ game, square }: { game: Game; square?: boolean }) {
  return (
    <a
      href={`/games/${game.slug}`}
      className={`lift relative aspect-[5/6.4] overflow-hidden rounded-[22px] bg-plum text-center text-white ${square ? "lg:aspect-square" : ""}`}
    >
      <GamePicture game={game} className="absolute inset-0 h-full w-full" />
      <span className="absolute inset-x-0 bottom-0 bg-[linear-gradient(#0000,#000d_48%)] px-3 pb-4 pt-16 text-[clamp(1.35rem,2.5vw,2.1rem)] leading-none">
        <span className={`block text-balance ${lettering(game.slug)}`}>{game.title}</span>
        {game.time_label && (
          <span className="mt-2 block text-[15px] font-bold leading-tight">{game.time_label}</span>
        )}
      </span>
    </a>
  );
}
