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

export function GameHeading({
  content,
  labelSuffix,
  status,
}: {
  content: PageContent;
  labelSuffix?: string;
  status?: ReactNode;
}) {
  const label = [content.label, labelSuffix].filter(Boolean).join(" · ");
  return (
    <>
      {label && (
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">{label}</p>
      )}
      <h1 className="mt-2 text-4xl font-extrabold sm:text-5xl">
        <AccentText text={content.h1} />
      </h1>
      {(content.lead || status) && (
        <p className="mt-3 text-muted-foreground">
          {content.lead} {status}
        </p>
      )}
    </>
  );
}

export function PageBody({
  content,
  width = "max-w-3xl",
}: {
  content: PageContent;
  width?: string;
}) {
  const { answer, blocks, faqs } = content;
  const shownFaqs = faqs.filter((f) => f.q.trim() && f.a.trim());
  if (!answer.body && !blocks.length && !shownFaqs.length) return null;
  return (
    <div className={`mx-auto ${width} space-y-10 px-4 py-10`}>
      {answer.body && (
        <section className="rounded-3xl border border-border bg-game-butter p-6">
          {answer.title && <h2 className="text-xl font-extrabold">{answer.title}</h2>}
          <Markdown allowH1 text={answer.body} className={answer.title ? "mt-2" : ""} />
        </section>
      )}
      {blocks.map((b) => (
        <section key={b.id}>
          {b.title && (
            <h2 className="text-2xl font-extrabold">
              <AccentText text={b.title} />
            </h2>
          )}
          {b.image_url && (
            <img
              src={b.image_url}
              alt={b.image_alt}
              loading="lazy"
              className="mt-4 w-full rounded-2xl border border-border object-cover"
            />
          )}
          {b.body && <Markdown allowH1 text={b.body} className="mt-4" />}
          {b.cta_label && b.cta_href && (
            <a
              href={b.cta_href}
              className="mt-5 inline-block rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground shadow-glow"
            >
              {b.cta_label}
            </a>
          )}
        </section>
      ))}
      {shownFaqs.length > 0 && (
        <section>
          <h2 className="text-2xl font-extrabold">Frequently asked questions</h2>
          <div className="mt-4 space-y-3">
            {shownFaqs.map((f) => (
              <details key={f.id} className="rounded-2xl border border-border bg-card p-4">
                <summary className="cursor-pointer font-bold">{f.q}</summary>
                <Markdown allowH1 text={f.a} className="mt-3" />
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
