// The list of cards beside the editor, in the order of the page.
import { useEffect, useState, type RefObject } from "react";

const cards = (root: HTMLElement | null) =>
  [...(root?.querySelectorAll<HTMLElement>("[data-card]") ?? [])].filter((c) => c.dataset.card);

export function Outline({ of }: { of: RefObject<HTMLElement | null> }) {
  const [names, setNames] = useState<string[]>([]);
  useEffect(() => {
    const read = () =>
      setNames((old) => {
        const now = cards(of.current).map((c) => c.dataset.card!);
        return now.join("|") === old.join("|") ? old : now;
      });
    read();
    const watch = new MutationObserver(read);
    if (of.current) watch.observe(of.current, { childList: true });
    return () => watch.disconnect();
  }, [of]);
  return (
    <nav aria-label="Parts of this page" className="sticky top-48 max-lg:hidden">
      <p className="mb-1 font-extrabold">On this page</p>
      <ol>
        {names.map((name, i) => (
          <li key={`${i}-${name}`}>
            <button
              className="py-1 text-left leading-tight text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              onClick={() => cards(of.current)[i]?.scrollIntoView({ block: "start" })}
            >
              {name}
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
