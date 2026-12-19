// Single-file admin SPA at /admin.
// Anyone can sign up, but only users with role='admin' can mutate. The DB
// trigger promotes the first user to admin automatically. RLS policies on
// every CMS table enforce this server-side, so the UI is just convenience.

import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import {
  fetchAllBlogPosts,
  fetchAllCategories,
  fetchAllClusters,
  fetchAllGameContent,
  fetchAllGames,
  fetchAllSections,
  fetchClusterPages,
  fetchSiteSettings,
  KNOWN_PAGE_KEYS,
  type BlogPost,
  type Category,
  type Cluster,
  type ClusterPage,
  type Game,
  type GameContent,
  type PageSection,
  type SiteSettings,
} from "@/lib/cms";
import {
  deleteBlogPost,
  deleteCategory,
  deleteCluster,
  deleteClusterPage,
  deleteGame,
  deleteGameContent,
  deleteSection,
  getMyRole,
  updateSettings,
  upsertBlogPost,
  upsertCategory,
  upsertCluster,
  upsertClusterPage,
  upsertGame,
  upsertGameContent,
  upsertSection,
} from "@/lib/cms-admin";
import { MediaLibraryPanel, MediaPicker } from "@/components/admin/MediaLibrary";
import { MarkdownEditor } from "@/components/admin/MarkdownEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { isAdminRole } from "@/lib/admin-access";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — OMG Games" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

type Tab =
  | "sections"
  | "games"
  | "game-content"
  | "blog"
  | "categories"
  | "clusters"
  | "media"
  | "settings";

function AdminPage() {
  const [session, setSession] = useState<unknown | null | undefined>(undefined);

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any).auth.getSession().then(({ data }: any) => setSession(data.session));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: sub } = (supabase as any).auth.onAuthStateChange((_evt: string, s: unknown) => setSession(s));
    return () => sub?.subscription?.unsubscribe?.();
  }, []);

  if (session === undefined) return <Shell><div className="p-8 text-muted-foreground">Loading…</div></Shell>;
  if (!session) return <AuthScreen />;
  return <Dashboard key={(session as { user: { id: string } }).user.id} userId={(session as { user: { id: string } }).user.id} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border/60">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
          <a href="/" className="font-extrabold">
            <span className="text-gradient-chaos">OMG</span> Admin
          </a>
          <a href="/" className="text-sm text-muted-foreground hover:text-foreground">← back to site</a>
        </div>
      </header>
      {children}
    </div>
  );
}

function AuthScreen() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const auth = (supabase as any).auth;
      if (mode === "signup") {
        const redirectTo = `${window.location.origin}/admin`;
        const { error } = await auth.signUp({ email, password: pwd, options: { emailRedirectTo: redirectTo } });
        if (error) throw error;
        setNotice("Account created. Check your email for the confirmation link, then sign in.");
        toast.success("Account created. Check your email to confirm it.");
      } else {
        const { error } = await auth.signInWithPassword({ email, password: pwd });
        if (error) throw error;
        toast.success("Signed in.");
      }
    } catch (err) {
      const raw = (err as Error).message || "Something went wrong.";
      const friendly = /invalid login credentials/i.test(raw)
        ? "That email and password don't match an account. Check them, or create an account."
        : /weak|pwned|known to be weak/i.test(raw)
          ? "That password is too common. Pick a longer, less obvious one."
          : /already registered|user already/i.test(raw)
            ? "An account with that email already exists — switch to Sign in."
            : /email not confirmed/i.test(raw)
              ? "Confirm your email first — check your inbox for the link."
              : raw;
      setError(friendly);
      toast.error(friendly);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <div className="mx-auto mt-16 max-w-sm rounded-2xl border border-border bg-card p-6">
        <div className="mb-5 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
          <button
            type="button"
            onClick={() => setMode("signin")}
            className={`rounded-lg px-3 py-2 text-sm font-semibold ${mode === "signin" ? "bg-background shadow" : "text-muted-foreground"}`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => setMode("signup")}
            className={`rounded-lg px-3 py-2 text-sm font-semibold ${mode === "signup" ? "bg-background shadow" : "text-muted-foreground"}`}
          >
            Create account
          </button>
        </div>
        <h1 className="text-2xl font-extrabold">{mode === "signup" ? "Create admin account" : "Admin sign in"}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          The first account to sign up becomes the site admin automatically.
        </p>
        <form className="mt-6 space-y-3" onSubmit={submit}>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <Label htmlFor="pwd">Password</Label>
            <Input id="pwd" type="password" value={pwd} onChange={(e) => setPwd(e.target.value)} required minLength={6} />
          </div>
          {error && (
            <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {error}
            </p>
          )}
          {notice && (
            <p className="rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-sm text-foreground">
              {notice}
            </p>
          )}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? "…" : mode === "signup" ? "Sign up" : "Sign in"}
          </Button>
        </form>
      </div>
    </Shell>
  );
}

function Dashboard({ userId }: { userId: string }) {
  const [tab, setTab] = useState<Tab>("sections");
  const { data: role, isPending, isError } = useQuery({ queryKey: ["my-role", userId], queryFn: getMyRole, staleTime: 0 });
  const queryClient = useQueryClient();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).auth.signOut();
  }

  if (isPending) return <Shell><div className="p-8 text-muted-foreground">Checking admin access…</div></Shell>;
  if (isError || !isAdminRole(role)) return (
    <Shell>
      <div className="mx-auto mt-16 max-w-sm rounded-2xl border border-border bg-card p-6">
        <h1 className="text-2xl font-extrabold">Admin access required</h1>
        <p className="mt-2 text-sm text-muted-foreground">This account cannot access the administration area. Sign in with an admin account.</p>
        <Button className="mt-4" variant="outline" onClick={signOut}>Sign out</Button>
      </div>
    </Shell>
  );

  return (
    <Shell>
      <div className="mx-auto max-w-7xl px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-extrabold">Site Admin</h1>
            <p className="text-sm text-muted-foreground">
              Role: <span className={role === "admin" ? "text-primary font-semibold" : "text-destructive"}>{role ?? "…"}</span>
              {role !== "admin" && " — writes will be rejected by RLS."}
            </p>
          </div>
          <Button variant="outline" onClick={signOut}>Sign out</Button>
        </div>

        <nav className="mt-6 flex flex-wrap gap-2">
          {([
            ["sections", "Page sections"],
            ["games", "Games"],
            ["game-content", "Game content"],
            ["blog", "Blog posts"],
            ["categories", "Categories"],
            ["clusters", "SEO clusters"],
            ["media", "Media library"],
            ["settings", "Site settings"],
          ] as [Tab, string][]).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`rounded-full border px-4 py-1.5 text-sm font-semibold ${
                tab === id ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="mt-6">
          {tab === "sections" && <SectionsPanel />}
          {tab === "games" && <GamesPanel />}
          {tab === "game-content" && <GameContentPanel />}
          {tab === "blog" && <BlogPanel />}
          {tab === "categories" && <CategoriesPanel />}
          {tab === "clusters" && <ClustersPanel />}
          {tab === "media" && <MediaLibraryPanel />}
          {tab === "settings" && <SettingsPanel />}
        </div>
      </div>
    </Shell>
  );
}

// ---------- generic helpers ----------
function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-2xl border border-border bg-card p-5">{children}</div>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Label className="text-xs uppercase tracking-wide text-muted-foreground">{label}</Label>
      <div className="mt-1">{children}</div>
    </div>
  );
}

function useInvalidator(keys: (string | number)[][]) {
  const qc = useQueryClient();
  return () => keys.forEach((k) => qc.invalidateQueries({ queryKey: k }));
}

async function withToast<T>(label: string, fn: () => Promise<T>): Promise<T | undefined> {
  try {
    const r = await fn();
    toast.success(label);
    return r;
  } catch (e) {
    toast.error((e as Error).message);
    return undefined;
  }
}

// ---------- panels ----------
function SectionsPanel() {
  const { data } = useQuery({ queryKey: ["sections-all"], queryFn: fetchAllSections });
  const invalidate = useInvalidator([["sections-all"], ["sections", "home"], ["sections", "games-index"], ["sections", "blog-index"], ["sections", "footer"]]);
  const [draft, setDraft] = useState<Partial<PageSection>>({ page_key: "home", slot_key: "", title: "", subtitle: "", body: "", cta_label: "", cta_href: "", sort_order: 0, image_url: "" });

  const grouped = useMemo(() => {
    const m: Record<string, PageSection[]> = {};
    (data ?? []).forEach((s) => { (m[s.page_key] ??= []).push(s); });
    return m;
  }, [data]);

  return (
    <div className="space-y-6">
      <Card>
        <h2 className="text-lg font-bold">Add / overwrite section</h2>
        <p className="text-sm text-muted-foreground">Sections are keyed by page + slot. Saving overwrites the same key.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Page key">
            <Input
              list="known-pages"
              value={draft.page_key ?? ""}
              onChange={(e) => setDraft({ ...draft, page_key: e.target.value })}
              placeholder="home, games-index, blog-index, footer, game:slug…"
            />
            <datalist id="known-pages">
              {KNOWN_PAGE_KEYS.map((k) => <option key={k} value={k} />)}
            </datalist>
          </Field>
          <Field label="Slot key">
            <Input value={draft.slot_key ?? ""} onChange={(e) => setDraft({ ...draft, slot_key: e.target.value })} placeholder="hero, seo, daily-cta…" />
          </Field>
          <Field label="Title"><Input value={draft.title ?? ""} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></Field>
          <Field label="Subtitle"><Input value={draft.subtitle ?? ""} onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} /></Field>
          <Field label="CTA label"><Input value={draft.cta_label ?? ""} onChange={(e) => setDraft({ ...draft, cta_label: e.target.value })} /></Field>
          <Field label="CTA href"><Input value={draft.cta_href ?? ""} onChange={(e) => setDraft({ ...draft, cta_href: e.target.value })} /></Field>
          <div className="sm:col-span-2">
            <Field label="Body"><Textarea rows={4} value={draft.body ?? ""} onChange={(e) => setDraft({ ...draft, body: e.target.value })} /></Field>
          </div>
          <Field label="Sort order"><Input type="number" value={draft.sort_order ?? 0} onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })} /></Field>
          <div className="sm:col-span-2">
            <MediaPicker label="Image" value={draft.image_url ?? ""} onChange={(url) => setDraft({ ...draft, image_url: url })} />
          </div>
        </div>
        <Button
          className="mt-4"
          onClick={async () => {
            if (!draft.page_key || !draft.slot_key) return toast.error("page_key and slot_key required");
            await withToast("Saved section", () =>
              upsertSection({
                page_key: draft.page_key!,
                slot_key: draft.slot_key!,
                title: draft.title ?? "",
                subtitle: draft.subtitle ?? "",
                body: draft.body ?? "",
                cta_label: draft.cta_label ?? "",
                cta_href: draft.cta_href ?? "",
                sort_order: draft.sort_order ?? 0,
                image_url: draft.image_url ?? "",
              }),
            );
            invalidate();
          }}
        >
          Save section
        </Button>
      </Card>

      {Object.keys(grouped).sort().map((page) => (
        <Card key={page}>
          <h3 className="text-md font-bold">{page}</h3>
          <div className="mt-3 space-y-3">
            {grouped[page].map((s) => (
              <SectionRow key={s.id} s={s} onChange={invalidate} />
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

function SectionRow({ s, onChange }: { s: PageSection; onChange: () => void }) {
  const [row, setRow] = useState(s);
  return (
    <div className="rounded-xl border border-border bg-background/40 p-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <Field label="Slot"><Input value={row.slot_key} onChange={(e) => setRow({ ...row, slot_key: e.target.value })} /></Field>
        <Field label="Title"><Input value={row.title} onChange={(e) => setRow({ ...row, title: e.target.value })} /></Field>
        <Field label="Subtitle"><Input value={row.subtitle} onChange={(e) => setRow({ ...row, subtitle: e.target.value })} /></Field>
        <Field label="CTA label"><Input value={row.cta_label} onChange={(e) => setRow({ ...row, cta_label: e.target.value })} /></Field>
        <Field label="CTA href"><Input value={row.cta_href} onChange={(e) => setRow({ ...row, cta_href: e.target.value })} /></Field>
        <Field label="Sort order"><Input type="number" value={row.sort_order} onChange={(e) => setRow({ ...row, sort_order: Number(e.target.value) })} /></Field>
        <div className="sm:col-span-2">
          <Field label="Body"><Textarea rows={3} value={row.body} onChange={(e) => setRow({ ...row, body: e.target.value })} /></Field>
        </div>
        <div className="sm:col-span-2">
          <MediaPicker label="Image" value={row.image_url ?? ""} onChange={(url) => setRow({ ...row, image_url: url })} />
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <Button size="sm" onClick={async () => { await withToast("Saved", () => upsertSection(row)); onChange(); }}>Save</Button>
        <Button size="sm" variant="destructive" onClick={async () => { if (confirm("Delete?")) { await withToast("Deleted", () => deleteSection(s.id)); onChange(); } }}>Delete</Button>
      </div>
    </div>
  );
}

function GamesPanel() {
  const { data } = useQuery({ queryKey: ["games-all"], queryFn: fetchAllGames });
  const invalidate = useInvalidator([["games-all"], ["games"], ["nav-games"]]);
  const [open, setOpen] = useState<string | null>(null);
  const [draftSlug, setDraftSlug] = useState("");

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-end gap-3">
          <Field label="New game slug">
            <Input value={draftSlug} onChange={(e) => setDraftSlug(e.target.value)} placeholder="my-new-game" />
          </Field>
          <Button
            onClick={async () => {
              if (!draftSlug) return;
              await withToast("Created", () => upsertGame({ slug: draftSlug, title: draftSlug, tagline: "", description: "", category: "Party", time_label: "1 min", emoji: "🎲", game_kind: "custom", keywords: [], seo_title: null, seo_description: null, intro: "", outro: "", sort_order: 99, published: false }));
              setDraftSlug("");
              invalidate();
            }}
          >
            Create
          </Button>
        </div>
      </Card>
      {(data ?? []).map((g) => (
        <Card key={g.id}>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-lg font-bold">{g.emoji} {g.title} <span className="text-sm text-muted-foreground">/{g.slug}</span></div>
              <div className="text-sm text-muted-foreground">{g.tagline}</div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setOpen(open === g.id ? null : g.id)}>{open === g.id ? "Close" : "Edit"}</Button>
              <Button size="sm" variant="destructive" onClick={async () => { if (confirm(`Delete ${g.slug}?`)) { await withToast("Deleted", () => deleteGame(g.slug)); invalidate(); } }}>Delete</Button>
            </div>
          </div>
          {open === g.id && <GameEdit game={g} onSaved={invalidate} />}
        </Card>
      ))}
    </div>
  );
}

function GameEdit({ game, onSaved }: { game: Game; onSaved: () => void }) {
  const [row, setRow] = useState<Game>(game);
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <Field label="Title"><Input value={row.title} onChange={(e) => setRow({ ...row, title: e.target.value })} /></Field>
      <Field label="Slug (URL)"><Input value={row.slug} onChange={(e) => setRow({ ...row, slug: e.target.value })} /></Field>
      <Field label="Tagline"><Input value={row.tagline} onChange={(e) => setRow({ ...row, tagline: e.target.value })} /></Field>
      <Field label="Emoji"><Input value={row.emoji} onChange={(e) => setRow({ ...row, emoji: e.target.value })} /></Field>
      <Field label="Category"><Input value={row.category} onChange={(e) => setRow({ ...row, category: e.target.value })} /></Field>
      <Field label="Time label"><Input value={row.time_label} onChange={(e) => setRow({ ...row, time_label: e.target.value })} /></Field>
      <Field label="Game kind (internal)"><Input value={row.game_kind} onChange={(e) => setRow({ ...row, game_kind: e.target.value })} /></Field>
      <Field label="Sort order"><Input type="number" value={row.sort_order} onChange={(e) => setRow({ ...row, sort_order: Number(e.target.value) })} /></Field>
      <Field label="SEO title"><Input value={row.seo_title ?? ""} onChange={(e) => setRow({ ...row, seo_title: e.target.value })} /></Field>
      <Field label="Keywords (comma)"><Input value={(row.keywords ?? []).join(", ")} onChange={(e) => setRow({ ...row, keywords: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} /></Field>
      <div className="sm:col-span-2"><Field label="SEO description"><Textarea rows={2} value={row.seo_description ?? ""} onChange={(e) => setRow({ ...row, seo_description: e.target.value })} /></Field></div>
      <div className="sm:col-span-2"><Field label="Description"><Textarea rows={3} value={row.description} onChange={(e) => setRow({ ...row, description: e.target.value })} /></Field></div>
      <div className="sm:col-span-2"><Field label="Intro (on-page top copy)"><Textarea rows={3} value={row.intro} onChange={(e) => setRow({ ...row, intro: e.target.value })} /></Field></div>
      <div className="sm:col-span-2"><Field label="Outro (on-page bottom copy)"><Textarea rows={3} value={row.outro} onChange={(e) => setRow({ ...row, outro: e.target.value })} /></Field></div>
      <div className="sm:col-span-2"><MediaPicker label="Cover image" value={row.image_url ?? ""} onChange={(url) => setRow({ ...row, image_url: url })} /></div>
      <Field label="Published"><input type="checkbox" checked={row.published} onChange={(e) => setRow({ ...row, published: e.target.checked })} /></Field>
      <div className="sm:col-span-2 flex gap-2">
        <Button onClick={async () => { await withToast("Saved", () => upsertGame(row)); onSaved(); }}>Save game</Button>
      </div>
    </div>
  );
}

function GameContentPanel() {
  const { data: games } = useQuery({ queryKey: ["games-all"], queryFn: fetchAllGames });
  const { data: content } = useQuery({ queryKey: ["game-content-all"], queryFn: fetchAllGameContent });
  const invalidate = useInvalidator([["game-content-all"]]);
  const [filter, setFilter] = useState<string>("");
  const [draft, setDraft] = useState<{ game_slug: string; kind: string; payload: string; sort_order: number }>({ game_slug: "", kind: "", payload: "{}", sort_order: 0 });

  const rows = useMemo(
    () => (content ?? []).filter((c) => !filter || c.game_slug === filter),
    [content, filter],
  );

  return (
    <div className="space-y-4">
      <Card>
        <h2 className="text-lg font-bold">Add content row</h2>
        <p className="text-sm text-muted-foreground">Content is keyed by game + kind, with JSON payload. Shapes:
          <br />• <b>dilemma</b>: {`{ "a": "…", "b": "…", "category": "funny|moral|extreme|weird" }`}
          <br />• <b>prompt</b>: {`{ "text": "…", "kind": "truth|dare", "level": "mild|spicy|unhinged" }`}
          <br />• <b>flag</b>: {`{ "text": "…", "kind": "red|green" }`}
          <br />• <b>take</b>: {`{ "text": "…" }`}
          <br />• <b>movie</b>: {`{ "emoji": "🦁👑", "title": "Lion King", "options": ["…","…","…","…"] }`}
          <br />• <b>question</b> (vibe-check): {`{ "prompt": "…", "options": [{"text":"…","vibe":"…"}] }`}
          <br />• <b>scenario</b> (gm): {`{ "id":"…", "label":"…", "emoji":"…", "blurb":"…" }`}
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Field label="Game">
            <select className="w-full rounded-md border border-border bg-background p-2" value={draft.game_slug} onChange={(e) => setDraft({ ...draft, game_slug: e.target.value })}>
              <option value="">— pick —</option>
              {(games ?? []).map((g) => <option key={g.slug} value={g.slug}>{g.title}</option>)}
            </select>
          </Field>
          <Field label="Kind"><Input value={draft.kind} onChange={(e) => setDraft({ ...draft, kind: e.target.value })} /></Field>
          <Field label="Sort"><Input type="number" value={draft.sort_order} onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })} /></Field>
          <div className="sm:col-span-3">
            <Field label="Payload (JSON)"><Textarea rows={4} value={draft.payload} onChange={(e) => setDraft({ ...draft, payload: e.target.value })} /></Field>
          </div>
        </div>
        <Button
          className="mt-3"
          onClick={async () => {
            if (!draft.game_slug || !draft.kind) return toast.error("Game and kind required");
            let payload: Record<string, unknown>;
            try { payload = JSON.parse(draft.payload); } catch { return toast.error("Invalid JSON"); }
            await withToast("Added", () => upsertGameContent({ game_slug: draft.game_slug, kind: draft.kind, payload, sort_order: draft.sort_order }));
            setDraft({ ...draft, payload: "{}" });
            invalidate();
          }}
        >
          Add row
        </Button>
      </Card>

      <Card>
        <div className="flex items-center gap-3">
          <Field label="Filter by game">
            <select className="rounded-md border border-border bg-background p-2" value={filter} onChange={(e) => setFilter(e.target.value)}>
              <option value="">All</option>
              {(games ?? []).map((g) => <option key={g.slug} value={g.slug}>{g.title}</option>)}
            </select>
          </Field>
          <div className="text-sm text-muted-foreground">{rows.length} rows</div>
        </div>
        <div className="mt-4 space-y-2">
          {rows.map((c) => <GameContentRow key={c.id} c={c} onChange={invalidate} />)}
        </div>
      </Card>
    </div>
  );
}

function GameContentRow({ c, onChange }: { c: GameContent; onChange: () => void }) {
  const [row, setRow] = useState<GameContent & { payloadText: string }>({ ...c, payloadText: JSON.stringify(c.payload, null, 2) });
  return (
    <div className="rounded-xl border border-border bg-background/40 p-3">
      <div className="grid gap-2 sm:grid-cols-4">
        <Field label="Game slug"><Input value={row.game_slug} onChange={(e) => setRow({ ...row, game_slug: e.target.value })} /></Field>
        <Field label="Kind"><Input value={row.kind} onChange={(e) => setRow({ ...row, kind: e.target.value })} /></Field>
        <Field label="Sort"><Input type="number" value={row.sort_order} onChange={(e) => setRow({ ...row, sort_order: Number(e.target.value) })} /></Field>
        <div className="sm:col-span-4">
          <Field label="Payload"><Textarea rows={4} value={row.payloadText} onChange={(e) => setRow({ ...row, payloadText: e.target.value })} /></Field>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <Button size="sm" onClick={async () => {
          let payload: Record<string, unknown>;
          try { payload = JSON.parse(row.payloadText); } catch { return toast.error("Invalid JSON"); }
          await withToast("Saved", () => upsertGameContent({ id: row.id, game_slug: row.game_slug, kind: row.kind, payload, sort_order: row.sort_order }));
          onChange();
        }}>Save</Button>
        <Button size="sm" variant="destructive" onClick={async () => { if (confirm("Delete?")) { await withToast("Deleted", () => deleteGameContent(c.id)); onChange(); } }}>Delete</Button>
      </div>
    </div>
  );
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/['’"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

function BlogPanel() {
  const { data } = useQuery({ queryKey: ["blog-all"], queryFn: fetchAllBlogPosts });
  const invalidate = useInvalidator([["blog-all"]]);
  const [open, setOpen] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftSlug, setDraftSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);

  return (
    <div className="space-y-4">
      <Card>
        <div className="text-sm font-bold">New post</div>
        <div className="mt-3 grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <Field label="Title">
            <Input
              value={draftTitle}
              onChange={(e) => {
                setDraftTitle(e.target.value);
                if (!slugTouched) setDraftSlug(slugify(e.target.value));
              }}
              placeholder="10 party games that ruin friendships"
            />
          </Field>
          <Field label="Slug (web address)">
            <Input
              value={draftSlug}
              onChange={(e) => { setSlugTouched(true); setDraftSlug(slugify(e.target.value)); }}
              placeholder="my-post"
            />
          </Field>
          <Button onClick={async () => {
            const slug = draftSlug || slugify(draftTitle);
            if (!slug) return toast.error("Add a title first");
            await withToast("Created as draft", () => upsertBlogPost({
              slug,
              title: draftTitle || slug,
              description: "",
              category: "general",
              body_markdown: "",
              read_time: "3 min read",
              published_at: new Date().toISOString().slice(0, 10),
              seo_title: null,
              seo_description: null,
              image_url: "",
              published: false,
            }));
            setDraftTitle("");
            setDraftSlug("");
            setSlugTouched(false);
            invalidate();
          }}>Create draft</Button>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          New posts start as drafts — they stay off the site until you switch them to Published.
        </p>
      </Card>
      {(data ?? []).map((p) => (
        <Card key={p.id}>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {p.image_url ? <img src={p.image_url} alt="" className="h-12 w-12 rounded-md object-cover" /> : null}
              <div>
                <div className="text-lg font-bold">
                  {p.title} <span className="text-sm text-muted-foreground">/{p.slug}</span>
                  {!p.published && <span className="ml-2 rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">Draft</span>}
                </div>
                <div className="text-sm text-muted-foreground">{p.description}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => setOpen(open === p.id ? null : p.id)}>{open === p.id ? "Close" : "Edit"}</Button>
              <Button size="sm" variant="destructive" onClick={async () => { if (confirm(`Delete ${p.slug}?`)) { await withToast("Deleted", () => deleteBlogPost(p.slug)); invalidate(); } }}>Delete</Button>
            </div>
          </div>
          {open === p.id && <BlogEdit post={p} onSaved={invalidate} />}
        </Card>
      ))}
    </div>
  );
}

function CharCount({ value, min, max }: { value: string; min: number; max: number }) {
  const n = value.length;
  const ok = n >= min && n <= max;
  return (
    <span className={ok ? "text-xs text-muted-foreground" : "text-xs text-primary"}>
      {n} characters (aim for {min}–{max})
    </span>
  );
}

function BlogEdit({ post, onSaved }: { post: BlogPost; onSaved: () => void }) {
  const [row, setRow] = useState<BlogPost>(post);
  const metaTitle = row.seo_title || row.title;
  const metaDesc = row.seo_description || row.description;

  return (
    <div className="mt-4 space-y-6">
      <section className="space-y-3">
        <div className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Basics</div>
        <Field label="Main title (shown as the page's H1)">
          <Input value={row.title} onChange={(e) => setRow({ ...row, title: e.target.value })} />
        </Field>
        <Field label="Short summary (shown under the title)">
          <Textarea rows={2} value={row.description} onChange={(e) => setRow({ ...row, description: e.target.value })} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Slug (web address)"><Input value={row.slug} onChange={(e) => setRow({ ...row, slug: slugify(e.target.value) })} /></Field>
          <Field label="Category"><Input value={row.category} onChange={(e) => setRow({ ...row, category: e.target.value })} /></Field>
          <Field label="Read time"><Input value={row.read_time} onChange={(e) => setRow({ ...row, read_time: e.target.value })} /></Field>
        </div>
        <p className="text-xs text-muted-foreground">Live at /blog/{row.slug || "…"}</p>
      </section>

      <section className="space-y-2">
        <div className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Cover image</div>
        <MediaPicker value={row.image_url} onChange={(url) => setRow({ ...row, image_url: url })} label="Cover image" />
        <p className="text-xs text-muted-foreground">Shown at the top of the post and used as the sharing picture.</p>
      </section>

      <section>
        <div className="mb-2 text-sm font-bold uppercase tracking-wide text-muted-foreground">Content</div>
        <MarkdownEditor value={row.body_markdown} onChange={(v) => setRow({ ...row, body_markdown: v })} label="Post text" />
      </section>

      <section className="space-y-3">
        <div className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Search engines</div>
        <Field label="Meta title (leave empty to reuse the main title)">
          <Input value={row.seo_title ?? ""} onChange={(e) => setRow({ ...row, seo_title: e.target.value || null })} />
        </Field>
        <CharCount value={metaTitle} min={30} max={60} />
        <Field label="Meta description (leave empty to reuse the summary)">
          <Textarea rows={2} value={row.seo_description ?? ""} onChange={(e) => setRow({ ...row, seo_description: e.target.value || null })} />
        </Field>
        <CharCount value={metaDesc} min={70} max={160} />
        <div className="rounded-xl border border-border bg-background/40 p-3">
          <div className="text-xs text-muted-foreground">omg-games.com/blog/{row.slug}</div>
          <div className="truncate text-base text-primary">{metaTitle} | OMG Games</div>
          <div className="line-clamp-2 text-sm text-muted-foreground">{metaDesc}</div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Publishing</div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Publish date (YYYY-MM-DD)">
            <Input value={row.published_at} onChange={(e) => setRow({ ...row, published_at: e.target.value })} />
          </Field>
          <Field label="Published (visible on the site)">
            <label className="flex h-10 items-center gap-2 text-sm">
              <input type="checkbox" checked={row.published} onChange={(e) => setRow({ ...row, published: e.target.checked })} />
              {row.published ? "Live" : "Draft"}
            </label>
          </Field>
        </div>
      </section>

      <Button onClick={async () => {
        if (!row.slug) return toast.error("A slug is required");
        await withToast("Saved", () => upsertBlogPost(row));
        onSaved();
      }}>Save post</Button>
    </div>
  );
}

function CategoriesPanel() {
  const { data } = useQuery({ queryKey: ["categories-all"], queryFn: fetchAllCategories });
  const invalidate = useInvalidator([["categories-all"]]);
  const [draftSlug, setDraftSlug] = useState("");
  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-end gap-3">
          <Field label="New category slug"><Input value={draftSlug} onChange={(e) => setDraftSlug(e.target.value)} /></Field>
          <Button onClick={async () => {
            if (!draftSlug) return;
            await withToast("Created", () => upsertCategory({ slug: draftSlug, title: draftSlug, tagline: "", description: "", seo_title: null, seo_description: null, sort_order: 0, published: true }));
            setDraftSlug("");
            invalidate();
          }}>Create</Button>
        </div>
      </Card>
      {(data ?? []).map((c) => <CategoryRow key={c.id} c={c} onChange={invalidate} />)}
    </div>
  );
}

function CategoryRow({ c, onChange }: { c: Category; onChange: () => void }) {
  const [row, setRow] = useState(c);
  return (
    <Card>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Slug"><Input value={row.slug} onChange={(e) => setRow({ ...row, slug: e.target.value })} /></Field>
        <Field label="Title"><Input value={row.title} onChange={(e) => setRow({ ...row, title: e.target.value })} /></Field>
        <Field label="Tagline"><Input value={row.tagline} onChange={(e) => setRow({ ...row, tagline: e.target.value })} /></Field>
        <Field label="Sort"><Input type="number" value={row.sort_order} onChange={(e) => setRow({ ...row, sort_order: Number(e.target.value) })} /></Field>
        <Field label="SEO title"><Input value={row.seo_title ?? ""} onChange={(e) => setRow({ ...row, seo_title: e.target.value })} /></Field>
        <Field label="Published"><input type="checkbox" checked={row.published} onChange={(e) => setRow({ ...row, published: e.target.checked })} /></Field>
        <div className="sm:col-span-2"><Field label="Description"><Textarea rows={3} value={row.description} onChange={(e) => setRow({ ...row, description: e.target.value })} /></Field></div>
        <div className="sm:col-span-2"><Field label="SEO description"><Textarea rows={2} value={row.seo_description ?? ""} onChange={(e) => setRow({ ...row, seo_description: e.target.value })} /></Field></div>
      </div>
      <div className="mt-3 flex gap-2">
        <Button size="sm" onClick={async () => { await withToast("Saved", () => upsertCategory(row)); onChange(); }}>Save</Button>
        <Button size="sm" variant="destructive" onClick={async () => { if (confirm("Delete?")) { await withToast("Deleted", () => deleteCategory(c.slug)); onChange(); } }}>Delete</Button>
      </div>
    </Card>
  );
}

function ClustersPanel() {
  const { data } = useQuery({ queryKey: ["clusters-all"], queryFn: fetchAllClusters });
  const invalidate = useInvalidator([["clusters-all"]]);
  const [draftSlug, setDraftSlug] = useState("");
  return (
    <div className="space-y-4">
      <Card>
        <div className="flex items-end gap-3">
          <Field label="New cluster slug"><Input value={draftSlug} onChange={(e) => setDraftSlug(e.target.value)} /></Field>
          <Button onClick={async () => {
            if (!draftSlug) return;
            await withToast("Created", () => upsertCluster({ slug: draftSlug, title: draftSlug, hero_copy: "", seo_title: null, seo_description: null, published: true, sort_order: 0 }));
            setDraftSlug("");
            invalidate();
          }}>Create</Button>
        </div>
      </Card>
      {(data ?? []).map((c) => <ClusterRow key={c.id} c={c} onChange={invalidate} />)}
    </div>
  );
}

function ClusterRow({ c, onChange }: { c: Cluster; onChange: () => void }) {
  const [row, setRow] = useState(c);
  const [pages, setPages] = useState<ClusterPage[] | null>(null);
  const [showPages, setShowPages] = useState(false);

  async function loadPages() {
    setPages(await fetchClusterPages(c.id));
  }
  useEffect(() => { if (showPages && !pages) loadPages(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [showPages]);

  return (
    <Card>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Slug"><Input value={row.slug} onChange={(e) => setRow({ ...row, slug: e.target.value })} /></Field>
        <Field label="Title"><Input value={row.title} onChange={(e) => setRow({ ...row, title: e.target.value })} /></Field>
        <Field label="SEO title"><Input value={row.seo_title ?? ""} onChange={(e) => setRow({ ...row, seo_title: e.target.value })} /></Field>
        <Field label="Sort"><Input type="number" value={row.sort_order} onChange={(e) => setRow({ ...row, sort_order: Number(e.target.value) })} /></Field>
        <div className="sm:col-span-2"><Field label="Hero copy"><Textarea rows={2} value={row.hero_copy} onChange={(e) => setRow({ ...row, hero_copy: e.target.value })} /></Field></div>
        <div className="sm:col-span-2"><Field label="SEO description"><Textarea rows={2} value={row.seo_description ?? ""} onChange={(e) => setRow({ ...row, seo_description: e.target.value })} /></Field></div>
        <Field label="Published"><input type="checkbox" checked={row.published} onChange={(e) => setRow({ ...row, published: e.target.checked })} /></Field>
      </div>
      <div className="mt-3 flex gap-2">
        <Button size="sm" onClick={async () => { await withToast("Saved", () => upsertCluster(row)); onChange(); }}>Save</Button>
        <Button size="sm" variant="destructive" onClick={async () => { if (confirm("Delete?")) { await withToast("Deleted", () => deleteCluster(c.slug)); onChange(); } }}>Delete</Button>
        <Button size="sm" variant="outline" onClick={() => setShowPages(!showPages)}>{showPages ? "Hide pages" : "Manage pages"}</Button>
      </div>
      {showPages && (
        <div className="mt-4 space-y-3 border-t border-border pt-4">
          <ClusterPageAdd clusterId={c.id} onAdded={loadPages} />
          {(pages ?? []).map((p) => <ClusterPageRow key={p.id} p={p} onChange={loadPages} />)}
        </div>
      )}
    </Card>
  );
}

function ClusterPageAdd({ clusterId, onAdded }: { clusterId: string; onAdded: () => void }) {
  const [slug, setSlug] = useState("");
  return (
    <div className="flex items-end gap-2">
      <Field label="New page slug"><Input value={slug} onChange={(e) => setSlug(e.target.value)} /></Field>
      <Button size="sm" onClick={async () => {
        if (!slug) return;
        await withToast("Added page", () => upsertClusterPage({ cluster_id: clusterId, slug, title: slug, body_markdown: "", seo_title: null, seo_description: null, published: true, sort_order: 0 }));
        setSlug("");
        onAdded();
      }}>Add page</Button>
    </div>
  );
}

function ClusterPageRow({ p, onChange }: { p: ClusterPage; onChange: () => void }) {
  const [row, setRow] = useState(p);
  return (
    <div className="rounded-xl border border-border bg-background/40 p-3">
      <div className="grid gap-2 sm:grid-cols-2">
        <Field label="Slug"><Input value={row.slug} onChange={(e) => setRow({ ...row, slug: e.target.value })} /></Field>
        <Field label="Title"><Input value={row.title} onChange={(e) => setRow({ ...row, title: e.target.value })} /></Field>
        <Field label="SEO title"><Input value={row.seo_title ?? ""} onChange={(e) => setRow({ ...row, seo_title: e.target.value })} /></Field>
        <Field label="Sort"><Input type="number" value={row.sort_order} onChange={(e) => setRow({ ...row, sort_order: Number(e.target.value) })} /></Field>
        <div className="sm:col-span-2"><Field label="Body (markdown)"><Textarea rows={6} value={row.body_markdown} onChange={(e) => setRow({ ...row, body_markdown: e.target.value })} className="font-mono text-sm" /></Field></div>
        <div className="sm:col-span-2"><Field label="SEO description"><Textarea rows={2} value={row.seo_description ?? ""} onChange={(e) => setRow({ ...row, seo_description: e.target.value })} /></Field></div>
        <Field label="Published"><input type="checkbox" checked={row.published} onChange={(e) => setRow({ ...row, published: e.target.checked })} /></Field>
      </div>
      <div className="mt-2 flex gap-2">
        <Button size="sm" onClick={async () => { await withToast("Saved", () => upsertClusterPage(row)); onChange(); }}>Save</Button>
        <Button size="sm" variant="destructive" onClick={async () => { if (confirm("Delete?")) { await withToast("Deleted", () => deleteClusterPage(p.id)); onChange(); } }}>Delete</Button>
      </div>
    </div>
  );
}

function SettingsPanel() {
  const { data } = useQuery({ queryKey: ["site-settings"], queryFn: fetchSiteSettings });
  const invalidate = useInvalidator([["site-settings"]]);
  const [row, setRow] = useState<SiteSettings | null>(null);
  useEffect(() => { if (data && !row) setRow(data); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [data]);
  if (!row) return <div className="text-muted-foreground">Loading…</div>;
  return (
    <Card>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Site name"><Input value={row.site_name} onChange={(e) => setRow({ ...row, site_name: e.target.value })} /></Field>
        <Field label="Site tagline"><Input value={row.site_tagline} onChange={(e) => setRow({ ...row, site_tagline: e.target.value })} /></Field>
        <div className="sm:col-span-2"><Field label="Default description"><Textarea rows={2} value={row.default_description} onChange={(e) => setRow({ ...row, default_description: e.target.value })} /></Field></div>
        <Field label="Social image URL"><Input value={row.social_image_url} onChange={(e) => setRow({ ...row, social_image_url: e.target.value })} /></Field>
        <div className="sm:col-span-2"><Field label="robots.txt"><Textarea rows={6} value={row.robots_txt} onChange={(e) => setRow({ ...row, robots_txt: e.target.value })} className="font-mono text-sm" /></Field></div>
      </div>
      <Button className="mt-3" onClick={async () => { await withToast("Saved", () => updateSettings(row)); invalidate(); }}>Save settings</Button>
    </Card>
  );
}
