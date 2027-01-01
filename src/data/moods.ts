import { getSection, type PageSection } from "@/lib/cms";

// The three moods at the table on /categories/question-games.
export type MoodId = "friends" | "date" | "work";

export interface Mood {
  id: MoodId;
  label: string;
  /** Who sits at the table, as places in CAST. */
  seats: number[];
  questions: string[];
  title: string;
  text: string;
  games: string;
  more: { label: string; href: string };
}

export const MOODS: Mood[] = [
  {
    id: "friends",
    label: "Friends",
    seats: [0, 1, 2, 3, 4],
    questions: [
      "Who is most likely to text their ex tonight?",
      "Who is most likely to start dancing first?",
      "Who is most likely to get us all thrown out?",
      "Who is most likely to cry at a dog advert?",
      "Who is most likely to say “one more” at 2am?",
    ],
    title: "Question games to play with friends",
    text: "Party games for adults that need one phone and no setup. Read a question out loud, point at someone and let the table argue.",
    games: "most-likely-to never-have-i-ever truth-or-chaos paranoia-questions",
    more: { label: "All party games", href: "/categories/party-games" },
  },
  {
    id: "date",
    label: "Date night",
    seats: [1, 0],
    questions: [
      "Who fell for the other one first?",
      "Who is most likely to steal the last bite?",
      "Who takes longer to get ready?",
      "Who is more stubborn in an argument?",
    ],
    title: "Question games for couples",
    text: "Fun questions for date night, long drives and quiet evenings in. Some are sweet, some start a debate, and all of them beat scrolling.",
    games: "would-you-rather red-flag-green-flag this-or-that vibe-check",
    more: { label: "All couples games", href: "/categories/couples-games" },
  },
  {
    id: "work",
    label: "Work team",
    seats: [3, 2, 0, 4, 1],
    questions: [
      "Who is most likely to talk for five minutes on mute?",
      "Who is most likely to reply “quick question” and mean an hour?",
      "Who is most likely to run this place one day?",
      "Who is most likely to have 90 tabs open?",
    ],
    title: "Icebreaker games for work",
    text: "Quick icebreakers for team meetings, video calls and new starters. Each one takes a few minutes, and nobody has to share anything awkward.",
    games: "this-or-that two-truths-and-a-lie most-likely-to hot-take-roulette",
    more: { label: "All icebreaker games", href: "/categories/icebreaker-games" },
  },
];

/** The moods with the texts saved in the CMS. */
export function savedMoods(sections: PageSection[]): Mood[] {
  return MOODS.map((m) => {
    const table = getSection(sections, `table:${m.id}`);
    const below = getSection(sections, `mood:${m.id}`);
    const questions = (table?.body ?? "")
      .split("\n")
      .map((q) => q.trim())
      .filter(Boolean);
    return {
      ...m,
      label: table?.title || m.label,
      questions: questions.length ? questions : m.questions,
      title: below?.title || m.title,
      text: below?.body || m.text,
      games: below?.subtitle || m.games,
      more:
        below?.cta_label && below.cta_href
          ? { label: below.cta_label, href: below.cta_href }
          : m.more,
    };
  });
}
