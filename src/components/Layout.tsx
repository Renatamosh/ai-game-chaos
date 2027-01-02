import { getRouteApi, Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { InlineEditor } from "@/components/InlineEditor";
import { categoryColor, categoryPicture } from "@/lib/art";
import { getSection, type PageSection, type SiteSettings } from "@/lib/cms";
import { NewsletterPopup } from "@/components/site/NewsletterPopup";
import { pickGames } from "@/lib/game-collections";
import { popupSettings } from "@/lib/newsletter";
import { FOOTER_ARTICLES, useSite } from "@/lib/site";

interface Shared {
  siteSettings?: SiteSettings;
  footerSections?: PageSection[];
}
const useShared = (): Shared => getRouteApi("__root__").useLoaderData() ?? {};

const useSiteName = () => useShared().siteSettings?.site_name || "OMG Games";

/** In the menu by name, because most people look for these. The rest are under "Game types". */
const MENU_TYPES = "party-games couples-games icebreaker-games";
/** In the footer: the games with the most searches. */
const FOOTER_GAMES =
  "would-you-rather daily-challenge never-have-i-ever truth-or-chaos this-or-that most-likely-to";

/** Every type of game. The links are in the page before the menu opens, so Google follows them. */
function GameTypes({ className }: { className: string }) {
  const { categories } = useSite();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent) {
        if (e.key !== "Escape") return;
        box.current?.querySelector("button")?.focus();
      } else if (box.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    for (const type of ["click", "keydown", "focusin"]) document.addEventListener(type, close);
    return () => {
      for (const type of ["click", "keydown", "focusin"]) document.removeEventListener(type, close);
    };
  }, [open]);
  return (
    <div ref={box}>
      <button
        type="button"
        className={`${className} gap-1`}
        aria-expanded={open}
        aria-controls="game-types-menu"
        onClick={() => setOpen(!open)}
      >
        Game types
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 stroke-[3] transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      <div
        id="game-types-menu"
        hidden={!open}
        className="gutter absolute inset-x-0 top-full z-40 max-h-[75svh] overflow-y-auto border-b-2 border-border bg-background pb-6 pt-3 shadow-[0_18px_30px_-18px_#26102b55]"
      >
        <ul className="grid gap-x-5 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <li key={c.id}>
              <a href={`/${c.slug}`} className="group flex items-center gap-3 py-1.5 leading-tight">
                <span
                  className="w-[76px] shrink-0 overflow-hidden rounded-[14px]"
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
                <span>
                  <strong className="block text-lg font-extrabold decoration-[3px] underline-offset-4 group-hover:underline">
                    {c.title}
                  </strong>
                  <span className="text-[15px] font-normal text-muted-foreground">{c.tagline}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function SiteHeader() {
  const name = useSiteName();
  const menu = pickGames(useSite().categories, MENU_TYPES);
  const link =
    "inline-flex min-h-11 items-center whitespace-nowrap decoration-[3px] underline-offset-[5px] hover:underline aria-[current=page]:underline";
  return (
    <header className="gutter relative flex flex-wrap items-center gap-x-4 py-3 sm:gap-x-8">
      <Link
        to="/"
        className="whitespace-nowrap text-[22px] font-black tracking-[-0.04em] sm:text-[31px]"
      >
        {name}
      </Link>
      <nav
        aria-label="Main"
        className="flex items-center gap-x-3.5 text-[15px] font-bold sm:gap-x-6 sm:text-lg"
      >
        <GameTypes className={link} />
        {menu.map((c) => (
          <a key={c.id} href={`/${c.slug}`} className={`${link} max-lg:hidden`}>
            {c.title}
          </a>
        ))}
        <Link to="/games" className={link}>
          All games
        </Link>
        <Link to="/blog" className={link}>
          Blog
        </Link>
      </nav>
    </header>
  );
}

function SiteFooter() {
  const { siteSettings, footerSections = [] } = useShared();
  const { games, categories, reading, legal } = useSite();
  const name = useSiteName();
  const intro = getSection(footerSections, "intro")?.body || siteSettings?.site_tagline;
  const column = (label: string, links: [string, string][]) => (
    <nav aria-label={label}>
      <strong className="mb-1 block text-xl font-extrabold">{label}</strong>
      {links.map(([name, href]) => (
        <a key={href} href={href} className="block py-1.5 underline-offset-4 hover:underline">
          {name}
        </a>
      ))}
    </nav>
  );
  const half = Math.ceil(categories.length / 2);
  const links = categories.map((c): [string, string] => [c.title, `/${c.slug}`]);
  return (
    <footer className="gutter mt-16 border-t-2 border-border pb-8 pt-12 lg:mt-24">
      <div className="grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-4 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.35fr]">
        <div className="col-span-2 max-w-sm md:col-span-4 lg:col-span-1">
          <p className="text-[26px] font-black tracking-[-0.04em]">{name}</p>
          {intro && <p className="mt-2 text-muted-foreground">{intro}</p>}
        </div>
        {column("Play together", links.slice(0, half))}
        {column("More games", [...links.slice(half), ["All games", "/games"]])}
        {column(
          "Popular games",
          pickGames(games, FOOTER_GAMES).map((g) => [g.title, `/games/${g.slug}`]),
        )}
        {column("Ideas and guides", [
          ...FOOTER_ARTICLES.filter(([, slug]) => reading.includes(slug)).map(
            ([name, slug]): [string, string] => [name, `/blog/${slug}`],
          ),
          ["All articles", "/blog"],
          ...pageLinks(footerSections),
        ])}
      </div>
      <p className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-[15px] text-muted-foreground">
        <span className="mr-auto max-sm:w-full">
          © {new Date().getFullYear()} {name}
        </span>
        {legal.map((p) => (
          <a key={p.slug} href={`/${p.slug}`} className="underline underline-offset-4">
            {p.name}
          </a>
        ))}
        <a href="/domain-for-sale" className="underline underline-offset-4">
          This domain is for sale
        </a>
      </p>
    </footer>
  );
}

/** Extra footer links typed in Site settings, one per line: "About | /about". */
function pageLinks(sections: PageSection[]): [string, string][] {
  return (getSection(sections, "links")?.body ?? "")
    .split("\n")
    .map((line) => line.split("|").map((part) => part.trim()))
    .filter(([name, href]) => name && /^(\/|https?:\/\/)/.test(href ?? ""))
    .map(([name, href]) => [name, href]);
}

/** Every public page: `head` is the coloured band under the menu, the rest follows below it. */
export function PageShell({ head, children }: { head?: ReactNode; children?: ReactNode }) {
  const { hasPrivacyPolicy } = useSite();
  const popup = popupSettings(getSection(useShared().footerSections ?? [], "newsletter"));
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip text-[17px]">
      <SiteHeader />
      <main className="flex-1">
        {head}
        {children}
      </main>
      <SiteFooter />
      <NewsletterPopup popup={popup} privacyLink={hasPrivacyPolicy} />
      <InlineEditor />
    </div>
  );
}
