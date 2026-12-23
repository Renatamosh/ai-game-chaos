// Turns the questions of a game into lists for its page, so readers and search engines
// see the same questions the game asks. Quiz games keep their answers behind a click.
import type { GameContent } from "@/lib/cms";
import { bankItems, type BankItem } from "@/lib/question-banks";

export interface QuestionLists {
  groups: { title: string; items: string[] }[];
  /** Quiz rounds with their answer. */
  rounds: { question: string; answer: string }[];
}

const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);
const upper = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

function groupBy(items: BankItem[], key: string, line: (item: BankItem) => string) {
  const groups = new Map<string, string[]>();
  for (const item of items) {
    const title = upper(String(item[key]));
    groups.set(title, [...(groups.get(title) ?? []), line(item)]);
  }
  return [...groups].map(([title, list]) => ({ title, items: [...new Set(list)] }));
}

export function questionLists(slug: string, rows: GameContent[]): QuestionLists {
  const bank = (id: string) => bankItems<BankItem>(slug, id, rows);
  const groups = (list: QuestionLists["groups"]) => ({ groups: list, rounds: [] });
  const rounds = (list: QuestionLists["rounds"]) => ({ groups: [], rounds: list });
  const text = (item: BankItem) => item.text as string;
  switch (slug) {
    case "would-you-rather":
      return groups(
        groupBy(
          bank("dilemma"),
          "category",
          (d) => `Would you rather ${lower(d.a)} or ${lower(d.b)}?`,
        ),
      );
    case "this-or-that":
      return groups(groupBy(bank("pair"), "category", (d) => `${d.a} or ${lower(d.b)}?`));
    case "most-likely-to":
      return groups([
        { title: "", items: bank("likely").map((x) => `Who is most likely to ${x.text}?`) },
      ]);
    case "hot-take-roulette":
      return groups([{ title: "", items: bank("take").map(text) }]);
    case "red-flag-green-flag":
      return groups(groupBy(bank("flag"), "category", text));
    case "never-have-i-ever":
      return groups(
        groupBy(
          bank("statement").map((x) => ({
            ...x,
            level: ["Mild", "Spicy", "Unhinged"][x.spice - 1] ?? "More",
          })),
          "level",
          text,
        ),
      );
    case "paranoia-questions":
      return groups(groupBy(bank("paranoia"), "level", text));
    case "truth-or-chaos":
      return groups(
        groupBy(
          bank("prompt").map((x) => ({ ...x, list: `${x.level} ${x.kind}s` })),
          "list",
          text,
        ),
      );
    case "kiss-marry-kill":
      return groups([
        { title: "", items: bank("trio").map((r) => `${r.theme}: ${r.items.join(", ")}`) },
      ]);
    case "two-truths-and-a-lie":
      return rounds(
        bank("set").map((t) => ({
          question: t.statements.map((s: string, i: number) => `${i + 1}. ${s}`).join(" "),
          answer: `The lie is number ${t.lieIndex + 1}. ${t.hint ?? ""}`.trim(),
        })),
      );
    case "emoji-movie-decoder":
      return rounds(
        bank("movie").map((e) => ({
          question: `${e.emoji} (${e.options.join(" / ")})`,
          answer: e.answer,
        })),
      );
    case "guess-the-decade":
      return rounds(bank("clue").map((d) => ({ question: d.clues.join(" "), answer: d.decade })));
    default:
      return groups([]);
  }
}
