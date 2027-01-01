import { getRouteApi, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { InlineEditor } from "@/components/InlineEditor";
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

const useSiteName = () => useShared().siteSettings?.site_name || "OMG Games";

function SiteHeader() {
  const name = useSiteName();
  const link =
    "inline-flex min-h-11 items-center whitespace-nowrap decoration-[3px] underline-offset-[5px] hover:underline aria-[current=page]:underline";
  return (
    <header className="gutter flex flex-wrap items-center gap-x-4 py-3 sm:gap-x-8">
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
        <a href="/#categories" className={`${link} max-[350px]:hidden`}>
          Categories
        </a>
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
  const { siteSettings, footerSections = [], clusters = [] } = useShared();
  const { categories, hasPrivacyPolicy } = useSite();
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
  const links = categories.map((c): [string, string] => [c.title, `/categories/${c.slug}`]);
  return (
    <footer className="gutter mt-16 border-t-2 border-border pb-8 pt-12 lg:mt-24">
      <div className="grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="col-span-2 max-w-sm lg:col-span-1">
          <p className="text-[26px] font-black tracking-[-0.04em]">{name}</p>
          {intro && <p className="mt-2 text-muted-foreground">{intro}</p>}
        </div>
        {column("Play together", links.slice(0, half))}
        {column("More games", [...links.slice(half), ["All games", "/games"]])}
        {column("Read", [
          ["Blog", "/blog"],
          ...clusters.map((c): [string, string] => [c.title, `/clusters/${c.slug}`]),
          ...pageLinks(footerSections),
        ])}
      </div>
      <p className="mt-10 flex flex-wrap justify-between gap-3 text-[15px] text-muted-foreground">
        <span>
          © {new Date().getFullYear()} {name}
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
