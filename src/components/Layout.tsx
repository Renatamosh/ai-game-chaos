import { getRouteApi, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { InlineEditor } from "@/components/InlineEditor";
import { Character } from "@/components/site/Character";
import { getSection, type Cluster, type PageSection, type SiteSettings } from "@/lib/cms";
import { NewsletterPopup } from "@/components/site/NewsletterPopup";
import { popupSettings, PRIVACY_PATH } from "@/lib/newsletter";
import { useSite } from "@/lib/site";

interface Shared {
  siteSettings?: SiteSettings;
  footerSections?: PageSection[];
  clusters?: Cluster[];
}
const useShared = (): Shared => getRouteApi("__root__").useLoaderData() ?? {};

function SiteName({ accent }: { accent: string }) {
  const [first, ...rest] = (useShared().siteSettings?.site_name || "OMG Games").split(" ");
  return (
    <span>
      <span className={accent}>{first}</span> {rest.join(" ")}
    </span>
  );
}

function SiteHeader() {
  const link = "hover:text-primary aria-[current=page]:text-primary";
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <Link
        to="/"
        className="flex items-center gap-2.5 font-display text-[28px] font-bold sm:text-[34px]"
      >
        <Character character="mug" size={48} />
        <SiteName accent="text-coral" />
      </Link>
      <nav
        aria-label="Main"
        className="flex flex-wrap items-center gap-x-5 gap-y-1 font-bold sm:gap-x-8 sm:text-lg"
      >
        <Link to="/games" className={link}>
          Games
        </Link>
        <a href="/#break-planner" className={link}>
          The menu
        </a>
        <a href="/games/daily-challenge" className={link}>
          Daily challenge
        </a>
        <Link to="/blog" className={link}>
          Blog
        </Link>
        <a href="/#break-planner" className="btn hidden rounded-[18px] lg:inline-flex">
          Take a break
        </a>
      </nav>
    </header>
  );
}

function SurpriseBanner() {
  const { games } = useSite();
  const saved = getSection(useShared().footerSections ?? [], "surprise");
  if (saved && !saved.title && !saved.body) return null;
  return (
    <section className="mx-auto w-full max-w-[1368px] px-4 pt-24 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-[36px] bg-candy-yellow px-6 py-9 sm:px-12">
        <div className="flex items-center gap-5">
          <Character character="mug" size={90} />
          <div>
            <p className="font-display text-3xl font-bold leading-tight sm:text-[44px]">
              {saved?.title || "Got a minute right now?"}
            </p>
            <p className="mt-2 text-lg">{saved?.body || "That's enough for one game. Go on."}</p>
          </div>
        </div>
        <a
          href="/games"
          className="btn text-lg"
          onClick={(e) => {
            const game = games[Math.floor(Math.random() * games.length)];
            // Without scripts, or before the games are known, this is a link to all games.
            if (game) e.currentTarget.href = `/games/${game.slug}`;
          }}
        >
          {saved?.cta_label || "Surprise me with a game →"}
        </a>
      </div>
    </section>
  );
}

function SiteFooter() {
  const { siteSettings, footerSections = [], clusters = [] } = useShared();
  const { categories, games, hasPrivacyPolicy } = useSite();
  const intro = getSection(footerSections, "intro") ?? getSection(footerSections, "tagline");
  const picked = (getSection(footerSections, "popular-games")?.body ?? "")
    .split(/[\s,]+/)
    .flatMap((slug) => games.filter((g) => g.slug === slug));
  const column = (label: string, links: [string, string][]) => (
    <nav aria-label={label} className="flex flex-col gap-2.5 text-[17px]">
      <strong className="mb-1 font-display text-xl font-semibold">{label}</strong>
      {links.map(([name, href]) => (
        <a key={href} href={href} className="underline-offset-4 hover:underline">
          {name}
        </a>
      ))}
    </nav>
  );
  return (
    <footer className="mt-24 bg-plum px-6 pb-10 pt-16 text-cream sm:px-12">
      <div className="mx-auto flex max-w-[1320px] flex-wrap justify-between gap-12">
        <div className="flex max-w-md flex-1 basis-[min(320px,100%)] flex-col gap-3.5">
          <Link to="/" className="font-display text-[32px] font-bold">
            <SiteName accent="text-candy-yellow" />
          </Link>
          <p className="text-lg opacity-90">
            {intro?.body ||
              siteSettings?.site_tagline ||
              "Small games, sized for your coffee break. No installs, no sign-up."}
          </p>
        </div>
        {column("Categories", [
          ...categories.map((c): [string, string] => [c.title, `/categories/${c.slug}`]),
          ["All games", "/games"],
        ])}
        {picked.length > 0 &&
          column(
            "Popular games",
            picked.map((g): [string, string] => [g.title, `/games/${g.slug}`]),
          )}
        {column("Read", [
          ["Blog", "/blog"],
          ...clusters.map((c): [string, string] => [c.title, `/clusters/${c.slug}`]),
          ...pageLinks(footerSections),
        ])}
      </div>
      <p className="mx-auto mt-12 flex max-w-[1320px] flex-wrap justify-between gap-3 border-t border-cream/20 pt-6 text-[15px] opacity-85">
        <span>
          © {new Date().getFullYear()} {siteSettings?.site_name || "OMG Games"}
        </span>
        {hasPrivacyPolicy && (
          <a href={PRIVACY_PATH} className="underline underline-offset-4">
            Privacy policy
          </a>
        )}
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

/** Every public page: `head` sits in the panel with the menu, the rest follows below it. */
export function PageShell({
  head,
  banner = true,
  children,
}: {
  head?: ReactNode;
  banner?: boolean;
  children?: ReactNode;
}) {
  const { hasPrivacyPolicy } = useSite();
  const popup = popupSettings(getSection(useShared().footerSections ?? [], "newsletter"));
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <div className="relative overflow-hidden px-2.5 pt-3 sm:px-6 sm:pt-8">
        <div
          aria-hidden="true"
          className="absolute -left-40 -top-44 h-[380px] w-[380px] rounded-full bg-[#FFD27A]"
        />
        <div
          aria-hidden="true"
          className="absolute -right-36 -top-16 h-[280px] w-[520px] rounded-[160px] bg-[#BFE3DA]"
        />
        <div className="relative mx-auto max-w-[1320px] rounded-[28px] border-4 border-border bg-[#FFFBF5] px-4 pb-8 pt-5 sm:rounded-[48px] sm:px-10 sm:pb-14 sm:pt-9 lg:px-14">
          <SiteHeader />
          {head}
        </div>
      </div>
      <main className="flex-1">
        {children}
        {banner && <SurpriseBanner />}
      </main>
      <SiteFooter />
      <NewsletterPopup popup={popup} privacyLink={hasPrivacyPolicy} />
      <InlineEditor />
    </div>
  );
}
