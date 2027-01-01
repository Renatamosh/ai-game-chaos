// Editor fields for what surrounds a game: its card picture and the "how to play" box.
import { useQuery } from "@tanstack/react-query";
import { Label } from "@/components/ui/label";
import { GamePicker } from "@/components/admin/AreaFields";
import { Card, selectClass, TextField } from "@/components/admin/fields";
import { Character } from "@/components/site/Character";
import { fetchSiteIndex, type Game } from "@/lib/cms";
import type { GameInfo } from "@/lib/page-content";
import { CHARACTERS, COLORS, type Look } from "@/lib/site";

export function LookFields({
  look,
  onChange,
}: {
  look: Look | null;
  onChange: (look: Look) => void;
}) {
  if (!look) return null;
  return (
    <div>
      <Label>Picture on the card, when there is no cover image</Label>
      <div className="mt-2 flex flex-wrap items-center gap-4">
        <span
          className={`grid h-24 w-24 place-items-center rounded-2xl bg-candy-${look.color}`}
          aria-hidden="true"
        >
          <Character character={look.character} text={look.text} size={76} />
        </span>
        <div className="min-w-0 flex-1 basis-64 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Choice
              label="Character"
              value={look.character}
              choices={CHARACTERS}
              onChange={(character) => onChange({ ...look, character })}
            />
            <Choice
              label="Background colour"
              value={look.color}
              choices={COLORS}
              onChange={(color) => onChange({ ...look, color })}
            />
          </div>
          {look.character === "card" && (
            <TextField
              label="Text on the card (1 to 3 characters)"
              value={look.text}
              onChange={(text) => onChange({ ...look, text: [...text].slice(0, 3).join("") })}
            />
          )}
        </div>
      </div>
    </div>
  );
}

function Choice<T extends string>({
  label,
  value,
  choices,
  onChange,
}: {
  label: string;
  value: T;
  choices: readonly T[];
  onChange: (value: T) => void;
}) {
  return (
    <select
      aria-label={label}
      className={selectClass}
      value={value}
      onChange={(e) => onChange(e.target.value as T)}
    >
      {choices.map((c) => (
        <option key={c} value={c}>
          {c.charAt(0).toUpperCase() + c.slice(1)}
        </option>
      ))}
    </select>
  );
}

export function GameInfoFields({
  info,
  game,
  onChange,
}: {
  info: GameInfo;
  game: Game;
  onChange: (patch: Partial<GameInfo>) => void;
}) {
  const { data: site } = useQuery({ queryKey: ["site-index"], queryFn: fetchSiteIndex });
  const categories = (site?.categories ?? []).filter((c) => site?.members[c.id]?.includes(game.id));
  return (
    <Card title="Around the game" help="The boxes beside the game and the lists under it.">
      <TextField
        label="Players"
        value={info.players}
        onChange={(players) => onChange({ players })}
        placeholder="2+ players"
      />
      <TextField
        label="How to play, one step per line"
        long
        value={info.steps.join("\n")}
        onChange={(v) => onChange({ steps: v.split("\n") })}
        help="Leave empty to hide the box."
      />
      <TextField
        label="Heading above the list of questions"
        value={info.listTitle}
        onChange={(listTitle) => onChange({ listTitle })}
        placeholder={`${game.title} questions`}
        help="The number of questions is added in front. The list itself comes from the Game questions tab."
      />
      <div>
        <Label>Main category</Label>
        <select
          aria-label="Main category"
          className={`mt-1.5 ${selectClass}`}
          value={info.category}
          onChange={(e) => onChange({ category: e.target.value })}
        >
          <option value="">The first one it is in</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.title}
            </option>
          ))}
        </select>
        <p className="mt-1 text-xs text-muted-foreground">
          Shown in the breadcrumbs. Add the game to a category on that category's page.
        </p>
      </div>
      <GamePicker
        label="Related games"
        value={info.related.join("\n")}
        exclude={game.slug}
        onChange={(v) => onChange({ related: v.split("\n").filter(Boolean) })}
      />
    </Card>
  );
}
