// Editor fields for what surrounds a game: its card picture and the "how to play" box.
import { useQuery } from "@tanstack/react-query";
import { Label } from "@/components/ui/label";
import { GamePicker } from "@/components/admin/AreaFields";
import { Card, selectClass, TextField } from "@/components/admin/fields";
import { fetchSiteIndex, type Game } from "@/lib/cms";
import type { GameInfo } from "@/lib/page-content";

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
        <Label>Main game type</Label>
        <select
          aria-label="Main game type"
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
          Shown in the breadcrumbs. Add the game to a game type on that game type's page.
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
