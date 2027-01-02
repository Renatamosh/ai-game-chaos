// One layout for everything that is read rather than played: blog posts, guides and your own pages.
import type { ReactNode } from "react";
import { PageShell } from "@/components/Layout";
import { AccentText, Markdown, PageBody, QuickAnswer } from "@/components/PageContent";
import { Band, Crumbs, Facts } from "@/components/site/blocks";
import type { Crumb, PageContent } from "@/lib/page-content";

export function ArticlePage({
  crumbs,
  kicker,
  title,
  lead,
  facts = [],
  image,
  text,
  content,
  after,
  children,
}: {
  crumbs: Crumb[];
  kicker?: string;
  title: string;
  lead?: string | null;
  facts?: ReactNode[];
  image?: string | null;
  text: string;
  content: PageContent;
  /** Shown right below the text. */
  after?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <PageShell
      head={
        <Band className="py-10 md:py-16">
          <div className="mx-auto max-w-3xl">
            <Crumbs items={crumbs} />
            {kicker && <p className="mb-2 font-semibold capitalize">{kicker}</p>}
            <h1 className="title-1">
              <AccentText text={title} />
            </h1>
            {lead && <p className="mt-5 text-xl">{lead}</p>}
            {facts.some(Boolean) && <Facts items={facts} />}
          </div>
        </Band>
      }
    >
      <article className="mx-auto max-w-[calc(48rem+36px)] space-y-10 px-[18px] pt-12">
        {image && (
          <img
            src={image}
            alt={content.alts.cover || title.replace(/\*/g, "")}
            className="aspect-video w-full rounded-[22px] object-cover"
          />
        )}
        <QuickAnswer content={content} />
        <Markdown text={text} allowH1={content.managed} />
        {after}
      </article>
      <PageBody content={content} answerShown />
      {children}
    </PageShell>
  );
}
