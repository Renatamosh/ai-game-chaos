// The newsletter tab: the popup's settings and everyone who signed up.
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, Check, report, TextField } from "@/components/admin/fields";
import { loadAreas, saveAreas } from "@/lib/cms-pages";
import {
  deleteSignup,
  fetchSignups,
  POPUP_TEXT,
  privacyPolicyIsLive,
  signupsCsv,
  type Signup,
} from "@/lib/newsletter";
import { downloadFile } from "@/lib/utils";
import setupSql from "../../../supabase/migrations/20261223170000_newsletter_signups.sql?raw";

interface Settings {
  title: string;
  body: string;
  cta_label: string;
  cta_href: string;
}

export function NewsletterPanel({
  setDirty,
  onOpenPage,
}: {
  setDirty: (d: boolean) => void;
  onOpenPage: (path: string) => void;
}) {
  const { data: signups, error } = useQuery({ queryKey: ["signups"], queryFn: fetchSignups });
  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">Newsletter</h1>
      {error && <p className="text-primary">{error.message}</p>}
      {signups === null && <SetupCard />}
      <PopupCard ready={Boolean(signups)} setDirty={setDirty} onOpenPage={onOpenPage} />
      {signups && <SignupList signups={signups} />}
    </div>
  );
}

function SetupCard() {
  return (
    <Card
      title="One step before the first signup"
      help="The database needs a protected table for the addresses. Copy the text below into the SQL editor of the site's database and run it once, or ask Lovable to run it as a migration. Then reload this page."
    >
      <Button
        variant="outline"
        onClick={() => report("Copied", () => navigator.clipboard.writeText(setupSql))}
      >
        Copy the setup text
      </Button>
      <details className="text-sm">
        <summary className="cursor-pointer font-semibold">See it</summary>
        <pre className="mt-2 max-h-80 overflow-auto rounded-xl bg-muted p-3 text-xs">
          {setupSql}
        </pre>
      </details>
    </Card>
  );
}

function PopupCard({
  ready,
  setDirty,
  onOpenPage,
}: {
  ready: boolean;
  setDirty: (d: boolean) => void;
  onOpenPage: (path: string) => void;
}) {
  const queryClient = useQueryClient();
  const { data: privacy } = useQuery({
    queryKey: ["privacy-policy-live"],
    queryFn: privacyPolicyIsLive,
  });
  const [saved, setSaved] = useState<Settings | null>(null);
  const [state, setState] = useState<Settings | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    loadAreas("footer").then(
      ({ newsletter: n }) => {
        const next = {
          title: n?.title ?? "",
          body: n?.body ?? "",
          cta_label: n?.cta_label ?? "",
          cta_href: n?.cta_href ?? "",
        };
        setSaved(next);
        setState(next);
      },
      (e) => setError((e as Error).message),
    );
  }, []);
  const dirty = JSON.stringify(state) !== JSON.stringify(saved);
  useEffect(() => {
    setDirty(dirty);
    return () => setDirty(false);
  }, [dirty, setDirty]);
  if (error) return <p className="text-primary">{error}</p>;
  if (!state) return null;
  const set = (patch: Partial<Settings>) => setState({ ...state, ...patch });
  const on = state.cta_href === "on";
  const allowed = ready && privacy === true;

  return (
    <Card
      title="Popup"
      help="A small card in the corner after 20 seconds. Someone who closes it does not see it again for a month."
      action={
        <Button
          size="sm"
          disabled={!dirty}
          onClick={async () => {
            if (
              !(await report("Saved and live.", () => saveAreas("footer", { newsletter: state })))
            )
              return;
            setSaved(state);
            await queryClient.invalidateQueries();
          }}
        >
          {dirty ? "Save" : "Saved"}
        </Button>
      }
    >
      <Check
        label="Show the popup on the site"
        checked={on}
        disabled={!on && !allowed}
        onChange={(v) => set({ cta_href: v ? "on" : "" })}
      />
      {privacy === false && (
        <p className="rounded-xl bg-game-butter p-3 text-sm">
          The popup asks for personal data, so the site needs a live privacy policy at
          /privacy-policy first. Fill in the highlighted details on that page and publish it.{" "}
          <button className="font-bold underline" onClick={() => onOpenPage("/privacy-policy")}>
            Open the privacy policy
          </button>
        </p>
      )}
      <TextField
        label="Heading"
        value={state.title}
        placeholder={POPUP_TEXT.title}
        onChange={(title) => set({ title })}
      />
      <TextField
        label="Text"
        long
        value={state.body}
        placeholder={POPUP_TEXT.body}
        onChange={(body) => set({ body })}
      />
      <TextField
        label="Button"
        value={state.cta_label}
        placeholder={POPUP_TEXT.button}
        onChange={(cta_label) => set({ cta_label })}
      />
    </Card>
  );
}

function SignupList({ signups }: { signups: Signup[] }) {
  const queryClient = useQueryClient();
  const [find, setFind] = useState("");
  const [limit, setLimit] = useState(100);
  const shown = signups.filter((s) => s.email.includes(find.trim().toLowerCase()));
  return (
    <Card
      title={`Signups (${signups.length})`}
      help="Only admins can see this list. The CMS does not send emails: download the list and import it into your newsletter service."
      action={
        <Button
          size="sm"
          variant="outline"
          disabled={!signups.length}
          onClick={() =>
            downloadFile(
              `newsletter-signups-${new Date().toISOString().slice(0, 10)}.csv`,
              signupsCsv(signups),
              "text/csv",
            )
          }
        >
          Download as CSV
        </Button>
      }
    >
      <Input
        value={find}
        onChange={(e) => setFind(e.target.value)}
        placeholder="Find an email address"
        aria-label="Find an email address"
      />
      <ul className="divide-y divide-border">
        {shown.slice(0, limit).map((s) => (
          <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2 text-sm">
            <b className="min-w-0 flex-1 basis-56 break-all">{s.email}</b>
            <span className="text-muted-foreground">{s.page}</span>
            <span className="text-muted-foreground">
              {new Date(s.created_at).toLocaleDateString()}
            </span>
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Remove ${s.email}`}
              onClick={async () => {
                if (!window.confirm(`Remove ${s.email} from the list for good?`)) return;
                await report("Removed", () => deleteSignup(s.id));
                await queryClient.invalidateQueries({ queryKey: ["signups"] });
              }}
            >
              Remove
            </Button>
          </li>
        ))}
      </ul>
      {shown.length === 0 && (
        <p className="text-sm text-muted-foreground">
          {signups.length ? "No address matches." : "Nobody has signed up yet."}
        </p>
      )}
      {shown.length > limit && (
        <Button variant="outline" onClick={() => setLimit(limit + 100)}>
          Show more
        </Button>
      )}
    </Card>
  );
}
