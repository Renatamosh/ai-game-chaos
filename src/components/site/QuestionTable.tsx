// The table on the question games page: pick a mood, read the question and tap whoever fits.
// The others point and react. Own names stay in the visitor's browser.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { chime, confetti } from "@/components/site/fun";
import { arm, body, CAST, type Person } from "@/components/site/people";
import type { Mood, MoodId } from "@/data/moods";
import { countTap } from "@/lib/visits";

const KEY = "omg-names";
type Names = Record<string, string>;
/** One reaction round: who was tapped, and what each person says about it. */
interface Hit {
  person: string;
  sayings: Record<string, string>;
}

const AGREE = [
  "Obviously.",
  "Every. Single. Time.",
  "I have screenshots.",
  "No contest.",
  "Called it.",
  "We all know why.",
  "Again?!",
  "Not even close.",
];
const DEFEND = [
  "Excuse me?!",
  "That was ONE time.",
  "Wow. Okay.",
  "I want a recount.",
  "Fair, actually.",
];
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

export function QuestionTable({
  crumbs,
  title,
  lead,
  moods,
  mood: moodId,
  onMood,
}: {
  crumbs: ReactNode;
  title: string;
  lead: string;
  moods: Mood[];
  mood: MoodId;
  onMood: (mood: MoodId) => void;
}) {
  const mood = moods.find((m) => m.id === moodId)!;
  const [turn, setTurn] = useState(0);
  const [hit, setHit] = useState<Hit | null>(null);
  const [names, setNames] = useState<Names>({});
  const [loud, setLoud] = useState(true);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    try {
      setNames(JSON.parse(localStorage.getItem(KEY) ?? "null") ?? {});
    } catch {
      // Damaged or blocked storage: keep the names of the design.
    }
  }, []);
  const rename = (id: string, name: string) => {
    const next = { ...names, [id]: name };
    setNames(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // The names then last until the page is closed.
    }
  };
  const nameOf = (p: Person) => names[p.id]?.trim() || p.name;

  const people = mood.seats.map((i) => CAST[i]);
  const question = mood.questions[turn % mood.questions.length];
  const tap = (person: Person) => {
    countTap();
    const lines = [...AGREE].sort(() => Math.random() - 0.5);
    setHit({
      person: person.id,
      sayings: Object.fromEntries(
        people.map((p, i) => [p.id, p === person ? pick(DEFEND) : lines[i]]),
      ),
    });
    if (loud) chime();
    confetti();
  };
  const chosen = hit && people.find((p) => p.id === hit.person);

  return (
    <section className="table-hero" data-mood={mood.id}>
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1400 800"
        preserveAspectRatio="xMidYMax slice"
        aria-hidden="true"
      >
        {[180, 260, 150, 320, 210, 280, 170, 340, 230, 190, 300, 160, 250, 200].map((h, i) => (
          <rect key={i} x={i * 102 - 10} y={610 - h} width="103" height={h + 200} />
        ))}
      </svg>
      <div className="table-talk gutter">
        {crumbs}
        <h1>{title}</h1>
        {lead && <p className="text-lg sm:text-xl">{lead}</p>}
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Pick a mood">
          {moods.map((m) => (
            <button
              key={m.id}
              className="chip"
              aria-pressed={m.id === mood.id}
              onClick={() => {
                onMood(m.id);
                setTurn(0);
                setHit(null);
              }}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="table-card" aria-live="polite">
          <p className="font-semibold">{chosen ? question : "Tap whoever fits best."}</p>
          <p className="table-question">
            {chosen ? `${nameOf(chosen)}, explain yourself.` : question}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-x-3">
          <button
            className="btn"
            onClick={() => {
              countTap();
              setTurn(turn + 1);
              setHit(null);
            }}
          >
            New question
          </button>
          <button className="quiet" onClick={() => dialog.current?.showModal()}>
            Use your own names
          </button>
          <button className="quiet" aria-pressed={loud} onClick={() => setLoud(!loud)}>
            {loud ? "Sound on" : "Sound off"}
          </button>
        </div>
      </div>
      {/* A phone has room for three. Both are in the page, so nothing jumps while it loads. */}
      <Seats className="max-sm:hidden" people={people} mood={mood.id} {...{ hit, nameOf, tap }} />
      <Seats
        small
        className="sm:hidden"
        people={people.slice(0, 3)}
        mood={mood.id}
        {...{ hit, nameOf, tap }}
      />

      <dialog ref={dialog} aria-labelledby="names-title" className="names">
        <form method="dialog">
          <h2 id="names-title" className="text-3xl">
            Who is at the table?
          </h2>
          <p className="mb-4 mt-1.5 text-muted-foreground">Names stay on this device.</p>
          {CAST.map((p) => (
            <label key={p.id} className="mb-2.5 block font-bold">
              {p.name}’s seat
              <input
                value={names[p.id] ?? ""}
                placeholder={p.name}
                maxLength={14}
                autoComplete="off"
                onChange={(e) => rename(p.id, e.target.value)}
                className="mt-1 block min-h-12 w-full rounded-xl border-2 border-input bg-white px-3.5"
              />
            </label>
          ))}
          <button className="btn mt-2">Done</button>
        </form>
      </dialog>
    </section>
  );
}

const WOOD: Record<MoodId, [string, string]> = {
  friends: ["#ff6f61", "#e9564a"],
  date: ["#d43d72", "#b82b5d"],
  work: ["#2f6bff", "#1f55dd"],
};

function Seats({
  people,
  mood,
  small = false,
  className,
  hit,
  nameOf,
  tap,
}: {
  people: Person[];
  mood: MoodId;
  small?: boolean;
  className: string;
  hit: Hit | null;
  nameOf: (p: Person) => string;
  tap: (p: Person) => void;
}) {
  const width = small ? 620 : 1200;
  const gap = people.length === 2 ? 270 : small ? 200 : 222;
  const x = (i: number) => width / 2 + (i - (people.length - 1) / 2) * gap;
  const target = people.findIndex((p) => p.id === hit?.person);
  const left = (i: number): CSSProperties => ({ left: `${(x(i) / width) * 100}%` });
  return (
    <div className={`table-cast ${className}`}>
      <svg viewBox={`0 50 ${width} 490`} aria-hidden="true">
        {people.map((p, i) => (
          <g
            key={p.id}
            className={`person ${target >= 0 && i !== target ? "laughing" : ""}`}
            transform={`translate(${x(i)} 268) scale(1.3)`}
            onClick={() => tap(p)}
          >
            <g dangerouslySetInnerHTML={{ __html: draw(p, i, target) }} />
          </g>
        ))}
        <path d="M-2000 436H3200V470H-2000Z" fill={WOOD[mood][0]} />
        <path d="M-2000 466H3200V900H-2000Z" fill={WOOD[mood][1]} />
        <g dangerouslySetInnerHTML={{ __html: props(mood, small, x) }} />
      </svg>
      {people.map((p, i) => (
        <button
          key={p.id}
          className="seat"
          style={left(i)}
          aria-pressed={i === target}
          onClick={() => tap(p)}
        >
          {nameOf(p)}
        </button>
      ))}
      {hit &&
        target >= 0 &&
        people.map((p, i) =>
          speaks(i, target, people.length, small) ? (
            <span
              key={`${hit.sayings[p.id]}-${p.id}`}
              className="saying"
              data-own={i === target || undefined}
              style={{
                ...left(i),
                top: `calc(52px + (100% - 52px) * ${p.hair === "bun" ? 0.035 : 0.1})`,
                animationDelay: i === target ? ".5s" : `${0.1 + i * 0.08}s`,
              }}
            >
              {hit.sayings[p.id]}
            </span>
          ) : null,
        )}
    </div>
  );
}

/** Not everyone talks at once: neighbours' speech bubbles would overlap. */
function speaks(i: number, target: number, count: number, small: boolean): boolean {
  if (i === target || count === 2) return true;
  if (small) return Math.abs(i - target) === 1 && (target !== 1 || i === 0);
  return (i - target) % 2 === 0;
}

function draw(p: Person, i: number, target: number): string {
  const towards = target < 0 ? 0 : Math.sign(target - i);
  const mood = target < 0 ? "smile" : towards ? "laugh" : "shock";
  const arms = [-1, 1].map((s) => {
    if (target >= 0 && !towards) return arm(p, s, [s * 98, 84], [s * 104, 6], 0);
    if (towards && s === towards) return arm(p, s, [s * 92, 82], [s * 112, 2], s);
    return arm(p, s, [s * 92, 118], [s * 46, 142], 0);
  });
  const look = towards || (target < 0 ? [1, 1, 0, -1, -1][i] * 0.6 : 0);
  return body(p, mood, look) + arms.join("");
}

const glass = (x: number, color: string) =>
  `<path d="M${x - 17} 372H${x + 17}L${x + 12} 436H${x - 12}Z" fill="#ffffffb0"/><path d="M${x - 15} 390H${x + 15}L${x + 11} 432H${x - 11}Z" fill="${color}"/><path d="M${x + 4} 386L${x + 15} 348" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;

function props(mood: MoodId, small: boolean, x: (i: number) => number): string {
  if (mood === "date") {
    const c = x(0) + 135;
    return `<path d="M${c - 11} 340H${c + 11}V432H${c - 11}Z" fill="#fff"/><path d="M${c} 296Q${c + 17} 322 ${c} 336Q${c - 17} 322 ${c} 296Z" fill="#ff8a1f"/>${glass(c - 51, "#c9124c")}${glass(c + 51, "#c9124c")}`;
  }
  if (mood === "work") {
    const laptops = [0, small ? 1 : 2].map(
      (i) =>
        `<path d="M${x(i) + 66} 376H${x(i) + 150}L${x(i) + 158} 436H${x(i) + 58}Z" fill="#26102b"/><circle cx="${x(i) + 108}" cy="406" r="8" fill="#ffffff99"/>`,
    );
    const m = x(3);
    const mug = `<path d="M${m + 90} 392H${m + 128}V426Q${m + 128} 436 ${m + 118} 436H${m + 100}Q${m + 90} 436 ${m + 90} 426Z" fill="#fff"/><path d="M${m + 128} 400Q${m + 146} 412 ${m + 128} 424" fill="none" stroke="#fff" stroke-width="7"/>`;
    return laptops.join("") + (small ? "" : mug);
  }
  const drinks = glass(x(0) + 108, "#ff8a1f") + glass(x(1) + 108, "#ff2f6d");
  if (small) return drinks;
  const c = x(2) + 110;
  const slices = [-26, -4, 20].map(
    (d) => `<ellipse cx="${c + d}" cy="431" rx="8" ry="3.4" fill="#d8242f"/>`,
  );
  return `${drinks}${glass(x(3) + 108, "#3fdc9b")}<ellipse cx="${c}" cy="436" rx="56" ry="13" fill="#c7762c"/><ellipse cx="${c}" cy="431" rx="50" ry="11" fill="#ffd04a"/>${slices.join("")}`;
}
