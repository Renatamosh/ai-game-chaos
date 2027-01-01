// Editor for the fixed areas of the homepage, the categories and the footer.
import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Label } from "@/components/ui/label";
import { GamePicture } from "@/components/GameCard";
import { Card, ListControls, selectClass, TextField } from "@/components/admin/fields";
import { TextEditor } from "@/components/admin/TextEditor";
import { MediaPicker } from "@/components/admin/MediaLibrary";
import { fetchAllGames, type PageSection } from "@/lib/cms";
import { listPages, type Area, type AreaField } from "@/lib/cms-pages";

interface PickerProps {
  label: string;
  /** Slugs, separated by spaces or new lines. */
  value: string;
  onChange: (v: string) => void;
}

/** A list of things in a chosen order, with their pictures. */
function Picker({
  label,
  value,
  onChange,
  options,
  noun,
  max,
  empty,
}: PickerProps & {
  options: { slug: string; name: string; note?: string; picture?: ReactNode }[];
  noun: string;
  max: number;
  empty: string;
}) {
  const slugs = value.split(/[\s,]+/).filter(Boolean);
  const set = (list: string[]) => onChange(list.join("\n"));
  return (
    <div>
      <Label>{label}</Label>
      <ol className="mt-1.5 space-y-1.5">
        {slugs.map((slug, i) => {
          const item = options.find((o) => o.slug === slug);
          const name = item?.name ?? slug;
          return (
            <li key={slug} className="flex items-center gap-3 rounded-2xl bg-muted p-2">
              {item?.picture}
              <span className="min-w-0 flex-1 font-bold leading-tight">
                {name}
                {item?.note && (
                  <span className="ml-2 text-sm font-normal text-muted-foreground">
                    {item.note}
                  </span>
                )}
              </span>
              <ListControls list={slugs} index={i} name={name} onChange={set} />
            </li>
          );
        })}
      </ol>
      {slugs.length === 0 && <p className="text-sm text-muted-foreground">{empty}</p>}
      {slugs.length < max && (
        <select
          aria-label={`Add to ${label}`}
          className={`mt-2 max-w-full ${selectClass}`}
          value=""
          onChange={(e) => set([...slugs, e.target.value])}
        >
          <option value="">Add {noun}…</option>
          {options
            .filter((o) => !slugs.includes(o.slug))
            .map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.name}
              </option>
            ))}
        </select>
      )}
    </div>
  );
}

export function GamePicker({ exclude, ...props }: PickerProps & { exclude?: string }) {
  const { data: games } = useQuery({ queryKey: ["games-all"], queryFn: fetchAllGames });
  return (
    <Picker
      {...props}
      noun="a game"
      max={6}
      empty="Chosen automatically."
      options={(games ?? [])
        .filter((g) => g.published && g.slug !== exclude)
        .map((g) => ({
          slug: g.slug,
          name: g.title,
          picture: <GamePicture game={g} className="h-11 w-11 shrink-0 rounded-[10px]" />,
        }))}
    />
  );
}

function PostPicker(props: PickerProps) {
  const { data: pages } = useQuery({ queryKey: ["cms-pages"], queryFn: listPages });
  return (
    <Picker
      {...props}
      noun="an article"
      max={5}
      empty="None, so the list is hidden."
      options={(pages ?? [])
        .filter((p) => p.type === "post")
        .map((p) => ({
          slug: p.path.split("/").pop()!,
          name: p.name,
          note: p.published ? undefined : "Draft",
        }))}
    />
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
              if (f.kind === "posts")
                return <PostPicker key={f.key} label={f.label} value={value} onChange={change} />;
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
