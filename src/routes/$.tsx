// Standalone pages made in the CMS (/about, /contact…). Every address no other
// route claims ends up here, so this is also where old addresses get redirected.
import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/Layout";
import { ArticlePage } from "@/components/site/ArticlePage";
import { NotFoundPage } from "@/components/site/blocks";
import { fetchSections, fetchStandalonePage, type StandalonePage } from "@/lib/cms";
import { missingPage } from "@/lib/missing-page";
import {
  crumbSchema,
  pageHead,
  plainHeading,
  resolvePageContent,
  SITE_URL,
  withBrand,
} from "@/lib/page-content";

const crumbs = (page: Pick<StandalonePage, "title" | "slug">) => [
  { name: "Home", path: "/" },
  { name: plainHeading(page.title), path: `/${page.slug}` },
];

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
        crumbSchema(crumbs(page)),
      ],
    });
  },
  notFoundComponent: () => <PageShell head={<NotFoundPage title="This cup is empty." />} />,
  component: StandalonePageView,
});

function StandalonePageView() {
  const { page, content } = Route.useLoaderData();
  return (
    <ArticlePage
      crumbs={crumbs(page)}
      title={page.title}
      image={page.image_url}
      text={page.body}
      content={content}
    />
  );
}
