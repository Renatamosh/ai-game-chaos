// Settings that apply to the whole site.
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { AreaFields } from "@/components/admin/AreaFields";
import { RETIRED_PATHS } from "@/lib/retired";
import { BackupCard } from "@/components/admin/SiteContent";
import { Card, report, TextField } from "@/components/admin/fields";
import { MediaPicker } from "@/components/admin/MediaLibrary";
import type { PageSection, SiteSettings } from "@/lib/cms";
import { updateSettings } from "@/lib/cms-admin";
import {
  deleteRedirect,
  FOOTER_AREAS,
  listRedirects,
  loadAreas,
  loadSettings,
  saveAreas,
  saveRedirect,
} from "@/lib/cms-pages";

interface State {
  settings: SiteSettings;
  footer: Record<string, PageSection>;
}

export function SettingsPanel({ setDirty }: { setDirty: (d: boolean) => void }) {
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState<State | null>(null);
  const [state, setState] = useState<State | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([loadSettings(), loadAreas("footer")]).then(
      ([settings, footer]) => {
        // The footer text was once saved under another name; keep showing it.
        if (!footer.intro && footer.tagline)
          footer.intro = { ...footer.tagline, slot_key: "intro" };
        const next = { settings, footer };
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

  if (error) return <p className="p-8 text-destructive">{error}</p>;
  if (!state) return <p className="p-8 text-muted-foreground">Loading…</p>;
  const { settings, footer } = state;
  const set = (patch: Partial<SiteSettings>) =>
    setState({ ...state, settings: { ...settings, ...patch } });

  async function save() {
    if (!state) return;
    const ok = await report("Saved and live.", async () => {
      await updateSettings(state.settings);
      await saveAreas(
        "footer",
        Object.fromEntries(
          FOOTER_AREAS.filter((a) => state.footer[a.slot]).map((a) => [
            a.slot,
            state.footer[a.slot],
          ]),
        ),
      );
    });
    if (!ok) return;
    setSaved(state);
    await queryClient.invalidateQueries();
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="title-2">Site settings</h1>
        <Button onClick={save} disabled={!dirty}>
          {dirty ? "Save" : "Saved"}
        </Button>
      </div>
      <Card title="Site">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Site name"
            value={settings.site_name}
            onChange={(v) => set({ site_name: v })}
          />
          <TextField
            label="Tagline"
            value={settings.site_tagline}
            onChange={(v) => set({ site_tagline: v })}
          />
        </div>
        <TextField
          label="Description"
          long
          value={settings.default_description}
          onChange={(v) => set({ default_description: v })}
          help="Used for the homepage when it has no search description, and in the summary AI assistants read (llms.txt)."
        />
        <MediaPicker
          label="Default sharing image (1200 × 630)"
          value={settings.social_image_url}
          onChange={(v) => set({ social_image_url: v })}
        />
      </Card>
      <AreaFields
        areas={FOOTER_AREAS}
        values={footer}
        onChange={(f) => setState({ ...state, footer: f })}
      />
      <Redirects />
      <Card
        title="robots.txt"
        help="Tells search engines what they may read. A mistake here can remove the site from Google."
      >
        <TextField
          label="Rules"
          long
          value={settings.robots_txt}
          onChange={(v) => set({ robots_txt: v })}
          help="Pages you block on their SEO tab, /admin and both sitemap addresses are added for you."
        />
      </Card>
      <Card
        title="Sitemaps"
        help="Both update themselves when you add, publish, move or delete a page. Pages set to noindex or blocked in robots.txt are left out."
      >
        <ul className="space-y-1 text-sm">
          {["/sitemap.xml", "/sitemap.txt", "/robots.txt"].map((path) => (
            <li key={path}>
              <a className="text-primary underline" href={path} target="_blank" rel="noreferrer">
                omg-games.com{path}
              </a>
            </li>
          ))}
        </ul>
      </Card>
      <BackupCard />
    </div>
  );
}

function Redirects() {
  const queryClient = useQueryClient();
  const { data } = useQuery({ queryKey: ["cms-redirects"], queryFn: listRedirects });
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["cms-redirects"] });
  // The site answers these itself, whatever is saved here.
  const own = (data ?? []).filter((r) => !(r.from in RETIRED_PATHS));
  return (
    <Card
      title="Redirects"
      help="Send an old address to a new one. Changing a page's address adds one for you. A redirect only applies when no page exists at the old address."
    >
      <ul className="space-y-1 text-sm">
        {own.map((r) => (
          <li
            key={r.from}
            className="flex items-center justify-between gap-3 rounded-lg border border-border px-3 py-1"
          >
            <span className="min-w-0 break-words">
              {r.from} → {r.to}
            </span>
            <Button
              size="sm"
              variant="ghost"
              aria-label={`Remove redirect from ${r.from}`}
              onClick={async () => {
                await report("Redirect removed", () => deleteRedirect(r.from));
                void refresh();
              }}
            >
              Remove
            </Button>
          </li>
        ))}
      </ul>
      <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <TextField label="Old address" value={from} onChange={setFrom} placeholder="/old-page" />
        <TextField label="New address" value={to} onChange={setTo} placeholder="/games" />
        <Button
          variant="outline"
          disabled={!from || !to}
          onClick={async () => {
            if (
              !(await report("Redirect added", async () => {
                const old = from.trim().replace(/(.)\/+$/, "$1");
                if (old in RETIRED_PATHS)
                  throw new Error(`${old} already leads to ${RETIRED_PATHS[old]}.`);
                await saveRedirect(old, to.trim());
              }))
            )
              return;
            setFrom("");
            setTo("");
            void refresh();
          }}
        >
          Add redirect
        </Button>
      </div>
      <details className="text-sm">
        <summary className="cursor-pointer font-bold">
          {Object.keys(RETIRED_PATHS).length} old addresses that are always redirected
        </summary>
        <ul className="mt-2 space-y-1">
          {Object.entries(RETIRED_PATHS).map(([old, now]) => (
            <li key={old} className="break-words">
              {old} → {now}
            </li>
          ))}
        </ul>
      </details>
    </Card>
  );
}
