// The building blocks shared by the public pages.
import type { ReactNode } from "react";
import { Character } from "@/components/site/Character";
import { AccentText } from "@/components/PageContent";
import { GameCard } from "@/components/GameCard";
import type { Category, Game } from "@/lib/cms";
import { useSite, type Look } from "@/lib/site";

export function Section({
  kicker,
  title,
  text,
  action,
  id,
  narrow,
  center,
  children,
}: {
  kicker?: string;
  title?: ReactNode;
  text?: string;
  action?: ReactNode;
  id?: string;
  narrow?: boolean;
  center?: boolean;
  children?: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`mx-auto w-full scroll-mt-4 px-4 pt-16 sm:px-6 sm:pt-20 ${narrow ? "max-w-4xl" : "max-w-[1368px]"}`}
    >
      {(title || action) && (
        <div
          className={`mb-7 flex flex-wrap items-end gap-5 ${center ? "justify-center text-center" : "justify-between"}`}
        >
          <div>
            {kicker && <p className="kicker mb-2">{kicker}</p>}
            {title && <h2 className="title-2">{title}</h2>}
            {text && <p className="mt-2.5 max-w-2xl text-lg text-muted-foreground">{text}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function Crumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3.5">
      <ol className="flex flex-wrap gap-1.5 text-[15px] font-bold text-muted-foreground">
        {items.map((item, i) => (
          <li key={item.path} className="flex gap-1.5">
            {i > 0 && <span aria-hidden="true">›</span>}
            {i < items.length - 1 ? (
              <a href={item.path} className="underline-offset-4 hover:underline">
                {item.name}
              </a>
            ) : (
              <span aria-current="page">{item.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** The top of an inner page: breadcrumbs, H1, intro and a character. */
export function PageHead({
  crumbs,
  pill,
  title,
  look,
  children,
}: {
  crumbs: { name: string; path: string }[];
  pill?: string;
  title: string;
  look?: Look;
  children?: ReactNode;
}) {
  return (
    <div className="mt-9 flex flex-wrap items-center gap-8">
      <div className="min-w-0 flex-1 basis-[min(460px,100%)]">
        <Crumbs items={crumbs} />
        {pill && <p className="pill mb-4">{pill}</p>}
        <h1 className="title-1">
          <AccentText text={title} />
        </h1>
        {children}
      </div>
      {look && (
        <div
          className={`hidden h-56 w-56 place-items-center rounded-[40px] md:grid bg-candy-${look.color}`}
        >
          <Character character={look.character} text={look.text} size={170} />
        </div>
      )}
    </div>
  );
}

export function Facts({ items }: { items: ReactNode[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2.5">
      {items.filter(Boolean).map((item, i) => (
        <li key={i} className="rounded-full bg-secondary px-4 py-1.5 text-[15px] font-extrabold">
          {item}
        </li>
      ))}
    </ul>
  );
}

export function GameGrid({ games }: { games: Game[] }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] gap-5">
      {games.map((g) => (
        <GameCard key={g.slug} game={g} />
      ))}
    </div>
  );
}

/** One game as a wide row, used in line-ups. */
export function GameRow({ game, number, note }: { game: Game; number?: number; note?: string }) {
  const { look } = useSite();
  const { character, text, color } = look(`game:${game.slug}`);
  return (
    <a
      href={`/games/${game.slug}`}
      className={`lift flex items-center gap-4 rounded-3xl px-5 py-4 bg-tint-${color}`}
    >
      <Character character={character} text={text} size={68} />
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <strong className="font-display text-[22px] font-semibold leading-tight">
          {number ? `${number}. ` : ""}
          {game.title}
        </strong>
        <span className="font-bold">
          {[game.category, game.time_label, note].filter(Boolean).join(" · ")}
        </span>
      </span>
      <span className="hidden rounded-full bg-white px-4 py-2 text-[15px] font-extrabold sm:block">
        Play →
      </span>
    </a>
  );
}

export function CategoryCards({ skip }: { skip?: string }) {
  const { categories, gamesIn, look } = useSite();
  const shown = categories.filter((c) => c.slug !== skip);
  if (!shown.length) return null;
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(290px,100%),1fr))] gap-4">
      {shown.map((c: Category) => {
        const { character, text, color } = look(`category:${c.id}`);
        const n = gamesIn(c).length;
        return (
          <a
            key={c.id}
            href={`/categories/${c.slug}`}
            className={`lift flex items-center gap-4 rounded-3xl px-5 py-4 bg-tint-${color}`}
          >
            <Character character={character} text={text} size={64} />
            <span>
              <strong className="block font-display text-[22px] font-semibold">{c.title}</strong>
              <span className="text-[15px] font-bold">
                {n} game{n === 1 ? "" : "s"}
                {c.tagline && ` · ${c.tagline}`}
              </span>
            </span>
          </a>
        );
      })}
    </div>
  );
}

export function PostCard({
  href,
  kicker,
  title,
  text,
  image,
}: {
  href: string;
  kicker: string;
  title: string;
  text?: string | null;
  image?: { src: string; alt: string };
}) {
  return (
    <a
      href={href}
      className="lift flex flex-col gap-2 rounded-[26px] border-2 border-border bg-card p-5 hover:border-primary"
    >
      {image && (
        <img
          src={image.src}
          alt={image.alt}
          loading="lazy"
          className="mb-2 aspect-video w-full rounded-2xl object-cover"
        />
      )}
      <span className="kicker text-[13px]">{kicker}</span>
      <strong className="font-display text-[22px] font-semibold leading-tight">{title}</strong>
      {text && <span className="text-muted-foreground">{text}</span>}
      <span className="mt-auto pt-2 font-extrabold">Read →</span>
    </a>
  );
}

export function PostGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-5">
      {children}
    </div>
  );
}

export function NotFoundPage({ title }: { title: string }) {
  return (
    <div className="mt-9 text-center">
      <h1 className="title-1">{title}</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        That page doesn't exist or has moved.{" "}
        <a href="/games" className="font-bold text-primary underline">
          See all games
        </a>
      </p>
    </div>
  );
}
