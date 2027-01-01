// The list of every page on the site, and the form that adds one.
import { useMemo, useRef, useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { GamePicture } from "@/components/GameCard";
import { Choices, selectClass, TextField } from "@/components/admin/fields";
import { createPage, slugify, type NewPageType, type PageSummary } from "@/lib/cms-pages";
import { categoryColor, categoryPicture } from "@/lib/art";
import { fetchAllGames, type Game } from "@/lib/cms";
import { RETIRED_PATHS } from "@/lib/retired";
import { importFile, IMPORT_ACCEPT } from "@/lib/content-import";
import { snippetChecks } from "@/lib/seo-check";

/** The groups of the list, in the order of the site. */
const GROUPS = [
  { id: "main", name: "Main pages", types: ["home", "games-index", "blog-index"] },
  { id: "categories", name: "Categories", types: ["category"] },
  { id: "games", name: "Games", types: ["game"] },
  { id: "blog", name: "Blog", types: ["post"] },
  { id: "guides", name: "Guides", types: ["cluster", "guide"] },
  { id: "pages", name: "Other pages", types: ["page"] },
] as const;
type Filter = "all" | (typeof GROUPS)[number]["id"] | "fix" | "draft";

export function PagesPanel({
  pages: all,
  onOpen,
}: {
  pages: PageSummary[];
  onOpen: (path: string) => void;
}) {
  const [find, setFind] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [adding, setAdding] = useState(false);
  const { data: games } = useQuery({ queryKey: ["games-all"], queryFn: fetchAllGames });

  // Pages that were taken off the site for good are not worth a line.
  const pages = useMemo(() => all.filter((p) => p.published || !(p.path in RETIRED_PATHS)), [all]);
  const problems = useMemo(() => {
    const live = pages.filter((p) => p.published && !p.hidden);
    return new Map(
      pages.map((p) => [
        p.key,
        snippetChecks({
          title: p.seoTitle,
          description: p.seoDescription,
          others: live
            .filter((o) => o.key !== p.key)
            .map((o) => ({ path: o.path, title: o.seoTitle, description: o.seoDescription })),
        })
          .filter((c) => !c.ok)
          .map((c) => c.text),
      ]),
    );
  }, [pages]);

  const needle = find.trim().toLowerCase();
  const inFilter = (p: PageSummary, f: Filter) =>
    f === "all" ||
    (f === "fix" && p.published && Boolean(problems.get(p.key)?.length)) ||
    (f === "draft" && !p.published) ||
    GROUPS.some((g) => g.id === f && (g.types as readonly string[]).includes(p.type));
  const shown = pages.filter(
    (p) =>
      inFilter(p, filter) &&
      (!needle || `${p.name} ${p.path} ${p.seoTitle} ${p.keyword}`.toLowerCase().includes(needle)),
  );
  const options = (
    [
      ["all", "All"],
      ...GROUPS.map((g) => [g.id, g.name]),
      ["draft", "Drafts"],
      ["fix", "SEO to fix"],
    ] as [Filter, string][]
  )
    .map(([id, name]) => [id, name, pages.filter((p) => inFilter(p, id)).length] as const)
    .filter(([, , n]) => n > 0)
    .map(([id, name, n]): [Filter, string] => [id, `${name} ${n}`]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="title-2">Pages</h1>
        <button className="btn" onClick={() => setAdding(true)}>
          Add page or blog post
        </button>
      </div>
      <Input
        className="mt-5 h-12 rounded-[13px] border-2 text-lg"
        value={find}
        onChange={(e) => setFind(e.target.value)}
        placeholder="Find a page by name, address or search phrase"
        aria-label="Find a page"
      />
      <div className="mt-3">
        <Choices label="Show" options={options} value={filter} onChange={setFilter} />
      </div>
      {GROUPS.map((g) => {
        const list = shown
          .filter((p) => (g.types as readonly string[]).includes(p.type))
          .sort((a, b) => (g.id === "guides" ? 0 : Number(b.published) - Number(a.published)));
        if (!list.length) return null;
        const pictures = g.id === "categories" || g.id === "games";
        return (
          <section key={g.id} className="mt-10">
            <h2 className="mb-3 text-[26px]">{g.name}</h2>
            <ul
              className={
                pictures
                  ? "grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3"
                  : "gap-x-10 lg:columns-2"
              }
            >
              {list.map((p) => (
                <li
                  key={p.key}
                  className={`break-inside-avoid ${p.type === "guide" ? "pl-5" : ""}`}
                >
                  <PageLine
                    page={p}
                    todo={problems.get(p.key) ?? []}
                    onOpen={() => onOpen(p.path)}
                    picture={
                      p.type === "category" ? (
                        <span
                          className="h-16 w-20 shrink-0 overflow-hidden rounded-[14px]"
                          style={{ backgroundColor: categoryColor(p.path.split("/").pop()) }}
                        >
                          <img
                            src={categoryPicture(p.path.split("/").pop()!)}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </span>
                      ) : p.type === "game" ? (
                        <GamePoster game={games?.find((x) => x.id === p.id)} />
                      ) : undefined
                    }
                  />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {shown.length === 0 && (
        <p className="p-8 text-center text-muted-foreground">No pages match.</p>
      )}
      <NewPage open={adding} onOpenChange={setAdding} pages={pages} onOpen={onOpen} />
    </div>
  );
}

const GamePoster = ({ game }: { game?: Game }) =>
  game ? (
    <GamePicture game={game} className="h-16 w-16 shrink-0 rounded-[14px]" />
  ) : (
    <span className="h-16 w-16 shrink-0 rounded-[14px] bg-muted" />
  );

/** One page in the list. */
function PageLine({
  page: p,
  todo,
  picture,
  onOpen,
}: {
  page: PageSummary;
  todo: string[];
  picture?: ReactNode;
  onOpen: () => void;
}) {
  const marks: [string, string][] = [
    ...(p.published ? [] : [["Draft", "bg-game-lilac"] as [string, string]]),
    ...(p.hidden ? [["Hidden from Google", "bg-game-sky"] as [string, string]] : []),
    ...(p.blocked ? [["Blocked in robots.txt", "bg-game-sky"] as [string, string]] : []),
    ...(todo.length ? [[`SEO: ${todo.length} to fix`, "bg-game-butter"] as [string, string]] : []),
  ];
  return (
    <button
      onClick={onOpen}
      title={todo.join("\n") || undefined}
      className={`group flex w-full items-center gap-4 py-2.5 text-left leading-snug ${picture ? "" : "border-t-2 border-border"}`}
    >
      {picture}
      <span className="min-w-0 flex-1">
        <strong className="block text-[19px] font-extrabold leading-tight decoration-[3px] underline-offset-4 group-hover:underline">
          {p.name}
        </strong>
        <span className="block truncate text-muted-foreground">
          {p.type === "cluster" ? "Guide hub: " : ""}
          {p.path}
        </span>
        {marks.length > 0 && (
          <span className="mt-1 flex flex-wrap gap-1.5">
            {marks.map(([text, color]) => (
              <span key={text} className={`rounded-lg px-2 py-0.5 text-sm font-bold ${color}`}>
                {text}
              </span>
            ))}
          </span>
        )}
      </span>
    </button>
  );
}

const NEW_TYPES: { type: NewPageType; name: string; prefix: string }[] = [
  { type: "post", name: "Blog post", prefix: "/blog/" },
  { type: "guide", name: "Guide", prefix: "/clusters/" },
  { type: "category", name: "Game category", prefix: "/categories/" },
  { type: "cluster", name: "Guide hub", prefix: "/clusters/" },
  { type: "page", name: "Standalone page, such as About or Contact", prefix: "/" },
];

function NewPage({
  open,
  onOpenChange,
  pages,
  onOpen,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  pages: PageSummary[];
  onOpen: (path: string) => void;
}) {
  const queryClient = useQueryClient();
  const hubs = pages.filter((p) => p.type === "cluster");
  const [type, setType] = useState<NewPageType>("post");
  const [hubId, setHubId] = useState("");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState<string | null>(null);
  const [file, setFile] = useState<{ name: string; body: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const hub = hubs.find((h) => h.id === hubId) ?? hubs[0];
  const ending = slug ?? slugify(title);
  const prefix =
    type === "guide"
      ? `${hub?.path ?? "/clusters/…"}/`
      : NEW_TYPES.find((t) => t.type === type)!.prefix;

  async function create() {
    setBusy(true);
    try {
      await createPage(type, title.trim(), ending, { clusterId: hub?.id, body: file?.body });
      await queryClient.invalidateQueries({ queryKey: ["cms-pages"] });
      toast.success("Created as a draft. Publish it when it's ready.");
      onOpenChange(false);
      setTitle("");
      setSlug(null);
      setFile(null);
      onOpen(prefix + ending);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="cms">
        <DialogHeader>
          <DialogTitle>Add a page or blog post</DialogTitle>
          <DialogDescription>It starts as a draft, so nothing is public yet.</DialogDescription>
        </DialogHeader>
        <div>
          <Label htmlFor="new-type">What are you adding?</Label>
          <select
            id="new-type"
            className={`mt-1.5 w-full ${selectClass}`}
            value={type}
            onChange={(e) => setType(e.target.value as NewPageType)}
          >
            {NEW_TYPES.map((t) => (
              <option key={t.type} value={t.type}>
                {t.name}
              </option>
            ))}
          </select>
        </div>
        {type === "guide" && (
          <div>
            <Label htmlFor="new-hub">Guide hub</Label>
            <select
              id="new-hub"
              className={`mt-1.5 w-full ${selectClass}`}
              value={hub?.id ?? ""}
              onChange={(e) => setHubId(e.target.value)}
            >
              {hubs.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="rounded-xl border border-dashed border-border p-4 text-sm">
          <input
            ref={fileRef}
            type="file"
            accept={IMPORT_ACCEPT}
            className="hidden"
            aria-label="Document"
            onChange={async (e) => {
              const picked = e.target.files?.[0];
              e.target.value = "";
              if (!picked) return;
              try {
                const doc = await importFile(picked);
                setFile({ name: picked.name, body: doc.body });
                if (!title)
                  setTitle(doc.title || picked.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "));
              } catch (err) {
                toast.error((err as Error).message);
              }
            }}
          />
          <div className="flex items-center justify-between gap-3">
            <span>
              {file
                ? `Text from ${file.name}`
                : "Already written? Upload a Word, Markdown, text or HTML file."}
            </span>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => (file ? setFile(null) : fileRef.current?.click())}
            >
              {file ? "Remove" : "Choose file"}
            </Button>
          </div>
        </div>
        <TextField label="Title" value={title} onChange={setTitle} />
        <TextField
          label="Address ending"
          value={ending}
          onChange={(v) => setSlug(v.toLowerCase().replace(/[^a-z0-9-]+/g, "-"))}
          help={`omg-games.com${prefix}${ending}`}
        />
        <div className="flex justify-end">
          <Button
            onClick={create}
            disabled={busy || !title.trim() || !ending || (type === "guide" && !hub)}
          >
            {busy ? "Creating…" : "Create draft"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
