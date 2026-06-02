import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { GAMES } from "@/data/games";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-extrabold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-chaos text-primary-foreground shadow-glow">
            🎮
          </span>
          <span className="text-lg">
            <span className="text-gradient-chaos">OMG</span> Games
          </span>
        </Link>
        <nav className="flex items-center gap-1 text-sm sm:gap-4">
          <Link to="/games" className="rounded-md px-2 py-1 text-foreground/80 hover:text-foreground">
            Games
          </Link>
          <Link to="/blog" className="rounded-md px-2 py-1 text-foreground/80 hover:text-foreground">
            Blog
          </Link>
          <Link
            to="/games/daily-challenge"
            className="rounded-md bg-gradient-acid px-3 py-1.5 font-semibold text-acid-foreground shadow-acid"
          >
            Daily ⚡
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/60 bg-background/60">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3">
        <div>
          <div className="font-extrabold text-lg">
            <span className="text-gradient-chaos">OMG</span> Games
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            Instant fun, AI-powered browser games. No installs. No nonsense.
          </p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Games</h3>
          <ul className="space-y-2 text-sm">
            {GAMES.map((g) => (
              <li key={g.slug}>
                <Link to="/games/$slug" params={{ slug: g.slug }} className="hover:text-primary">
                  {g.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Read</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/blog" className="hover:text-primary">Blog</Link></li>
            <li><Link to="/games" className="hover:text-primary">All games</Link></li>
            <li><Link to="/" className="hover:text-primary">Home</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} OMG Games. Built for chaos.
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
    </div>
  );
}
