// The top level: types of games (/party-games) and standalone pages made in the CMS (/about).
// Every address no other route claims ends up here, so this is also where old addresses get redirected.
import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage } from "@/components/site/ArticlePage";
import { CategoryPage, categoryHead, loadCategory } from "@/components/site/CategoryPage";
import { ContactForm } from "@/components/site/ContactForm";
import { NotFound } from "@/components/site/NotFound";
import { builtInKey } from "@/lib/built-in";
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
import { useSite } from "@/lib/site";

const crumbs = (page: Pick<StandalonePage, "title" | "slug">) => [
  { name: "Home", path: "/" },
  { name: plainHeading(page.title), path: `/${page.slug}` },
];

export const Route = createFileRoute("/$")({
  loader: async ({ params }) => {
    const slug = (params._splat ?? "").replace(/\/+$/, "");
    const top = slug.includes("/") ? "" : slug;
    const category = await loadCategory(top);
    if (category) return { category };
    const page = top ? await fetchStandalonePage(top) : null;
    if (!page) return missingPage(`/${slug}`);
    return { page, content: resolvePageContent(page.page_key, await fetchSections(page.page_key)) };
  },
  head: ({ loaderData }) => {
    if (!loaderData)
      return {
        meta: [{ title: "Page not found | OMG Games" }, { name: "robots", content: "noindex" }],
      };
    if (loaderData.category) return categoryHead(loaderData.category);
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
        {
          "@type": page.page_key === builtInKey("contact") ? "ContactPage" : "WebPage",
          name,
          url,
        },
        crumbSchema(crumbs(page)),
      ],
    });
  },
  notFoundComponent: NotFound,
  component: TopLevelPage,
});

function TopLevelPage() {
  const data = Route.useLoaderData();
  const { hasPrivacyPolicy } = useSite();
  if (data.category) return <CategoryPage data={data.category} />;
  const { page, content } = data;
  return (
    <ArticlePage
      crumbs={crumbs(page)}
      title={page.title}
      image={page.image_url}
      text={page.body}
      content={content}
      after={
        page.page_key === builtInKey("contact") && <ContactForm privacyLink={hasPrivacyPolicy} />
      }
    />
  );
}
