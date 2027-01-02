// Small building blocks shared by the CMS screens.
import { useId, type ReactNode } from "react";
import { ArrowDown, ArrowUp, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function Card({
  title,
  help,
  action,
  children,
}: {
  title?: string;
  help?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      data-card={title}
      className="scroll-mt-40 rounded-[22px] border-2 border-border bg-card p-5 sm:p-6"
    >
      {title && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-[22px] leading-tight">{title}</h2>
            {help && <p className="mt-0.5 max-w-2xl text-muted-foreground [overflow-wrap:anywhere]">{help}</p>}
          </div>
          {action}
        </div>
      )}
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function TextField({
  label,
  value,
  onChange,
  help,
  long,
  range,
  ...rest
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  help?: string;
  long?: boolean;
  /** Shows a character count against this target. */
  range?: readonly [number, number];
  placeholder?: string;
  type?: string;
  disabled?: boolean;
}) {
  const id = useId();
  const n = value.length;
  const good = range && n >= range[0] && n <= range[1];
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={id}>{label}</Label>
        {range && (
          <span
            className={`shrink-0 text-xs ${good ? "text-muted-foreground" : "font-semibold text-destructive"}`}
          >
            {n} of {range[0]}–{range[1]} characters
          </span>
        )}
      </div>
      {long ? (
        <Textarea
          id={id}
          rows={3}
          className="mt-1.5"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          {...rest}
        />
      ) : (
        <Input
          id={id}
          className="mt-1.5"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          {...rest}
        />
      )}
      {help && <p className="mt-1 text-xs text-muted-foreground">{help}</p>}
    </div>
  );
}

export function Check({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2 text-sm">
      <input
        type="checkbox"
        className="mt-0.5 h-4 w-4 accent-primary"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

export const pill = "rounded-[13px] px-4 py-2 font-extrabold";

/** A row of choices, like the category and mood buttons on the site. */
export function Choices<T extends string>({
  label,
  options,
  value,
  onChange,
  tabs = false,
}: {
  label: string;
  options: [T, string][];
  value: T;
  onChange: (v: T) => void;
  tabs?: boolean;
}) {
  return (
    <div role={tabs ? "tablist" : "group"} aria-label={label} className="flex flex-wrap gap-2">
      {options.map(([id, name]) => (
        <button
          key={id}
          type="button"
          {...(tabs
            ? { role: "tab", "aria-selected": value === id }
            : { "aria-pressed": value === id })}
          onClick={() => onChange(id)}
          className={`${pill} ${value === id ? "bg-plum text-white" : "bg-muted hover:bg-secondary"}`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

export const selectClass = "h-9 rounded-md border border-input bg-background px-2 text-sm";

export function moved<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** Up, down and remove buttons for one item of a list. */
export function ListControls<T>({
  list,
  index,
  name,
  onChange,
}: {
  list: T[];
  index: number;
  name: string;
  onChange: (l: T[]) => void;
}) {
  return (
    <div className="flex shrink-0 gap-1">
      <Button
        type="button"
        size="icon"
        variant="ghost"
        aria-label={`Move ${name} up`}
        disabled={index === 0}
        onClick={() => onChange(moved(list, index, index - 1))}
      >
        <ArrowUp className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        aria-label={`Move ${name} down`}
        disabled={index === list.length - 1}
        onClick={() => onChange(moved(list, index, index + 1))}
      >
        <ArrowDown className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        size="icon"
        variant="ghost"
        aria-label={`Remove ${name}`}
        onClick={() => onChange(list.filter((_, i) => i !== index))}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );
}

/** Runs a save and reports the outcome. Resolves to false when it failed. */
export async function report(done: string, fn: () => Promise<unknown>): Promise<boolean> {
  try {
    await fn();
    toast.success(done);
    return true;
  } catch (e) {
    toast.error((e as Error).message);
    return false;
  }
}
