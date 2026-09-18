import { useRef, useState } from "react";
import { marked } from "marked";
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
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MediaPicker } from "@/components/admin/MediaLibrary";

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
      const alt = selected || "Image";
      const text = `\n\n![${alt}](${url})\n\n`;
      return { text, cursor: text.length };
    });
  }

  const html = marked.parse(value ?? "", { async: false }) as string;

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
              onClick={() => { setPickedImage(""); setImageOpen(true); }}
            >
              <ImagePlus className="h-4 w-4" />
            </Button>
          </div>
          <Textarea
            ref={ref}
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="rounded-t-none font-mono text-sm"
          />
        </>
      ) : (
        <div
          className="prose prose-invert mt-2 min-h-40 max-w-none rounded-lg border border-border bg-background/40 p-4 text-foreground/85"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}

      <Dialog open={imageOpen} onOpenChange={setImageOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Insert an image into the text</DialogTitle>
          </DialogHeader>
          <MediaPicker value={pickedImage} onChange={setPickedImage} label="Image" />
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
