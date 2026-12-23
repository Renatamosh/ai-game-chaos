import { useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  ImagePlus,
  FileUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MediaPicker } from "@/components/admin/MediaLibrary";
import { listPages } from "@/lib/cms-pages";
import { htmlToMarkdown, importFile, IMPORT_ACCEPT } from "@/lib/content-import";
import { renderMarkdown } from "@/lib/page-content";

type Action =
  | { kind: "wrap"; before: string; after: string; placeholder: string }
  | { kind: "prefix"; prefix: string; placeholder: string };

const TOOLS: { label: string; icon: React.ElementType; action: Action }[] = [
  { label: "Heading", icon: Heading2, action: { kind: "prefix", prefix: "## ", placeholder: "Heading" } },
  { label: "Sub-heading", icon: Heading3, action: { kind: "prefix", prefix: "### ", placeholder: "Sub-heading" } },
  { label: "Bold", icon: Bold, action: { kind: "wrap", before: "**", after: "**", placeholder: "bold text" } },
  { label: "Italic", icon: Italic, action: { kind: "wrap", before: "_", after: "_", placeholder: "italic text" } },
  { label: "Bullet list", icon: List, action: { kind: "prefix", prefix: "- ", placeholder: "List item" } },
  { label: "Numbered list", icon: ListOrdered, action: { kind: "prefix", prefix: "1. ", placeholder: "List item" } },
  { label: "Quote", icon: Quote, action: { kind: "prefix", prefix: "> ", placeholder: "Quote" } },
  { label: "Link", icon: Link2, action: { kind: "wrap", before: "[", after: "](https://)", placeholder: "link text" } },
];

export function MarkdownEditor({
  value,
  onChange,
  label = "Body",
  rows = 18,
}: {
  value: string;
  onChange: (v: string) => void;
  label?: string;
  rows?: number;
}) {
  const ref = useRef<HTMLTextAreaElement | null>(null);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [imageOpen, setImageOpen] = useState(false);
  const [pickedImage, setPickedImage] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const fileRef = useRef<HTMLInputElement | null>(null);
  const { data: pages } = useQuery({ queryKey: ["cms-pages"], queryFn: listPages });

  function applyAtSelection(fn: (selected: string) => { text: string; cursor: number }) {
    const el = ref.current;
    const start = el ? el.selectionStart : value.length;
    const end = el ? el.selectionEnd : value.length;
    const selected = value.slice(start, end);
    const { text, cursor } = fn(selected);
    const next = value.slice(0, start) + text + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const pos = start + cursor;
      el.setSelectionRange(pos, pos);
    });
  }

  function run(action: Action) {
    applyAtSelection((selected) => {
      if (action.kind === "wrap") {
        const body = selected || action.placeholder;
        return { text: `${action.before}${body}${action.after}`, cursor: action.before.length + body.length };
      }
      const lines = (selected || action.placeholder).split("\n");
      const text = lines.map((l) => `${action.prefix}${l}`).join("\n");
      return { text: `${text}`, cursor: text.length };
    });
  }

  function insertImage(url: string) {
    if (!url) return;
    applyAtSelection((selected) => {
      const alt = (imageAlt || selected).replace(/[[\]]/g, "");
      const text = `\n\n![${alt}](${url})\n\n`;
      return { text, cursor: text.length };
    });
  }

  function insertLink(path: string) {
    const page = pages?.find((p) => p.path === path);
    if (!page) return;
    applyAtSelection((selected) => {
      const text = `[${selected || page.name}](${path})`;
      return { text, cursor: text.length };
    });
  }

  /** Inserts text that may hold headings or lists, keeping it apart from the text around it. */
  function insertText(text: string) {
    const el = ref.current;
    const before = value.slice(0, el ? el.selectionStart : value.length);
    const after = value.slice(el ? el.selectionEnd : value.length);
    const block = text.includes("\n") || /^(#|[-*>|] |\d+\. )/.test(text);
    const lead = block && before.trim() && !before.endsWith("\n\n") ? "\n\n" : "";
    const tail = block && after.trim() && !after.startsWith("\n\n") ? "\n\n" : "";
    applyAtSelection(() => ({ text: lead + text + tail, cursor: lead.length + text.length }));
  }

  async function insertFile(file: File | undefined) {
    if (!file) return;
    try {
      const { title, body } = await importFile(file);
      const text = title ? `## ${title}\n\n${body}` : body;
      if (!text) throw new Error("No text found in that file.");
      insertText(text);
      toast.success(`Added the text from ${file.name}`);
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  // Keep headings, bold, links, lists and tables when pasting from Word, Google Docs or a web page.
  function onPaste(e: React.ClipboardEvent<HTMLTextAreaElement>) {
    const html = e.clipboardData.getData("text/html");
    if (!/<(h[1-6]|strong|b|em|i|a|ul|ol|table|blockquote)[\s>]/i.test(html)) return;
    e.preventDefault();
    const plain = e.clipboardData.getData("text/plain");
    void htmlToMarkdown(html)
      .catch(() => plain)
      .then((text) => insertText(text || plain));
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label className="text-xs uppercase tracking-wide text-muted-foreground">{label}</Label>
        <div className="flex gap-1 rounded-lg border border-border p-0.5">
          <Button type="button" size="sm" variant={tab === "write" ? "secondary" : "ghost"} onClick={() => setTab("write")}>
            Write
          </Button>
          <Button type="button" size="sm" variant={tab === "preview" ? "secondary" : "ghost"} onClick={() => setTab("preview")}>
            Preview
          </Button>
        </div>
      </div>

      {tab === "write" ? (
        <>
          <div className="mt-2 flex flex-wrap gap-1 rounded-t-lg border border-border bg-secondary/40 p-1">
            {TOOLS.map((t) => (
              <Button
                key={t.label}
                type="button"
                size="sm"
                variant="ghost"
                title={t.label}
                aria-label={t.label}
                onClick={() => run(t.action)}
              >
                <t.icon className="h-4 w-4" />
              </Button>
            ))}
            <Button
              type="button"
              size="sm"
              variant="ghost"
              title="Insert image"
              aria-label="Insert image"
              onClick={() => { setPickedImage(""); setImageAlt(""); setImageOpen(true); }}
            >
              <ImagePlus className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              title="Add text from a Word, Markdown, text or HTML file"
              aria-label="Add text from a file"
              onClick={() => fileRef.current?.click()}
            >
              <FileUp className="h-4 w-4" />
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept={IMPORT_ACCEPT}
              className="hidden"
              aria-label="Text file"
              onChange={(e) => {
                void insertFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <select
              aria-label="Link to a page of the site"
              className="h-8 max-w-44 rounded-md bg-transparent px-2 text-sm"
              value=""
              onChange={(e) => insertLink(e.target.value)}
            >
              <option value="">Link to a page…</option>
              {(pages ?? []).filter((p) => p.published).map((p) => (
                <option key={p.key} value={p.path}>{p.name} ({p.path})</option>
              ))}
            </select>
          </div>
          <Textarea
            ref={ref}
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onPaste={onPaste}
            aria-label={label}
            className="rounded-t-none font-mono text-sm"
          />
        </>
      ) : (
        <div
          className="cms-content mt-2 min-h-40 rounded-lg border border-border bg-background/40 p-4"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(value) }}
        />
      )}

      <Dialog open={imageOpen} onOpenChange={setImageOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Insert an image into the text</DialogTitle>
          </DialogHeader>
          <MediaPicker value={pickedImage} onChange={setPickedImage} label="Image" />
          <div>
            <Label htmlFor="image-alt" className="text-xs uppercase tracking-wide text-muted-foreground">What the image shows (alt text)</Label>
            <Input id="image-alt" className="mt-1" value={imageAlt} onChange={(e) => setImageAlt(e.target.value)} placeholder="Friends playing a party game at a table" />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setImageOpen(false)}>Cancel</Button>
            <Button
              type="button"
              disabled={!pickedImage}
              onClick={() => { insertImage(pickedImage); setImageOpen(false); }}
            >
              Insert
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
