// The text editor of the CMS: a visual editor with an edit bar, stored as markdown.
import { useEffect, useMemo, useRef, useState, type ElementType } from "react";
import { useQuery } from "@tanstack/react-query";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import Image from "@tiptap/extension-image";
import { TableKit } from "@tiptap/extension-table";
import { Marked } from "marked";
import {
  Bold,
  FileUp,
  Highlighter,
  ImagePlus,
  Italic,
  Link2,
  Link2Off,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Table,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { selectClass, TextField } from "@/components/admin/fields";
import { MediaPicker } from "@/components/admin/MediaLibrary";
import { listPages } from "@/lib/cms-pages";
import { cleanHtml, importFile, IMPORT_ACCEPT, markdownWriter } from "@/lib/content-import";
import { demoteH1, renderMarkdown } from "@/lib/page-content";

type Writer = (html: string) => string;

const EXTENSIONS = [
  // Markdown has no underline, so the editor doesn't offer what it couldn't save.
  StarterKit.configure({
    underline: false,
    link: { openOnClick: false, HTMLAttributes: { rel: null, target: null } },
  }),
  Highlight,
  Image.configure({ inline: true }),
  TableKit,
];

/** HTML typed into the text (a video embed, for example) would be lost in the visual editor. */
function hasHtml(markdown: string): boolean {
  let found = false;
  const reader = new Marked({ gfm: true });
  reader.walkTokens(reader.lexer(markdown), (token) => {
    if (token.type === "html" && !/^<br\s*\/?>$/i.test(token.raw.trim())) found = true;
  });
  return found;
}

export function TextEditor({
  value,
  onChange,
  label = "Text",
  rows = 18,
}: {
  value: string;
  onChange: (v: string) => void;
  label?: string;
  rows?: number;
}) {
  const [writer, setWriter] = useState<{ write: Writer } | null>(null);
  const locked = useMemo(() => hasHtml(value ?? ""), [value]);
  const [code, setCode] = useState(locked);
  useEffect(() => {
    markdownWriter().then(
      (write) => setWriter({ write }),
      () => setCode(true),
    );
  }, []);

  return (
    <div>
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
        <Label>{label}</Label>
        <button
          type="button"
          className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground disabled:opacity-60"
          disabled={code && locked}
          onClick={() => setCode(!code)}
        >
          {code ? "Back to the visual editor" : "Edit as markdown"}
        </button>
      </div>
      {code ? (
        <>
          <Textarea
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`${label} (markdown)`}
            className="font-mono text-sm"
          />
          {locked && (
            <p className="mt-1 text-xs text-muted-foreground">
              This text contains HTML code, which the visual editor would remove. Take the code out
              to use the visual editor.
            </p>
          )}
        </>
      ) : writer ? (
        <VisualEditor
          value={value ?? ""}
          onChange={onChange}
          label={label}
          rows={rows}
          write={writer.write}
        />
      ) : (
        <p className="rounded-xl border border-border p-4 text-sm text-muted-foreground">
          Opening the editor…
        </p>
      )}
    </div>
  );
}

function VisualEditor({
  value,
  onChange,
  label,
  rows,
  write,
}: {
  value: string;
  onChange: (v: string) => void;
  label: string;
  rows: number;
  write: Writer;
}) {
  // What the editor would write for the text as it was opened. Undoing back to
  // it returns the original text, so a page only counts as changed when it is.
  const base = useRef({ written: "", value });
  const current = useRef(value);
  const change = useRef(onChange);
  change.current = onChange;

  const editor = useEditor({
    extensions: EXTENSIONS,
    content: renderMarkdown(value, true),
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "cms-content min-h-full p-4 outline-none",
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": label,
      },
      transformPastedHTML: (html) => {
        const doc = cleanHtml(html);
        // A pasted document's H1s are its own titles; the page already has one.
        doc.querySelectorAll("h1").forEach((h1) => {
          const h2 = doc.createElement("h2");
          h2.append(...h1.childNodes);
          h1.replaceWith(h2);
        });
        return doc.body.innerHTML;
      },
    },
    onCreate: ({ editor }) => {
      base.current = { written: write(editor.getHTML()), value: current.current };
    },
    onUpdate: ({ editor }) => {
      const written = write(editor.getHTML());
      const next = written === base.current.written ? base.current.value : written;
      if (next === current.current) return;
      current.current = next;
      change.current(next);
    },
  });

  // The text was replaced from outside, for example by undoing a change elsewhere.
  useEffect(() => {
    if (!editor || value === current.current) return;
    current.current = value;
    editor.commands.setContent(renderMarkdown(value, true), { emitUpdate: false });
    base.current = { written: write(editor.getHTML()), value };
  }, [editor, value, write]);

  if (!editor) return null;
  return (
    <div className="rounded-xl border border-input bg-background focus-within:ring-1 focus-within:ring-ring">
      <EditBar editor={editor} />
      <EditorContent
        editor={editor}
        className="overflow-y-auto"
        style={{ minHeight: `${Math.min(rows, 10) * 1.5}rem`, maxHeight: "70vh" }}
      />
    </div>
  );
}

function EditBar({ editor }: { editor: Editor }) {
  const [dialog, setDialog] = useState<"link" | "image" | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const on = useEditorState({
    editor,
    selector: ({ editor }) => ({
      heading: (editor.getAttributes("heading").level as number | undefined) ?? 0,
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      strike: editor.isActive("strike"),
      highlight: editor.isActive("highlight"),
      bullets: editor.isActive("bulletList"),
      numbers: editor.isActive("orderedList"),
      quote: editor.isActive("blockquote"),
      link: editor.isActive("link"),
      image: editor.isActive("image"),
      table: editor.isActive("table"),
      undo: editor.can().undo(),
      redo: editor.can().redo(),
    }),
  });
  const run = () => editor.chain().focus();

  async function insertFile(file: File | undefined) {
    if (!file) return;
    try {
      const { title, body } = await importFile(file);
      const text = demoteH1(title ? `## ${title}\n\n${body}` : body);
      if (!text) throw new Error("No text found in that file.");
      run().insertContent(renderMarkdown(text, true)).run();
      toast.success(`Added the text from ${file.name}`);
    } catch (e) {
      toast.error((e as Error).message);
    }
  }

  return (
    <div
      role="toolbar"
      aria-label="Edit bar"
      className="flex flex-wrap items-center gap-0.5 rounded-t-xl border-b border-border bg-secondary/40 p-1"
    >
      <select
        aria-label="Text style"
        title="Text style"
        className={`${selectClass} mr-1`}
        value={on.heading}
        onChange={(e) => {
          const level = Number(e.target.value) as 0 | 1 | 2 | 3 | 4 | 5 | 6;
          if (level) run().setHeading({ level }).run();
          else run().setParagraph().run();
        }}
      >
        <option value={0}>Normal text</option>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <option key={n} value={n}>
            Heading {n} (H{n})
          </option>
        ))}
      </select>
      <Tool name="Bold" icon={Bold} on={on.bold} do={() => run().toggleBold().run()} />
      <Tool name="Italic" icon={Italic} on={on.italic} do={() => run().toggleItalic().run()} />
      <Tool
        name="Strikethrough"
        icon={Strikethrough}
        on={on.strike}
        do={() => run().toggleStrike().run()}
      />
      <Tool
        name="Highlight"
        icon={Highlighter}
        on={on.highlight}
        do={() => run().toggleHighlight().run()}
      />
      <Divider />
      <Tool
        name="Bullet list"
        icon={List}
        on={on.bullets}
        do={() => run().toggleBulletList().run()}
      />
      <Tool
        name="Numbered list"
        icon={ListOrdered}
        on={on.numbers}
        do={() => run().toggleOrderedList().run()}
      />
      <Tool name="Quote" icon={Quote} on={on.quote} do={() => run().toggleBlockquote().run()} />
      <Divider />
      <Tool name="Link" text="Link" icon={Link2} on={on.link} do={() => setDialog("link")} />
      {on.link && (
        <Tool
          name="Remove link"
          icon={Link2Off}
          do={() => run().extendMarkRange("link").unsetLink().run()}
        />
      )}
      <Tool
        name={on.image ? "Edit image and alt text" : "Add image"}
        text="Image"
        icon={ImagePlus}
        on={on.image}
        do={() => setDialog("image")}
      />
      <Tool
        name="Add table"
        icon={Table}
        on={on.table}
        do={() => run().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
      />
      <Tool name="Dividing line" icon={Minus} do={() => run().setHorizontalRule().run()} />
      <Divider />
      <Tool
        name="Clear formatting"
        icon={RemoveFormatting}
        do={() => run().unsetAllMarks().clearNodes().run()}
      />
      <Tool name="Undo" icon={Undo2} off={!on.undo} do={() => run().undo().run()} />
      <Tool name="Redo" icon={Redo2} off={!on.redo} do={() => run().redo().run()} />
      <Tool
        name="Add text from a Word, Markdown, text or HTML file"
        icon={FileUp}
        do={() => fileRef.current?.click()}
      />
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
      {on.table && (
        <div className="flex w-full flex-wrap gap-1 border-t border-border pt-1">
          {(
            [
              ["Add row", () => run().addRowAfter().run()],
              ["Add column", () => run().addColumnAfter().run()],
              ["Delete row", () => run().deleteRow().run()],
              ["Delete column", () => run().deleteColumn().run()],
              ["Delete table", () => run().deleteTable().run()],
            ] as const
          ).map(([name, act]) => (
            <Button key={name} type="button" size="sm" variant="ghost" onClick={act}>
              {name}
            </Button>
          ))}
        </div>
      )}
      {dialog === "link" && <LinkDialog editor={editor} onClose={() => setDialog(null)} />}
      {dialog === "image" && <ImageDialog editor={editor} onClose={() => setDialog(null)} />}
    </div>
  );
}

const Divider = () => <span aria-hidden="true" className="mx-1 h-5 w-px bg-border" />;

function Tool({
  name,
  text,
  icon: Icon,
  on,
  off,
  do: act,
}: {
  name: string;
  text?: string;
  icon: ElementType;
  on?: boolean;
  off?: boolean;
  do: () => void;
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant={on ? "secondary" : "ghost"}
      title={name}
      aria-label={name}
      aria-pressed={on}
      disabled={off}
      className={text ? "" : "w-9 px-0"}
      // Keeps the selection in the text while the button is pressed.
      onMouseDown={(e) => e.preventDefault()}
      onClick={act}
    >
      <Icon className="h-4 w-4" />
      {text}
    </Button>
  );
}

/** Completes an address typed without https://. */
function normalAddress(text: string): string {
  const t = text.trim();
  if (!t || /^([/#]|[a-z][a-z0-9+.-]*:)/i.test(t)) return t;
  return t.includes("@") ? `mailto:${t}` : `https://${t}`;
}

function LinkDialog({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const { data: pages } = useQuery({ queryKey: ["cms-pages"], queryFn: listPages });
  const [find, setFind] = useState<string>(editor.getAttributes("link").href ?? "");
  const wanted = find.trim().toLowerCase();
  const matches = (pages ?? []).filter(
    (p) => p.published && `${p.name} ${p.path} ${p.keyword}`.toLowerCase().includes(wanted),
  );

  function apply(href: string, name: string) {
    if (!href) return;
    const chain = editor.chain().focus();
    if (editor.state.selection.empty && !editor.isActive("link"))
      chain
        .insertContent({ type: "text", text: name, marks: [{ type: "link", attrs: { href } }] })
        .run();
    else chain.extendMarkRange("link").setLink({ href }).run();
    onClose();
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="cms">
        <DialogHeader>
          <DialogTitle>Add a link</DialogTitle>
          <DialogDescription>
            Pick a page of your site, or paste the address of another site.
          </DialogDescription>
        </DialogHeader>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            apply(normalAddress(find), find.trim());
          }}
        >
          <Input
            autoFocus
            value={find}
            onChange={(e) => setFind(e.target.value)}
            placeholder="Find a page or paste an address"
            aria-label="Page or address"
          />
          <Button type="submit" disabled={!/[/.#:]/.test(find)}>
            Use address
          </Button>
        </form>
        <ul
          aria-label="Pages"
          className="max-h-72 divide-y divide-border overflow-y-auto rounded-xl border border-border"
        >
          {matches.map((p) => (
            <li key={p.key}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-muted"
                onClick={() => apply(p.path, p.name)}
              >
                <b className="block truncate">{p.name}</b>
                <span className="block truncate text-muted-foreground">{p.path}</span>
              </button>
            </li>
          ))}
          {!matches.length && (
            <li className="p-3 text-sm text-muted-foreground">No page of the site matches.</li>
          )}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

function ImageDialog({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const editing = editor.isActive("image");
  const old = editor.getAttributes("image");
  const [src, setSrc] = useState<string>(editing ? (old.src ?? "") : "");
  const [alt, setAlt] = useState<string>(editing ? (old.alt ?? "") : "");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="cms">
        <DialogHeader>
          <DialogTitle>{editing ? "Edit the image" : "Add an image to the text"}</DialogTitle>
          <DialogDescription>
            Pick one from the library or upload a new one there.
          </DialogDescription>
        </DialogHeader>
        <MediaPicker value={src} onChange={setSrc} label="Image" />
        <TextField
          label="What the image shows (alt text)"
          value={alt}
          onChange={setAlt}
          placeholder="Friends playing a party game at a table"
          help="Read by Google and by people who can't see the image."
        />
        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!src}
            onClick={() => {
              const chain = editor.chain().focus();
              const attrs = { src, alt: alt.replace(/[[\]\n]/g, " ").trim() };
              if (editing) chain.updateAttributes("image", attrs).run();
              else chain.setImage(attrs).run();
              onClose();
            }}
          >
            {editing ? "Update image" : "Add image"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
