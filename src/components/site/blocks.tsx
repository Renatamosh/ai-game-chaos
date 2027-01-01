// The building blocks shared by the public pages.
import type { CSSProperties, ReactNode } from "react";
import { AccentText } from "@/components/PageContent";
import { GameCard, GamePicture } from "@/components/GameCard";
import { categoryColor, categoryPicture } from "@/lib/art";
import type { Game } from "@/lib/cms";
import { useSite } from "@/lib/site";

/** A coloured band across the page. */
export function Band({
  color = "#fff1ea",
  className = "",
  children,
}: {
  color?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`gutter ${className}`} style={{ backgroundColor: color } as CSSProperties}>
      {children}
    </section>
  );
}

export function Section({
  title,
  text,
  id,
  children,
}: {
  title?: ReactNode;
  text?: string;
  id?: string;
  children?: ReactNode;
}) {
  return (
    <section id={id} className="gutter scroll-mt-4 pt-16 lg:pt-24">
      {title && (
        <div className="mb-7">
          <h2 className="title-2">{title}</h2>
          {text && <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{text}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Crumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-3">
      <ol className="flex flex-wrap gap-x-1.5 font-semibold">
        {items.map((item, i) => (
          <li key={item.path} className="flex items-center gap-1.5">
            {i > 0 && <span aria-hidden="true">/</span>}
            {i < items.length - 1 ? (
              <a href={item.path} className="py-1.5 underline underline-offset-4">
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

/** The top of an inner page: breadcrumbs, H1 and intro, with the picture of a category beside it. */
export function PageHead({
  crumbs,
  pill,
  title,
  color,
  category,
  children,
}: {
  crumbs: { name: string; path: string }[];
  pill?: string;
  title: string;
  color?: string;
  /** Slug of the category whose colour and picture to use. */
  category?: string;
  children?: ReactNode;
}) {
  return (
    <Band
      color={color ?? (category ? categoryColor(category) : undefined)}
      className={
        category ? "grid items-end gap-x-12 md:min-h-[390px] md:grid-cols-[1.25fr_1fr]" : ""
      }
    >
      <div className={`py-9 ${category ? "self-center max-md:pb-4" : "max-w-4xl md:py-14"}`}>
        <Crumbs items={crumbs} />
        {pill && <p className="mb-2 font-semibold">{pill}</p>}
        <h1 className="title-1">
          <AccentText text={title} />
        </h1>
        {children}
      </div>
      {category && (
        <img
          src={categoryPicture(category)}
          alt=""
          width={320}
          height={230}
          className="mx-auto w-full max-w-sm md:max-w-none"
        />
      )}
    </Band>
  );
}

export function Facts({ items }: { items: ReactNode[] }) {
  return (
    <ul className="mt-4 flex flex-wrap gap-2">
      {items.filter(Boolean).map((item, i) => (
        <li key={i} className="rounded-xl bg-white/70 px-3.5 py-1.5 font-bold">
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Posters in rows of four, or of three when that fills the rows. */
export function GameGrid({ games }: { games: Game[] }) {
  const three = games.length % 3 === 0 && games.length % 4 !== 0;
  return (
    <div
      className={`grid grid-cols-2 gap-3.5 sm:gap-5 lg:gap-6 ${three ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}
    >
      {games.map((g) => (
        <GameCard key={g.slug} game={g} square={three} />
      ))}
    </div>
  );
}

/** One game as a line with a small picture. */
export function GameRow({ game }: { game: Game }) {
  return (
    <a href={`/games/${game.slug}`} className="group flex items-center gap-4 py-2">
      <GamePicture game={game} className="h-16 w-16 shrink-0 rounded-[14px]" />
      <span className="leading-snug">
        <strong className="block text-[19px] font-extrabold decoration-[3px] underline-offset-4 group-hover:underline">
          {game.title}
        </strong>
        <span className="text-muted-foreground">{game.tagline}</span>
      </span>
    </a>
  );
}

/** Every category with its picture. */
export function CategoryCards() {
  const { categories } = useSite();
  return (
    <div className="grid grid-cols-2 gap-x-3.5 gap-y-7 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-9">
      {categories.map((c) => (
        <a key={c.id} href={`/categories/${c.slug}`} className="group leading-snug">
          <span
            className="block overflow-hidden rounded-[22px] transition-transform group-hover:-translate-y-1.5 motion-reduce:transform-none"
            style={{ backgroundColor: categoryColor(c.slug) }}
          >
            <img
              src={categoryPicture(c.slug)}
              alt=""
              width={320}
              height={230}
              loading="lazy"
              className="block h-auto w-full"
            />
          </span>
          <h3 className="mb-0.5 mt-3.5 text-xl leading-tight decoration-[3px] underline-offset-4 group-hover:underline sm:text-[23px]">
            {c.title}
          </h3>
          <span className="text-muted-foreground">{c.tagline}</span>
        </a>
      ))}
    </div>
  );
}

/** The other categories as plain links, at the end of a page. */
export function MoreCategories({ skip }: { skip?: string }) {
  const shown = useSite().categories.filter((c) => c.slug !== skip);
  if (!shown.length) return null;
  return (
    <Section title="More categories">
      <p className="flex flex-wrap gap-x-8 gap-y-1">
        {shown.map((c) => (
          <a
            key={c.id}
            href={`/categories/${c.slug}`}
            className="text-xl font-extrabold leading-[44px] underline decoration-2 underline-offset-[6px]"
          >
            {c.title}
          </a>
        ))}
      </p>
    </Section>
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
    <a href={href} className="group flex flex-col gap-1.5 border-t-2 border-border pt-4">
      {image && (
        <img
          src={image.src}
          alt={image.alt}
          loading="lazy"
          className="mb-2 aspect-video w-full rounded-2xl object-cover"
        />
      )}
      <span className="text-[15px] font-semibold capitalize text-muted-foreground">{kicker}</span>
      <strong className="text-[22px] font-extrabold leading-tight decoration-[3px] underline-offset-4 group-hover:underline">
        {title}
      </strong>
      {text && <span className="text-muted-foreground">{text}</span>}
    </a>
  );
}

export function PostGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-x-8 gap-y-9">
      {children}
    </div>
  );
}

export function NotFoundPage({ title }: { title: string }) {
  return (
    <Band className="py-20 text-center">
      <h1 className="title-1">{title}</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        That page doesn't exist or has moved.{" "}
        <a href="/games" className="font-bold text-primary underline">
          See all games
        </a>
      </p>
    </Band>
  );
}
