// One layout for everything that is read rather than played: blog posts, guides and your own pages.
import type { ReactNode } from "react";
import { PageShell } from "@/components/Layout";
import { AccentText, Markdown, PageBody, QuickAnswer } from "@/components/PageContent";
import { Crumbs, Facts } from "@/components/site/blocks";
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
  children?: ReactNode;
}) {
  return (
    <PageShell
      head={
        <div className="mx-auto mt-9 max-w-4xl">
          <Crumbs items={crumbs} />
          {kicker && <p className="kicker mb-3 text-[15px]">{kicker}</p>}
          <h1 className="font-display text-4xl font-bold leading-[1.08] sm:text-6xl">
            <AccentText text={title} />
          </h1>
          {lead && <p className="mt-4 text-xl text-muted-foreground">{lead}</p>}
          {facts.some(Boolean) && <Facts items={facts} />}
        </div>
      }
    >
      <article className="mx-auto max-w-4xl space-y-10 px-4 pt-14 sm:px-6">
        {image && (
          <img
            src={image}
            alt={content.alts.cover || title.replace(/\*/g, "")}
            className="aspect-video w-full rounded-[28px] border-2 border-border object-cover"
          />
        )}
        <QuickAnswer content={content} />
        <Markdown text={text} allowH1={content.managed} />
      </article>
      <PageBody content={content} answerShown />
      {children}
    </PageShell>
  );
}
