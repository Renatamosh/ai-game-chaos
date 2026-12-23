// Editor for one of a game's question lists: add, edit, reorder and bulk upload.
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, ListControls, selectClass } from "@/components/admin/fields";
import {
  blankItem,
  canImport,
  importColumns,
  importItems,
  itemProblem,
  parseTable,
  type Bank,
  type BankField,
  type BankItem,
} from "@/lib/question-banks";

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: BankField;
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  if (field.type === "select")
    return (
      <select
        aria-label={field.label}
        title={field.label}
        className={selectClass}
        value={field.choices.findIndex((c) => c.value === value)}
        onChange={(e) => onChange(field.choices[Number(e.target.value)].value)}
      >
        {!field.choices.some((c) => c.value === value) && <option value={-1}>Choose…</option>}
        {field.choices.map((c, i) => (
          <option key={i} value={i}>
            {c.label}
          </option>
        ))}
      </select>
    );
  if (field.type === "percent")
    return (
      <Input
        type="number"
        min={0}
        max={100}
        aria-label={field.label}
        title={field.label}
        className="w-24"
        value={Number.isNaN(value) ? "" : String(value ?? "")}
        onChange={(e) => onChange(e.target.value === "" ? NaN : Number(e.target.value))}
      />
    );
  if (field.type === "list") {
    const list = Array.from(
      { length: field.count },
      (_, i) => (value as string[] | undefined)?.[i] ?? "",
    );
    return (
      <div className="grid w-full gap-2 sm:grid-cols-2">
        {list.map((v, i) => (
          <Input
            key={i}
            aria-label={`${field.label} ${i + 1}`}
            placeholder={`${field.label} ${i + 1}`}
            value={v}
            onChange={(e) => onChange(list.map((x, j) => (j === i ? e.target.value : x)))}
          />
        ))}
      </div>
    );
  }
  if (field.type === "answers") {
    const answers = (value as { label: string; tags: string[] }[] | undefined) ?? [];
    const set = (i: number, patch: Partial<{ label: string; tags: string[] }>) =>
      onChange(answers.map((a, j) => (j === i ? { ...a, ...patch } : a)));
    return (
      <div className="w-full space-y-2">
        {answers.map((a, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[2fr_1fr]">
            <Input
              aria-label={`Answer ${i + 1}`}
              placeholder={`Answer ${i + 1}`}
              value={a.label}
              onChange={(e) => set(i, { label: e.target.value })}
            />
            <Input
              aria-label={`Result codes for answer ${i + 1}`}
              placeholder="Result codes, separated by spaces"
              value={a.tags.join(" ")}
              onChange={(e) =>
                set(i, {
                  tags: e.target.value
                    .split(/[\s,]/)
                    .filter((t, j, all) => t || j === all.length - 1),
                })
              }
            />
          </div>
        ))}
      </div>
    );
  }
  return (
    <Input
      aria-label={field.label}
      placeholder={field.label}
      className="min-w-48 flex-1"
      value={String(value ?? "")}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

export function QuestionBank({
  bank,
  items,
  legacy,
  onChange,
}: {
  bank: Bank;
  items: BankItem[];
  legacy: BankItem[];
  onChange: (items: BankItem[]) => void;
}) {
  const [find, setFind] = useState("");
  const [importing, setImporting] = useState(false);
  const [text, setText] = useState("");
  const [problems, setProblems] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const needle = find.trim().toLowerCase();
  const columns = importColumns(bank);

  function add(source: string, isCsv: boolean) {
    const result = importItems(bank, parseTable(source, isCsv));
    if (result.items.length) onChange([...result.items, ...items]);
    setProblems(result.problems);
    if (result.items.length)
      toast.success(`Added ${result.items.length}. Press Save to put them live.`);
    if (!result.problems.length && result.items.length) {
      setImporting(false);
      setText("");
    }
  }

  return (
    <Card
      title={`${bank.label} (${items.length})`}
      help={`What players see in the game. Keep at least ${bank.min}.`}
      action={
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setFind("");
              onChange([blankItem(bank), ...items]);
            }}
          >
            Add one
          </Button>
          {canImport(bank) && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setProblems([]);
                setImporting(true);
              }}
            >
              Upload many
            </Button>
          )}
        </div>
      }
    >
      {legacy.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-game-butter p-3 text-sm">
          <span>
            {legacy.length} more were typed into the old admin but never appeared in the game.
          </span>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => onChange([...items, ...legacy])}
          >
            Add them
          </Button>
        </div>
      )}
      {items.length > 8 && (
        <Input
          value={find}
          onChange={(e) => setFind(e.target.value)}
          placeholder="Find in this list"
          aria-label={`Find in ${bank.label}`}
        />
      )}
      <ul className="space-y-2">
        {items.map((item, i) => {
          if (needle && !JSON.stringify(item).toLowerCase().includes(needle)) return null;
          const problem = itemProblem(bank, item);
          return (
            <li
              key={i}
              className={`rounded-xl border p-3 ${problem ? "border-primary" : "border-border"}`}
            >
              <div className="flex items-start gap-2">
                <div className="flex flex-1 flex-wrap items-center gap-2">
                  {bank.fields.map((f) => (
                    <FieldInput
                      key={f.key}
                      field={f}
                      value={item[f.key]}
                      onChange={(v) =>
                        onChange(items.map((x, j) => (j === i ? { ...x, [f.key]: v } : x)))
                      }
                    />
                  ))}
                </div>
                <ListControls list={items} index={i} name={`item ${i + 1}`} onChange={onChange} />
              </div>
              {problem && <p className="mt-2 text-xs font-semibold text-primary">{problem}</p>}
            </li>
          );
        })}
      </ul>

      <Dialog open={importing} onOpenChange={setImporting}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Upload many: {bank.label.toLowerCase()}</DialogTitle>
            <DialogDescription>
              {columns.length === 1
                ? "Put one on each line, or upload a CSV file with one column."
                : "Copy rows from a spreadsheet, type lines with | between the columns, or upload a CSV file."}
            </DialogDescription>
          </DialogHeader>
          {columns.length > 1 && (
            <p className="rounded-lg bg-muted p-3 text-sm">
              <b>Column order:</b> {columns.join(" | ")}
              {bank.fields.map(
                (f) =>
                  f.type === "select" && (
                    <span key={f.key} className="mt-1 block text-muted-foreground">
                      {f.label}: {f.choices.map((c) => c.label).join(", ")}
                    </span>
                  ),
              )}
            </p>
          )}
          <Textarea
            rows={8}
            aria-label="Rows to add"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          {problems.length > 0 && (
            <div className="max-h-32 overflow-y-auto rounded-lg border border-primary p-3 text-sm">
              <b>{problems.length} not added:</b>
              <ul>
                {problems.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".csv,.txt,.tsv"
              className="hidden"
              aria-label="Question file"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) add(await file.text(), file.name.toLowerCase().endsWith(".csv"));
              }}
            />
            <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
              Choose a file
            </Button>
            <Button type="button" disabled={!text.trim()} onClick={() => add(text, false)}>
              Add these
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
