// The question lists behind each game. A game plays the list saved in the CMS
// (public.game_content, kind "cms:<bank>"); until one is saved it plays the
// built-in list. Saved items have exactly the same shape as the built-in ones.
import type { GameContent } from "@/lib/cms";
import { DILEMMAS } from "@/data/dilemmas";
import { MEMORY_SYMBOLS, SCRAMBLE_WORDS } from "@/data/brain-games";
import { DARES, TRUTHS, type ChaosLevel } from "@/data/prompts";
import {
  DECADE_CLUES,
  EMOJI_PUZZLES,
  FLAG_ITEMS,
  HOT_TAKES,
  NHIE_PROMPTS,
  THIS_OR_THAT,
  TTAL_SETS,
  VIBES,
  VIBE_QUESTIONS,
} from "@/data/extra-games";
import { KMK_ROUNDS, LYRIC_ROUNDS, MOST_LIKELY_TO, PARANOIA_QUESTIONS } from "@/data/seo-games";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type BankItem = Record<string, any>;

type Choice = { value: string | number | boolean; label: string };
export type BankField =
  | { key: string; label: string; type: "text"; optional?: boolean }
  | { key: string; label: string; type: "percent" }
  | { key: string; label: string; type: "select"; choices: Choice[] }
  | { key: string; label: string; type: "list"; count: number }
  | { key: string; label: string; type: "answers"; count: number };

export interface Bank {
  id: string;
  label: string;
  /** Fewest items the game can be played with. */
  min: number;
  fields: BankField[];
  defaults: BankItem[];
  /** Extra rule on top of "every field is filled in". Returns a problem, or null. */
  check?: (item: BankItem) => string | null;
  /** Reads a row saved by the previous admin, which used other shapes. */
  legacy?: { kind: string; read: (p: BankItem) => BankItem | null };
}

const words = (...list: string[]): Choice[] => list.map((v) => ({ value: v, label: v }));
const LEVELS = words("mild", "spicy", "unhinged");
const answerListed = (item: BankItem) =>
  (item.options as string[]).includes(item.answer)
    ? null
    : "The correct answer must be one of the options";

export interface TruthOrDare {
  kind: "truth" | "dare";
  text: string;
  level: ChaosLevel;
}
export interface Scenario {
  label: string;
  emoji: string;
  blurb: string;
}
export interface VibeResult {
  key: string;
  name: string;
  emoji: string;
  blurb: string;
}

const prompts = (kind: TruthOrDare["kind"], source: Record<ChaosLevel, string[]>): TruthOrDare[] =>
  (["mild", "spicy", "unhinged"] as const).flatMap((level) =>
    source[level].map((text) => ({ kind, text, level })),
  );

export const GAME_BANKS: Record<string, Bank[]> = {
  "memory-match": [
    {
      id: "symbol",
      label: "Card symbols",
      min: 8,
      fields: [{ key: "text", label: "Symbol or emoji", type: "text" }],
      defaults: MEMORY_SYMBOLS.map((text) => ({ text })),
    },
  ],
  "word-scramble": [
    {
      id: "word",
      label: "Words",
      min: 10,
      fields: [{ key: "text", label: "Word", type: "text" }],
      check: (item) =>
        /^[a-z]{3,12}$/i.test(item.text) && new Set(item.text.toLowerCase()).size > 1
          ? null
          : "Use one word of 3 to 12 letters",
      defaults: SCRAMBLE_WORDS.map((text) => ({ text })),
    },
  ],
  "would-you-rather": [
    {
      id: "dilemma",
      label: "Dilemmas",
      min: 2,
      fields: [
        { key: "a", label: "Option A", type: "text" },
        { key: "b", label: "Option B", type: "text" },
        {
          key: "category",
          label: "Category",
          type: "select",
          choices: words("funny", "moral", "extreme", "weird", "work"),
        },
      ],
      defaults: DILEMMAS as unknown as BankItem[],
      legacy: { kind: "dilemma", read: (p) => ({ a: p.a, b: p.b, category: p.category }) },
    },
  ],
  "truth-or-chaos": [
    {
      id: "prompt",
      label: "Truths and dares",
      min: 2,
      fields: [
        { key: "text", label: "Prompt", type: "text" },
        {
          key: "kind",
          label: "Type",
          type: "select",
          choices: [
            { value: "truth", label: "Truth" },
            { value: "dare", label: "Dare" },
          ],
        },
        { key: "level", label: "Level", type: "select", choices: LEVELS },
      ],
      defaults: [...prompts("truth", TRUTHS), ...prompts("dare", DARES)] as unknown as BankItem[],
      legacy: { kind: "prompt", read: (p) => ({ text: p.text, kind: p.kind, level: p.level }) },
    },
  ],
  "red-flag-green-flag": [
    {
      id: "flag",
      label: "Behaviours",
      min: 10,
      fields: [
        { key: "text", label: "Behaviour", type: "text" },
        {
          key: "green",
          label: "Verdict",
          type: "select",
          choices: [
            { value: true, label: "Green flag" },
            { value: false, label: "Red flag" },
          ],
        },
        {
          key: "category",
          label: "Category",
          type: "select",
          choices: words("Dating", "Friendship", "Roommate", "Work"),
        },
      ],
      defaults: FLAG_ITEMS as unknown as BankItem[],
      legacy: {
        kind: "flag",
        read: (p) => ({
          text: p.text,
          green: p.kind === "green",
          category: p.category ?? "Dating",
        }),
      },
    },
  ],
  "hot-take-roulette": [
    {
      id: "take",
      label: "Hot takes",
      min: 2,
      fields: [
        { key: "text", label: "Opinion", type: "text" },
        { key: "baselineAgree", label: "% who agree", type: "percent" },
      ],
      defaults: HOT_TAKES as unknown as BankItem[],
      legacy: {
        kind: "take",
        read: (p) => ({ text: p.text, baselineAgree: p.baselineAgree ?? 50 }),
      },
    },
  ],
  "emoji-movie-decoder": [
    {
      id: "movie",
      label: "Emoji puzzles",
      min: 10,
      fields: [
        { key: "emoji", label: "Emoji", type: "text" },
        { key: "answer", label: "Correct movie", type: "text" },
        { key: "options", label: "Option", type: "list", count: 4 },
      ],
      check: answerListed,
      defaults: EMOJI_PUZZLES as unknown as BankItem[],
      legacy: {
        kind: "movie",
        read: (p) => ({ emoji: p.emoji, answer: p.title, options: p.options }),
      },
    },
  ],
  "vibe-check": [
    {
      id: "question",
      label: "Quiz questions",
      min: 1,
      fields: [
        { key: "q", label: "Question", type: "text" },
        { key: "options", label: "Answer", type: "answers", count: 4 },
      ],
      defaults: VIBE_QUESTIONS as unknown as BankItem[],
    },
    {
      id: "vibe",
      label: "Quiz results",
      min: 2,
      fields: [
        { key: "key", label: "Result code (used by the answers above)", type: "text" },
        { key: "name", label: "Result name", type: "text" },
        { key: "emoji", label: "Emoji", type: "text" },
        { key: "blurb", label: "Description", type: "text" },
      ],
      defaults: Object.entries(VIBES).map(([key, v]) => ({ key, ...v })),
    },
  ],
  "this-or-that": [
    {
      id: "pair",
      label: "Pairs",
      min: 2,
      fields: [
        { key: "a", label: "Option A", type: "text" },
        { key: "b", label: "Option B", type: "text" },
        { key: "aPct", label: "% who pick A", type: "percent" },
        {
          key: "category",
          label: "Category",
          type: "select",
          choices: words("Food", "Life", "Vibes", "Chaos"),
        },
      ],
      defaults: THIS_OR_THAT as unknown as BankItem[],
    },
  ],
  "never-have-i-ever": [
    {
      id: "statement",
      label: "Statements",
      min: 2,
      fields: [
        { key: "text", label: "Statement", type: "text" },
        {
          key: "spice",
          label: "Level",
          type: "select",
          choices: [
            { value: 1, label: "mild" },
            { value: 2, label: "spicy" },
            { value: 3, label: "unhinged" },
          ],
        },
      ],
      defaults: NHIE_PROMPTS as unknown as BankItem[],
    },
  ],
  "two-truths-and-a-lie": [
    {
      id: "set",
      label: "Rounds",
      min: 2,
      fields: [
        { key: "statements", label: "Statement", type: "list", count: 3 },
        {
          key: "lieIndex",
          label: "Which one is the lie",
          type: "select",
          choices: [
            { value: 0, label: "Statement 1" },
            { value: 1, label: "Statement 2" },
            { value: 2, label: "Statement 3" },
          ],
        },
        { key: "hint", label: "Explanation shown after", type: "text", optional: true },
      ],
      defaults: TTAL_SETS as unknown as BankItem[],
    },
  ],
  "guess-the-decade": [
    {
      id: "clue",
      label: "Rounds",
      min: 2,
      fields: [
        { key: "clues", label: "Clue", type: "list", count: 3 },
        {
          key: "decade",
          label: "Decade",
          type: "select",
          choices: words("1950s", "1960s", "1970s", "1980s", "1990s", "2000s", "2010s"),
        },
      ],
      defaults: DECADE_CLUES as unknown as BankItem[],
    },
  ],
  "paranoia-questions": [
    {
      id: "paranoia",
      label: "Questions",
      min: 2,
      fields: [
        { key: "text", label: "Question", type: "text" },
        { key: "level", label: "Level", type: "select", choices: LEVELS },
      ],
      defaults: PARANOIA_QUESTIONS as unknown as BankItem[],
    },
  ],
  "kiss-marry-kill": [
    {
      id: "trio",
      label: "Trios",
      min: 2,
      fields: [
        { key: "theme", label: "Theme", type: "text" },
        { key: "items", label: "Choice", type: "list", count: 3 },
      ],
      check: (item) =>
        new Set(item.items).size === 3 ? null : "The three choices must be different",
      defaults: KMK_ROUNDS as unknown as BankItem[],
    },
  ],
  "finish-the-lyric": [
    {
      id: "lyric",
      label: "Lyrics",
      min: 2,
      fields: [
        { key: "line", label: "Line (use ___ for the missing word)", type: "text" },
        { key: "answer", label: "Missing word", type: "text" },
        { key: "options", label: "Option", type: "list", count: 3 },
        { key: "song", label: "Song", type: "text" },
      ],
      check: answerListed,
      defaults: LYRIC_ROUNDS as unknown as BankItem[],
    },
  ],
  "most-likely-to": [
    {
      id: "likely",
      label: "Prompts",
      min: 2,
      fields: [{ key: "text", label: "Who is most likely to…", type: "text" }],
      defaults: MOST_LIKELY_TO.map((text) => ({ text })),
    },
  ],
  "ai-game-master": [
    {
      id: "scenario",
      label: "Story scenarios",
      min: 1,
      fields: [
        { key: "label", label: "Name", type: "text" },
        { key: "emoji", label: "Emoji", type: "text" },
        { key: "blurb", label: "Teaser", type: "text" },
      ],
      check: (item) => (item.label.length <= 120 ? null : "Keep the name under 120 characters"),
      defaults: [
        {
          label: "Zombie Apocalypse",
          emoji: "🧟",
          blurb: "A city overrun. You have 3 days of supplies and a strange ham radio signal.",
        },
        {
          label: "Office Drama",
          emoji: "💼",
          blurb: "Monday. The Slack is on fire. HR called you in. Something about the printer.",
        },
        {
          label: "Deep-Space Mission",
          emoji: "🚀",
          blurb:
            "Three months from Earth. The AI just asked you a question it shouldn't know how to ask.",
        },
      ],
      legacy: {
        kind: "scenario",
        read: (p) => ({ label: p.label, emoji: p.emoji, blurb: p.blurb }),
      },
    },
  ],
};

export const bankKind = (bank: Bank) => `cms:${bank.id}`;

/** The first problem with an item, in words an editor understands, or null when it is playable. */
export function itemProblem(bank: Bank, item: BankItem): string | null {
  const filled = (v: unknown) => typeof v === "string" && v.trim() !== "";
  for (const f of bank.fields) {
    const v = item[f.key];
    if (f.type === "text" && !f.optional && !filled(v)) return `"${f.label}" is empty`;
    if (f.type === "percent" && !(typeof v === "number" && v >= 0 && v <= 100))
      return `"${f.label}" must be a number from 0 to 100`;
    if (f.type === "select" && !f.choices.some((c) => c.value === v))
      return `Choose a value for "${f.label}"`;
    if (f.type === "list" && !(Array.isArray(v) && v.length === f.count && v.every(filled)))
      return `Fill in all ${f.count} "${f.label}" boxes`;
    if (
      f.type === "answers" &&
      !(
        Array.isArray(v) &&
        v.length >= 2 &&
        v.every((o) => filled(o?.label) && Array.isArray(o.tags) && o.tags.length)
      )
    )
      return "Every answer needs text and at least one result code";
  }
  return bank.check?.(item) ?? null;
}

export function findBank(slug: string, id: string): Bank {
  const bank = GAME_BANKS[slug]?.find((b) => b.id === id);
  if (!bank) throw new Error(`Unknown question list ${slug}/${id}`);
  return bank;
}

/** The items a game should play: the saved list if it is playable, otherwise the built-in one. */
export function bankItems<T>(slug: string, id: string, rows: GameContent[]): T[] {
  const bank = findBank(slug, id);
  const saved = rows
    .filter((r) => r.kind === bankKind(bank))
    .map((r) => r.payload as BankItem)
    .filter((item) => !itemProblem(bank, item));
  return (saved.length >= bank.min ? saved : bank.defaults) as T[];
}

/** A random position different from the current one (or the same one when there is no other). */
export function nextIndex(current: number, length: number): number {
  if (length < 2) return 0;
  const n = Math.floor(Math.random() * (length - 1));
  return n >= current ? n + 1 : n;
}

// ---------- bulk import ----------

export function blankItem(bank: Bank): BankItem {
  return Object.fromEntries(
    bank.fields.map((f) => {
      if (f.type === "percent") return [f.key, 50];
      if (f.type === "select") return [f.key, f.choices[0].value];
      if (f.type === "list") return [f.key, Array.from({ length: f.count }, () => "")];
      if (f.type === "answers")
        return [f.key, Array.from({ length: f.count }, () => ({ label: "", tags: [] }))];
      return [f.key, ""];
    }),
  );
}

export function canImport(bank: Bank): boolean {
  return !bank.fields.some((f) => f.type === "answers");
}

/** Column names in the order the importer reads them. */
export function importColumns(bank: Bank): string[] {
  return bank.fields.flatMap((f) =>
    f.type === "list"
      ? Array.from({ length: f.count }, (_, i) => `${f.label} ${i + 1}`)
      : [f.label],
  );
}

/** CSV with quotes, or lines pasted from a spreadsheet (tabs) or typed with | between columns. */
export function parseTable(text: string, isCsv: boolean): string[][] {
  const clean = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  if (!isCsv) {
    return clean
      .split("\n")
      .filter((l) => l.trim())
      .map((l) => l.split(l.includes("\t") ? "\t" : "|").map((c) => c.trim()));
  }
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const delimiter =
    (clean.split("\n")[0].match(/;/g)?.length ?? 0) >
    (clean.split("\n")[0].match(/,/g)?.length ?? 0)
      ? ";"
      : ",";
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (quoted) {
      if (c === '"' && clean[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"' && !cell.trim()) {
      quoted = true;
      cell = "";
    } else if (c === delimiter) {
      row.push(cell.trim());
      cell = "";
    } else if (c === "\n") {
      row.push(cell.trim());
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  row.push(cell.trim());
  rows.push(row);
  return rows.filter((r) => r.some(Boolean));
}

export function importItems(
  bank: Bank,
  table: string[][],
): { items: BankItem[]; problems: string[] } {
  const columns = importColumns(bank);
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();
  const hasHeader = table.length > 0 && same(table[0][0] ?? "", columns[0]);
  const items: BankItem[] = [];
  const problems: string[] = [];
  table.slice(hasHeader ? 1 : 0).forEach((cells, i) => {
    const line = i + (hasHeader ? 2 : 1);
    const item = blankItem(bank);
    let at = 0;
    let problem: string | null = null;
    for (const f of bank.fields) {
      if (f.type === "list") {
        item[f.key] = Array.from({ length: f.count }, () => cells[at++] ?? "");
        continue;
      }
      const cell = cells[at++] ?? "";
      if (f.type === "text") item[f.key] = cell;
      if (f.type === "percent" && cell) item[f.key] = Number(cell.replace("%", ""));
      if (f.type === "select" && cell) {
        const choice = f.choices.find((c) => same(c.label, cell) || same(String(c.value), cell));
        if (choice) item[f.key] = choice.value;
        else
          problem = `"${cell}" is not a valid ${f.label.toLowerCase()} (use ${f.choices.map((c) => c.label).join(", ")})`;
      }
    }
    problem ??= itemProblem(bank, item);
    if (problem) problems.push(`Line ${line}: ${problem}`);
    else items.push(item);
  });
  return { items, problems };
}

/** Rows typed into the old "Game content" tab, which the games never read. */
export function legacyItems(bank: Bank, rows: GameContent[], current: BankItem[]): BankItem[] {
  if (!bank.legacy) return [];
  const { kind, read } = bank.legacy;
  const key = (item: BankItem) => String(item[bank.fields[0].key]).trim().toLowerCase();
  const seen = new Set(current.map(key));
  return rows
    .filter((r) => r.kind === kind)
    .map((r) => read(r.payload))
    .filter((item): item is BankItem => {
      if (!item || itemProblem(bank, item) || seen.has(key(item))) return false;
      seen.add(key(item));
      return true;
    });
}
