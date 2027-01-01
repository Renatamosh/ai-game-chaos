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
      <Markdown allowH1 text={body} className="text-xl" />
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
  links = [],
  children,
}: {
  content: PageContent;
  /** Names the page in the FAQ heading. */
  name?: string;
  answerShown?: boolean;
  /** Articles to read next, shown beside the FAQs. */
  links?: { title: string; href: string }[];
  children?: ReactNode;
}) {
  const { answer, blocks, faqs } = content;
  const shownFaqs = faqs.filter((f) => f.q.trim() && f.a.trim());
  const hasAnswer = Boolean(answer.body) && !answerShown;
  return (
    <>
      {(hasAnswer || blocks.length > 0 || children) && (
        <div className="gutter pt-16 lg:pt-24">
          <div className="max-w-3xl space-y-12">
            {hasAnswer && <QuickAnswer content={content} />}
            {blocks.map((b) => (
              <section key={b.id}>
                {b.title && (
                  <h2 className="text-[1.9rem] leading-tight">
                    <AccentText text={b.title} />
                  </h2>
                )}
                {b.image_url && (
                  <img
                    src={b.image_url}
                    alt={b.image_alt}
                    loading="lazy"
                    className="mt-4 w-full rounded-[22px] object-cover"
                  />
                )}
                {b.body && <Markdown allowH1 text={b.body} className="mt-3" />}
                {b.cta_label && b.cta_href && (
                  <a href={b.cta_href} className="btn mt-5">
                    {b.cta_label}
                  </a>
                )}
              </section>
            ))}
            {children}
          </div>
        </div>
      )}
      {shownFaqs.length > 0 && (
        <section className="gutter mt-16 grid gap-x-16 gap-y-8 bg-peach py-14 lg:mt-24 lg:grid-cols-2 lg:py-20">
          <div>
            <h2 className="title-2">{name ? `${name}: good to know` : "Good to know"}</h2>
            {links.length > 0 && (
              <>
                <p className="mb-1 mt-4 text-lg">From the blog:</p>
                <ul>
                  {links.map((l) => (
                    <li key={l.href}>
                      <a
                        href={l.href}
                        className="inline-block py-1.5 text-lg font-bold underline underline-offset-4"
                      >
                        {l.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <div>
            {shownFaqs.map((f, i) => (
              <details key={f.id} open={i === 0} className="border-b-2 border-plum/15 py-4">
                <summary className="cursor-pointer text-xl font-extrabold">{f.q}</summary>
                <Markdown allowH1 text={f.a} className="mt-2" />
              </details>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
