// Editor for the fixed areas of the homepage and footer.
import { useQuery } from "@tanstack/react-query";
import { Label } from "@/components/ui/label";
import { Card, ListControls, selectClass, TextField } from "@/components/admin/fields";
import { TextEditor } from "@/components/admin/TextEditor";
import { MediaPicker } from "@/components/admin/MediaLibrary";
import { fetchAllGames, type PageSection } from "@/lib/cms";
import type { Area, AreaField } from "@/lib/cms-pages";

export function GamePicker({
  label,
  value,
  onChange,
  exclude,
}: {
  exclude?: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const { data: games } = useQuery({ queryKey: ["games-all"], queryFn: fetchAllGames });
  const slugs = value.split(/[\s,]+/).filter(Boolean);
  const set = (list: string[]) => onChange(list.join("\n"));
  return (
    <div>
      <Label>{label}</Label>
      <ol className="mt-1.5 space-y-1">
        {slugs.map((slug, i) => {
          const name = games?.find((g) => g.slug === slug)?.title ?? slug;
          return (
            <li
              key={slug}
              className="flex items-center justify-between rounded-lg border border-border px-3 py-1 text-sm"
            >
              <span>
                {i + 1}. {name}
              </span>
              <ListControls list={slugs} index={i} name={name} onChange={set} />
            </li>
          );
        })}
      </ol>
      {slugs.length === 0 && <p className="text-sm text-muted-foreground">Chosen automatically.</p>}
      {slugs.length < 6 && (
        <select
          aria-label={`Add to ${label}`}
          className={`mt-2 ${selectClass}`}
          value=""
          onChange={(e) => set([...slugs, e.target.value])}
        >
          <option value="">Add a game…</option>
          {(games ?? [])
            .filter((g) => g.published && g.slug !== exclude && !slugs.includes(g.slug))
            .map((g) => (
              <option key={g.slug} value={g.slug}>
                {g.title}
              </option>
            ))}
        </select>
      )}
    </div>
  );
}

export function AreaFields({
  areas,
  values,
  onChange,
  alts = {},
  onAlt,
}: {
  areas: Area[];
  values: Record<string, PageSection>;
  onChange: (values: Record<string, PageSection>) => void;
  /** Alt text of each area's image, by slot. */
  alts?: Record<string, string>;
  onAlt?: (slot: string, alt: string) => void;
}) {
  return (
    <>
      {areas.map((area) => {
        const row = values[area.slot];
        const set = (key: AreaField, v: string) =>
          onChange({ ...values, [area.slot]: { ...emptyArea, ...row, [key]: v } });
        return (
          <Card key={area.slot} title={area.name} help={area.help}>
            {area.fields.map((f) => {
              const value = row?.[f.key] ?? "";
              const change = (v: string) => set(f.key, v);
              if (f.kind === "games")
                return <GamePicker key={f.key} label={f.label} value={value} onChange={change} />;
              if (f.kind === "image")
                return (
                  <MediaPicker
                    key={f.key}
                    label={f.label}
                    value={value}
                    onChange={change}
                    alt={alts[area.slot]}
                    onAltChange={onAlt && ((v) => onAlt(area.slot, v))}
                  />
                );
              if (f.kind === "markdown")
                return (
                  <TextEditor
                    key={f.key}
                    label={f.label}
                    value={value}
                    onChange={change}
                    rows={12}
                  />
                );
              return (
                <TextField
                  key={f.key}
                  label={f.label}
                  value={value}
                  onChange={change}
                  long={f.kind === "long"}
                  placeholder={f.placeholder}
                />
              );
            })}
          </Card>
        );
      })}
    </>
  );
}

const emptyArea = {
  title: "",
  subtitle: "",
  body: "",
  cta_label: "",
  cta_href: "",
  image_url: "",
  sort_order: 0,
} as PageSection;
