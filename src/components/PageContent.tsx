// Renders the CMS-managed parts of a public page.
import type { ReactNode } from "react";
import { renderMarkdown, type PageContent } from "@/lib/page-content";

/** `allowH1` is set for text saved in the CMS; older text keeps the page title as its only H1. */
export function Markdown({
  text,
  className = "",
  allowH1 = false,
}: {
  text: string;
  className?: string;
  allowH1?: boolean;
}) {
  return (
    <div
      className={`cms-content ${className}`}
      // Only admins can write the text these pages render.
      dangerouslySetInnerHTML={{ __html: renderMarkdown(text, allowH1) }}
    />
  );
}

/** Heading text where *word* is shown in the accent colour. */
export function AccentText({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*[^*]+\*)/g).map((part, i) =>
        /^\*[^*]+\*$/.test(part) ? (
          <span key={i} className="text-gradient-chaos">
            {part.slice(1, -1)}
          </span>
        ) : (
          part
        ),
      )}
    </>
  );
}

export function QuickAnswer({ content }: { content: PageContent }) {
  const { title, body } = content.answer;
  if (!body) return null;
  return (
    <section>
      {title && <h2 className="title-2 mb-4">{title}</h2>}
      <div className="rounded-[24px] border-l-8 border-candy-yellow bg-card px-6 py-5">
        <Markdown allowH1 text={body} />
      </div>
    </section>
  );
}

/**
 * The quick answer, sections and FAQs of a page. `answerShown` is for pages that place the
 * quick answer themselves; children go between the sections and the FAQs.
 */
export function PageBody({
  content,
  name,
  answerShown = false,
  children,
}: {
  content: PageContent;
  /** Names the page in the FAQ heading. */
  name?: string;
  answerShown?: boolean;
  children?: ReactNode;
}) {
  const { answer, blocks, faqs } = content;
  const shownFaqs = faqs.filter((f) => f.q.trim() && f.a.trim());
  const hasAnswer = Boolean(answer.body) && !answerShown;
  if (!hasAnswer && !blocks.length && !shownFaqs.length && !children) return null;
  return (
    <div className="mx-auto max-w-4xl space-y-12 px-4 pt-16 sm:px-6">
      {hasAnswer && <QuickAnswer content={content} />}
      {blocks.map((b) => (
        <section key={b.id}>
          {b.title && (
            <h2 className="title-2">
              <AccentText text={b.title} />
            </h2>
          )}
          {b.image_url && (
            <img
              src={b.image_url}
              alt={b.image_alt}
              loading="lazy"
              className="mt-4 w-full rounded-[24px] border-2 border-border object-cover"
            />
          )}
          {b.body && <Markdown allowH1 text={b.body} className="mt-4" />}
          {b.cta_label && b.cta_href && (
            <a href={b.cta_href} className="btn mt-5">
              {b.cta_label}
            </a>
          )}
        </section>
      ))}
      {children}
      {shownFaqs.length > 0 && (
        <section>
          <h2 className="title-2 text-center">
            {name ? `${name}: questions, answered` : "Questions, answered"}
          </h2>
          <div className="mt-7 space-y-3">
            {shownFaqs.map((f, i) => (
              <details
                key={f.id}
                open={i === 0}
                className="rounded-[22px] border-2 border-border bg-card px-5 py-4"
              >
                <summary className="cursor-pointer font-display text-xl font-semibold">
                  {f.q}
                </summary>
                <Markdown allowH1 text={f.a} className="mt-3" />
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
