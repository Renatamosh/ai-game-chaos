// The list of every page on the site, and the form that adds one.
import { useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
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
import { selectClass, TextField } from "@/components/admin/fields";
import {
  createPage,
  PAGE_TYPE_LABEL,
  slugify,
  type NewPageType,
  type PageSummary,
} from "@/lib/cms-pages";
import { importFile, IMPORT_ACCEPT } from "@/lib/content-import";
import { snippetChecks } from "@/lib/seo-check";

const FILTERS = ["All", "Main page", "Game", "Blog post", "Category", "Guide hub", "Guide", "Page"];

export function PagesPanel({
  pages,
  onOpen,
}: {
  pages: PageSummary[];
  onOpen: (path: string) => void;
}) {
  const [find, setFind] = useState("");
  const [filter, setFilter] = useState("All");
  const [adding, setAdding] = useState(false);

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
        }).filter((c) => !c.ok),
      ]),
    );
  }, [pages]);

  const needle = find.trim().toLowerCase();
  const shown = pages.filter(
    (p) =>
      (filter === "All" || PAGE_TYPE_LABEL[p.type] === filter) &&
      (!needle || `${p.name} ${p.path} ${p.seoTitle} ${p.keyword}`.toLowerCase().includes(needle)),
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">Pages</h1>
        <Button onClick={() => setAdding(true)}>Add page or blog post</Button>
      </div>
      <Input
        className="mt-4"
        value={find}
        onChange={(e) => setFind(e.target.value)}
        placeholder="Find a page by name, address or search phrase"
        aria-label="Find a page"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const n =
            f === "All" ? pages.length : pages.filter((p) => PAGE_TYPE_LABEL[p.type] === f).length;
          return (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-3 py-1 text-sm font-semibold ${filter === f ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50"}`}
            >
              {f} {n}
            </button>
          );
        })}
      </div>
      <ul className="mt-4 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {shown.map((p) => {
          const todo = problems.get(p.key) ?? [];
          return (
            <li key={p.key}>
              <button
                onClick={() => onOpen(p.path)}
                className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-left hover:bg-muted"
              >
                <span className="min-w-0 flex-1 basis-60">
                  <span className="block truncate font-bold">{p.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">{p.path}</span>
                </span>
                <span className="text-sm text-muted-foreground">{PAGE_TYPE_LABEL[p.type]}</span>
                {!p.published && (
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold">
                    Draft
                  </span>
                )}
                {p.hidden && (
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold">
                    Hidden from Google
                  </span>
                )}
                {p.blocked && (
                  <span className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-bold">
                    Blocked in robots.txt
                  </span>
                )}
                <span
                  title={todo.map((c) => c.text).join("\n")}
                  className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${todo.length ? "bg-game-butter" : "bg-game-mint"}`}
                >
                  {todo.length
                    ? `Title or description: ${todo.length} to fix`
                    : "Title and description OK"}
                </span>
              </button>
            </li>
          );
        })}
        {shown.length === 0 && (
          <li className="p-8 text-center text-muted-foreground">No pages match.</li>
        )}
      </ul>
      <NewPage open={adding} onOpenChange={setAdding} pages={pages} onOpen={onOpen} />
    </div>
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
      <DialogContent>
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
