// The friendly characters of the design: a mug, a cup, a cookie, a teapot, a die and a card.
import type { Look } from "@/lib/site";

const INK = "#4A3A30";
const line = { stroke: INK, strokeWidth: 4 } as const;

function Face({ x = 60, y }: { x?: number; y: number }) {
  return (
    <>
      <ellipse cx={x - 10} cy={y} rx="3.5" ry="5" fill={INK} />
      <ellipse cx={x + 10} cy={y} rx="3.5" ry="5" fill={INK} />
      <path
        d={`M${x - 7} ${y + 12}q7 6 14 0`}
        stroke={INK}
        strokeWidth="3.5"
        fill="none"
        strokeLinecap="round"
      />
    </>
  );
}
const Shadow = ({ rx = 36 }: { rx?: number }) => (
  <ellipse cx="60" cy="112" rx={rx} ry="5" fill={INK} opacity="0.12" />
);
const Steam = () => (
  <path
    d="M50 28c-6-8 6-12 0-20M66 28c-6-8 6-12 0-20"
    stroke="#CDBBA8"
    strokeWidth="4"
    fill="none"
    strokeLinecap="round"
  />
);

function Shape({ character, text }: Pick<Look, "character" | "text">) {
  switch (character) {
    case "cookie":
      return (
        <>
          <Shadow />
          <circle cx="60" cy="60" r="46" fill="#E5B67D" {...line} />
          <g fill="#7A4E33">
            <circle cx="38" cy="40" r="4" />
            <circle cx="84" cy="36" r="4" />
            <circle cx="88" cy="74" r="4" />
            <circle cx="34" cy="78" r="3.5" />
          </g>
          <Face y={58} />
        </>
      );
    case "dice":
      return (
        <>
          <Shadow />
          <rect x="16" y="14" width="88" height="88" rx="22" fill="#FFFFFF" {...line} />
          <g fill={INK} opacity="0.8">
            <circle cx="34" cy="32" r="5" />
            <circle cx="86" cy="84" r="5" />
          </g>
          <Face y={56} />
        </>
      );
    case "teapot":
      return (
        <>
          <Shadow rx={40} />
          <path d="M92 58c12-4 20 4 20-10" fill="none" strokeLinecap="round" {...line} />
          <path d="M24 60c-14 0-16 20 0 22" fill="none" {...line} />
          <path
            d="M22 60c0-22 16-34 36-34s36 12 36 34v14a30 30 0 0 1-30 30H52a30 30 0 0 1-30-30z"
            fill="#CDE6D8"
            strokeLinejoin="round"
            {...line}
          />
          <rect x="48" y="16" width="20" height="12" rx="6" fill="#CDE6D8" {...line} />
          <Face x={58} y={66} />
        </>
      );
    case "card":
      return (
        <>
          <Shadow rx={30} />
          <rect x="26" y="8" width="68" height="96" rx="14" fill="#FFFFFF" {...line} />
          <text
            x="60"
            y="44"
            textAnchor="middle"
            fontFamily="Fredoka, sans-serif"
            fontWeight="600"
            fontSize={text.length > 2 ? 22 : 26}
            fill={INK}
          >
            {text || "?"}
          </text>
          <Face y={66} />
        </>
      );
    case "cup":
      return (
        <>
          <Steam />
          <ellipse cx="58" cy="100" rx="46" ry="9" fill="#FFFFFF" {...line} />
          <path d="M86 52h6a14 14 0 0 1 0 28h-8" fill="none" {...line} />
          <path
            d="M26 42h62v30a26 26 0 0 1-26 26h-10a26 26 0 0 1-26-26z"
            fill="#F6DED6"
            strokeLinejoin="round"
            {...line}
          />
          <Face x={58} y={64} />
        </>
      );
    case "mug":
      return (
        <>
          <Shadow />
          <Steam />
          <path d="M89 54h6a14 14 0 0 1 0 29h-7" fill="none" {...line} />
          <path
            d="M24 42h66v41a25 25 0 0 1-25 25H49a25 25 0 0 1-25-25z"
            fill="#E9D5BC"
            strokeLinejoin="round"
            {...line}
          />
          <ellipse cx="57" cy="42" rx="33" ry="6" fill="#9A6A48" {...line} />
          <circle cx="39" cy="79" r="5" fill="#F0A79B" opacity="0.7" />
          <circle cx="75" cy="79" r="5" fill="#F0A79B" opacity="0.7" />
          <Face x={57} y={68} />
        </>
      );
  }
}

export function Character({
  character,
  text = "",
  size = 84,
}: {
  character: Look["character"];
  text?: string;
  size?: number;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className="shrink-0 overflow-visible"
    >
      <Shape character={character} text={text} />
    </svg>
  );
}

export function CupIcon({ full, size = 30 }: { full: boolean; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 34 34">
      <path d="M25 12h2a5 5 0 0 1 0 10h-3" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path
        d="M5 9h20v11a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8z"
        fill={full ? "#E2553A" : "none"}
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
