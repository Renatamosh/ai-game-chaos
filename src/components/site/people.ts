// The five friends of the design, drawn as SVG markup. Each person is drawn around their
// collarbone (0,0). Everything here is fixed markup: no text from visitors goes into it.
export type Mood = "smile" | "laugh" | "shock";
export interface Person {
  id: string;
  name: string;
  skin: string;
  shade: string;
  top: string;
  topD: string;
  hair: "fade" | "long" | "bun" | "crop" | "curls";
  hc: string;
  ear?: string;
  beard?: boolean;
  glasses?: boolean;
}
type Point = [number, number];

export const CAST: Person[] = [
  {
    id: "theo",
    name: "Theo",
    skin: "#8d5637",
    shade: "#6f3f26",
    top: "#ffd23f",
    topD: "#e0a80c",
    hair: "fade",
    hc: "#1c1015",
    beard: true,
  },
  {
    id: "maya",
    name: "Maya",
    skin: "#f2b48c",
    shade: "#d98f66",
    top: "#1f4fff",
    topD: "#1236c4",
    hair: "long",
    hc: "#a3321a",
    ear: "#ffd23f",
  },
  {
    id: "priya",
    name: "Priya",
    skin: "#b9774a",
    shade: "#985a33",
    top: "#ff2f6d",
    topD: "#c9124c",
    hair: "bun",
    hc: "#22121f",
    ear: "#fff",
    glasses: true,
  },
  {
    id: "sam",
    name: "Sam",
    skin: "#f7c9a6",
    shade: "#e0a27c",
    top: "#0c9f7b",
    topD: "#07765a",
    hair: "crop",
    hc: "#d79a3c",
  },
  {
    id: "noor",
    name: "Noor",
    skin: "#d99a6c",
    shade: "#b9774a",
    top: "#7a3cf0",
    topD: "#5a22c4",
    hair: "curls",
    hc: "#3a1c12",
    ear: "#ff8a3d",
  },
];
/** What is behind the head, and what is in front of it. */
const HAIR: Record<Person["hair"], [string, string]> = {
  fade: [
    "",
    `<path d="M-35 -74C-38 -112 -18 -122 2 -121C26 -121 38 -106 35 -74C31 -84 30 -92 26 -95C10 -99 -12 -99 -26 -94C-30 -90 -31 -82 -35 -74Z"/>`,
  ],
  long: [
    `<path d="M-44 -70C-46 -128 46 -128 44 -70C46 -30 58 0 50 34C28 46 -30 46 -50 34C-58 0 -42 -30 -44 -70Z"/>`,
    `<path d="M-35 -60C-38 -108 -16 -120 6 -118C32 -116 38 -92 35 -58C28 -70 20 -88 6 -99C-4 -84 -24 -76 -35 -60Z"/>`,
  ],
  bun: [
    `<circle cx="0" cy="-128" r="21"/><path d="M-38 -60C-44 -124 44 -124 38 -60L34 -38H-34Z"/>`,
    `<path d="M-35 -66C-36 -108 -18 -117 0 -117C18 -117 36 -108 35 -66C28 -90 14 -99 0 -100C-14 -99 -28 -90 -35 -66Z"/>`,
  ],
  crop: [
    "",
    `<path d="M-35 -70C-44 -100 -30 -124 -4 -122C10 -132 42 -118 35 -70C32 -82 30 -88 24 -92C8 -86 -14 -88 -24 -96C-30 -90 -32 -80 -35 -70Z"/>`,
  ],
  curls: [
    [
      [-34, -96, 20],
      [-44, -70, 20],
      [-42, -42, 19],
      [34, -96, 20],
      [44, -70, 20],
      [42, -42, 19],
      [-14, -114, 21],
      [14, -114, 21],
      [-36, -20, 15],
      [36, -20, 15],
    ]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`)
      .join(""),
    `<path d="M-34 -66C-38 -100 -20 -112 0 -112C20 -112 38 -100 34 -66C30 -84 22 -92 12 -94C0 -88 -16 -88 -22 -92C-30 -84 -32 -76 -34 -66Z"/>`,
  ],
};
const face = (p: Person, mood: Mood, look: number) => {
  const d = look * 4,
    up = mood === "shock" ? -6 : 0,
    ink = "#25101c";
  const eyes =
    mood === "laugh"
      ? `<path d="M-21 -66Q-14 -75 -7 -66M7 -66Q14 -75 21 -66" fill="none" stroke="${ink}" stroke-width="3.6" stroke-linecap="round"/>`
      : [-14, 14]
          .map(
            (x) =>
              `<ellipse cx="${x}" cy="-67" rx="${mood === "shock" ? 8 : 7}" ry="${mood === "shock" ? 8.5 : 5.6}" fill="#fff"/><circle cx="${x + d}" cy="-67" r="${mood === "shock" ? 3.4 : 4}" fill="${ink}"/>`,
          )
          .join("") +
        (mood === "shock"
          ? ""
          : `<path d="M-22 -69Q-14 -76 -6 -69M6 -69Q14 -76 22 -69" fill="none" stroke="${ink}" stroke-width="2.6" stroke-linecap="round"/>`);
  const mouth = {
    smile: `<path d="M-12 -40Q2 -30 14 -42" fill="none" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>`,
    laugh: `<path d="M-16 -45H16Q15 -22 0 -22Q-15 -22 -16 -45Z" fill="#6b0f24"/><path d="M-16 -45H16L14 -38H-14Z" fill="#fff"/><path d="M-9 -27Q0 -33 9 -27Q5 -22 0 -22Q-5 -22 -9 -27Z" fill="#ff6a7d"/>`,
    shock: `<ellipse cx="0" cy="-35" rx="8" ry="10" fill="#6b0f24"/>`,
  }[mood];
  return `<path d="M-23 ${-82 + up}Q-14 ${-88 + up} -6 ${-83 + up}M6 ${-83 + up}Q14 ${-88 + up} 23 ${-82 + up}" fill="none" stroke="${p.hc === "#d79a3c" ? "#9c6418" : p.hc}" stroke-width="4" stroke-linecap="round"/>${eyes}<path d="M1 -64Q7 -54 -2 -52" fill="none" stroke="${p.shade}" stroke-width="3" stroke-linecap="round"/>${mouth}${p.glasses ? `<g fill="#fff2" stroke="#25101c" stroke-width="3"><rect x="-27" y="-77" width="23" height="20" rx="8"/><rect x="4" y="-77" width="23" height="20" rx="8"/><path d="M-4 -69H4"/></g>` : ""}`;
};
export const body = (
  p: Person,
  mood: Mood = "smile",
  look = 0,
) => `<g fill="${p.hc}">${HAIR[p.hair][0]}</g>
<path d="M-82 190C-88 60 -74 18 -26 4H26C74 18 88 60 82 190Z" fill="${p.top}"/><path d="M26 4C74 18 88 60 82 190H40C58 120 52 50 26 4Z" fill="${p.topD}" opacity=".55"/>
<path d="M-16 -30H16V4Q0 26 -16 4Z" fill="${p.shade}"/><path d="M-26 4Q0 34 26 4L16 -2Q0 18 -16 -2Z" fill="${p.topD}"/>
<g class="head" style="--t:${look * 5}deg"><ellipse cx="-35" cy="-62" rx="7" ry="10" fill="${p.shade}"/><ellipse cx="35" cy="-62" rx="7" ry="10" fill="${p.shade}"/>
<path d="M-34 -76C-35 -120 35 -120 34 -76C35 -42 22 -18 0 -17C-22 -18 -35 -42 -34 -76Z" fill="${p.skin}"/>
${p.beard ? `<path d="M-35 -66C-34 -34 -22 -12 0 -12C22 -12 34 -34 35 -66C30 -52 22 -50 14 -50H-14C-22 -50 -30 -52 -35 -66Z" fill="${p.hc}"/>${mood === "smile" ? '<path d="M-13 -42Q0 -30 14 -43Z" fill="#fff"/>' : ""}` : ""}
${p.beard ? "" : '<circle cx="-22" cy="-51" r="7" fill="#ff5a5a" opacity=".22"/><circle cx="22" cy="-51" r="7" fill="#ff5a5a" opacity=".22"/>'}
${face(p, mood, look)}<g fill="${p.hc}">${HAIR[p.hair][1]}</g>${p.ear ? `<circle cx="-36" cy="-46" r="5" fill="${p.ear}"/><circle cx="36" cy="-46" r="5" fill="${p.ear}"/>` : ""}</g>`;
/** An arm from shoulder to hand. `side` is -1 or 1; `pointing` is its direction, or 0. */
export const arm = (p: Person, s: number, e: Point, h: Point, pt: number) =>
  `<path d="M${s * 62} 44L${e[0]} ${e[1]}L${h[0]} ${h[1]}" fill="none" stroke="${p.topD}" stroke-width="31" stroke-linejoin="round" stroke-linecap="round"/><path d="M${s * 62} 42L${e[0]} ${e[1] - 2}L${h[0]} ${h[1] - 1}" fill="none" stroke="${p.top}" stroke-width="25" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${h[0] + (pt ? pt * 12 : 0)}" cy="${h[1] - (pt ? 2 : 4)}" r="14" fill="${p.skin}"/>${pt ? `<path d="M${h[0] + pt * 16} ${h[1] - 7}H${h[0] + pt * 42}" stroke="${p.skin}" stroke-width="10" stroke-linecap="round"/>` : ""}`;
