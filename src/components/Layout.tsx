import { Link, getRouteApi } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchGames, fetchSiteSettings, fetchSections, getSection } from "@/lib/cms";
import { InlineEditor } from "@/components/InlineEditor";
import { POPULAR_GAME_SLUGS, selectGames } from "@/lib/game-collections";

export function SiteHeader() {
  const shared = getRouteApi("__root__").useLoaderData();
  const { data: settings } = useQuery({ queryKey: ["site-settings"], queryFn: fetchSiteSettings, initialData: shared?.siteSettings });
  const name = settings?.site_name ?? "OMG Games";
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/" className="flex items-center gap-2.5 tracking-tight">
          <span className="grid h-10 w-10 place-items-center rounded-2xl border border-primary/10 bg-game-peach text-xl shadow-sm">
            🎮
          </span>
          <span className="font-display text-xl font-semibold">
            <span className="text-primary">{name.split(" ")[0]}</span> {name.split(" ").slice(1).join(" ") || "Games"}
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm sm:gap-2">
          <Link to="/games" className="rounded-full px-3 py-2 font-bold text-foreground/75 hover:bg-secondary hover:text-foreground">
            Games
          </Link>
          <Link to="/blog" className="rounded-full px-3 py-2 font-bold text-foreground/75 hover:bg-secondary hover:text-foreground">
            Blog
          </Link>
          <a
            href="/games/daily-challenge"
            className="rounded-full bg-acid px-4 py-2 font-extrabold text-acid-foreground shadow-sm transition-transform hover:-translate-y-0.5"
          >
            Daily ⚡
          </a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const shared = getRouteApi("__root__").useLoaderData();
  const { data: settings } = useQuery({ queryKey: ["site-settings"], queryFn: fetchSiteSettings, initialData: shared?.siteSettings });
  const { data: games } = useQuery({ queryKey: ["nav-games"], queryFn: fetchGames, initialData: shared?.navGames });
  const { data: footerSections } = useQuery({ queryKey: ["sections", "footer"], queryFn: () => fetchSections("footer"), initialData: shared?.footerSections });
  const intro = getSection(footerSections ?? [], "intro") ?? getSection(footerSections ?? [], "tagline");
  const popular = getSection(footerSections ?? [], "popular-games");
  const popularGames = selectGames(games ?? [], popular?.body, POPULAR_GAME_SLUGS);
  const tagline = intro?.body || settings?.site_tagline || "Instant fun, AI-powered browser games. No installs. No nonsense.";
  const name = settings?.site_name ?? "OMG Games";
  return (
    <footer className="mt-20 border-t border-border/80 bg-secondary/30">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3">
        <div>
          <div className="font-display text-xl font-semibold">
            <span className="text-primary">{name.split(" ")[0]}</span> {name.split(" ").slice(1).join(" ") || "Games"}
          </div>
          <p className="mt-3 max-w-xs text-sm leading-6 text-muted-foreground">{tagline}</p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Games</h3>
          <ul className="space-y-2 text-sm">
            {popularGames.map((g) => (
              <li key={g.slug}>
                <a href={`/games/${g.slug}`} className="hover:text-primary">{g.title}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Read</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/blog" className="hover:text-primary">Blog</Link></li>
            <li><Link to="/clusters/$slug" params={{ slug: "party-games" }} className="hover:text-primary">Party games</Link></li>
            <li><Link to="/clusters/$slug" params={{ slug: "browser-games" }} className="hover:text-primary">Browser games</Link></li>
            <li><Link to="/clusters/$slug" params={{ slug: "ai-games" }} className="hover:text-primary">AI games</Link></li>
            <li><Link to="/clusters/$slug" params={{ slug: "daily-challenges" }} className="hover:text-primary">Daily challenges</Link></li>
            <li><Link to="/games" className="hover:text-primary">All games</Link></li>
            <li><Link to="/" className="hover:text-primary">Home</Link></li>
            <li><Link to="/domain-for-sale" className="hover:text-primary">This domain is for sale</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {name}. Built for chaos.
      </div>
    </footer>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <InlineEditor />
    </div>
  );
}
