// The people on the sofa in the homepage banner. Who sits there follows "Who is playing?".
// On the 404 page one person is left, next to an empty seat.
import { arm, body, CAST, type Mood } from "@/components/site/people";
import type { GroupId } from "@/lib/game-collections";

type Holding = "phone" | "laptop" | "";
type Seat = [person: number, x: number, mood: Mood, look: number, holding?: Holding];
const SEATS: Record<GroupId | "lost", Seat[]> = {
  lost: [[3, -190, "shock", 1, "phone"]],
  one: [[1, 0, "smile", 0, "phone"]],
  two: [
    [1, -82, "laugh", 1, "phone"],
    [0, 88, "smile", -1],
  ],
  few: [
    [0, -228, "laugh", 1],
    [2, -76, "laugh", 1],
    [4, 76, "smile", -1, "phone"],
    [3, 228, "laugh", -1],
  ],
  team: [
    [3, -180, "smile", 1],
    [2, 0, "smile", 0, "laptop"],
    [0, 180, "laugh", -1],
  ],
};

const PHONE =
  '<rect x="-20" y="58" width="40" height="66" rx="8" fill="#26102b"/><rect x="-15" y="64" width="30" height="50" rx="4" fill="#fff"/>';
const LAPTOP =
  '<path d="M-56 76H56L64 142H-64Z" fill="#26102b"/><circle cy="108" r="8" fill="#fff9"/>';

function person([index, x, mood, look, holding = ""]: Seat): string {
  const p = CAST[index];
  const arms = [-1, 1]
    .map((s) => arm(p, s, [s * 92, 112], holding ? [s * 24, 96] : [s * 46, 138], 0))
    .join("");
  return `<g transform="translate(${381 + x} 238) scale(1.22)">${body(p, mood, look)}${holding === "phone" ? PHONE : ""}${arms}${holding === "laptop" ? LAPTOP : ""}</g>`;
}

export function Sofa({ group }: { group: GroupId | "lost" }) {
  return (
    <svg viewBox="0 0 800 590" aria-hidden="true" className="block w-full overflow-visible">
      <circle cx="400" cy="262" r="250" fill="#fff" opacity=".5" />
      <path d="M744 590V150" stroke="#26102b" strokeWidth="8" />
      <path d="M696 160L716 78H772L792 160Z" fill="#ff2f6d" />
      <rect x="66" y="208" width="630" height="270" rx="56" fill="#e9564a" />
      <path d="M381 222V420" stroke="#d3473c" strokeWidth="5" />
      <g dangerouslySetInnerHTML={{ __html: SEATS[group].map(person).join("") }} />
      <rect x="70" y="424" width="622" height="104" rx="30" fill="#ff6f61" />
      <rect x="26" y="316" width="86" height="222" rx="42" fill="#ff8375" />
      <rect x="650" y="316" width="86" height="222" rx="42" fill="#ff8375" />
      <path d="M84 536V572M678 536V572" stroke="#26102b" strokeWidth="14" strokeLinecap="round" />
      <path d="M-1200 580H2400V700H-1200Z" fill="#ffc94d" />
    </svg>
  );
}
