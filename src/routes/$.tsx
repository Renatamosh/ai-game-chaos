// Standalone pages made in the CMS (/about, /contact…). Every address no other
// route claims ends up here, so this is also where old addresses get redirected.
import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { AccentText, Markdown, PageBody } from "@/components/PageContent";
import { fetchSections, fetchStandalonePage } from "@/lib/cms";
import { missingPage } from "@/lib/missing-page";
import {
  pageHead,
  plainHeading,
  resolvePageContent,
  SITE_URL,
  withBrand,
} from "@/lib/page-content";

export const Route = createFileRoute("/$")({
  loader: async ({ params }) => {
    const slug = (params._splat ?? "").replace(/\/+$/, "");
    const page = slug && !slug.includes("/") ? await fetchStandalonePage(slug) : null;
    if (!page) return missingPage(`/${slug}`);
    return { page, content: resolvePageContent(page.page_key, await fetchSections(page.page_key)) };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return {
        meta: [{ title: "Page not found | OMG Games" }, { name: "robots", content: "noindex" }],
      };
    const { page, content } = loaderData;
    const name = plainHeading(page.title);
    const url = `${SITE_URL}/${page.slug}`;
    return pageHead({
      path: `/${page.slug}`,
      title: content.seo.title || withBrand(name),
      description:
        content.seo.description ||
        `${name} — OMG Games, free browser games with no download and no signup.`,
      image: page.image_url,
      content,
      schema: [
        { "@type": "WebPage", name, url },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name, item: url },
          ],
        },
      ],
    });
  },
  notFoundComponent: () => (
    <PageShell>
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-3xl font-bold">Page not found</h1>
        <p className="mt-2 text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link to="/games" className="mt-6 inline-block font-bold text-primary underline">
          See all games
        </Link>
      </div>
    </PageShell>
  ),
  component: StandalonePageView,
});

function StandalonePageView() {
  const { page, content } = Route.useLoaderData();
  return (
    <PageShell>
      <article className="mx-auto max-w-3xl px-4 pt-16">
        <h1 className="text-4xl font-extrabold leading-tight sm:text-5xl">
          <AccentText text={page.title} />
        </h1>
        {page.image_url && (
          <img
            src={page.image_url}
            alt={content.alts.cover || plainHeading(page.title)}
            className="mt-8 aspect-video w-full rounded-2xl border border-border object-cover"
          />
        )}
        <Markdown text={page.body} className="mt-8" allowH1={content.managed} />
      </article>
      <PageBody content={content} />
    </PageShell>
  );
}
