// The CMS at /admin: every page of the site, the media library and site settings.
// Anyone can sign up, but only users with role='admin' can change anything. The
// database enforces that with row level security; the checks here are for display.

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { getMyRole } from "@/lib/cms-admin";
import { listPages } from "@/lib/cms-pages";
import { AnalyticsPanel } from "@/components/admin/AnalyticsPanel";
import { MediaLibraryPanel } from "@/components/admin/MediaLibrary";
import { PageEditor } from "@/components/admin/PageEditor";
import { FirstTime } from "@/components/admin/SiteContent";
import { NewsletterPanel } from "@/components/admin/NewsletterPanel";
import { PagesPanel } from "@/components/admin/PagesPanel";
import { SettingsPanel } from "@/components/admin/SettingsPanel";
import { Sofa } from "@/components/site/Sofa";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { leaveOwnVisitsOut } from "@/lib/visits";
import { isAdminRole } from "@/lib/admin-access";

type Tab = "pages" | "analytics" | "media" | "newsletter" | "settings";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin — OMG Games" }, { name: "robots", content: "noindex, nofollow" }],
  }),
  // ?path=/games/vibe-check opens that page in the editor.
  validateSearch: (search: Record<string, unknown>): { path?: string; tab?: Tab } => ({
    path: typeof search.path === "string" ? search.path : undefined,
    tab:
      search.tab === "analytics" ||
      search.tab === "media" ||
      search.tab === "newsletter" ||
      search.tab === "settings"
        ? search.tab
        : undefined,
  }),
  component: AdminPage,
});

// Password emails bring people back here with the outcome in the address. Supabase clears it
// while it signs them in, so it is read as soon as this file loads.
const arrival = new URLSearchParams(
  typeof window === "undefined" ? "" : window.location.hash.slice(1),
);
const openedFromReset = arrival.get("type") === "recovery";
const linkFailed = arrival.has("error_code") || arrival.has("error");

function AdminPage() {
  const [session, setSession] = useState<unknown | null | undefined>(undefined);
  const [newPassword, setNewPassword] = useState(openedFromReset);

  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (supabase as any).auth.getSession().then(({ data }: any) => setSession(data.session));
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: sub } = (supabase as any).auth.onAuthStateChange((evt: string, s: unknown) => {
      if (evt === "PASSWORD_RECOVERY") setNewPassword(true);
      setSession(s);
    });
    return () => sub?.subscription?.unsubscribe?.();
  }, []);

  if (session === undefined)
    return (
      <Shell>
        <div className="p-8 text-muted-foreground">Loading…</div>
      </Shell>
    );
  if (!session) return <AuthScreen />;
  if (newPassword) return <NewPasswordScreen onDone={() => setNewPassword(false)} />;
  return (
    <Dashboard
      key={(session as { user: { id: string } }).user.id}
      userId={(session as { user: { id: string } }).user.id}
    />
  );
}

const headerLink =
  "inline-flex min-h-11 items-center whitespace-nowrap decoration-[3px] underline-offset-[5px] hover:underline aria-[current=page]:underline";

/** The site's own header, with the parts of the admin as its menu. */
function Shell({ nav, children }: { nav?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="cms min-h-screen overflow-x-clip bg-background pb-20 text-foreground">
      <header className="gutter flex flex-wrap items-center gap-x-8 py-3">
        <a
          href="/admin"
          className="whitespace-nowrap text-[22px] font-black tracking-[-0.04em] sm:text-[31px]"
        >
          OMG Games <span className="font-bold text-muted-foreground">admin</span>
        </a>
        <div className="flex flex-1 flex-wrap items-center gap-x-6 text-[17px] font-bold max-lg:basis-full max-sm:gap-x-4 max-sm:text-[15px]">
          {nav}
          <a href="/" className={`${headerLink} ${nav ? "" : "ml-auto"}`}>
            View the site
          </a>
        </div>
      </header>
      {children}
    </div>
  );
}

/** A card on the yellow of the homepage, for signing in. */
function Welcome({ children }: { children: React.ReactNode }) {
  return (
    <div className="gutter grid min-h-[calc(100svh-76px)] items-center gap-10 bg-[#ffe08a] py-10 lg:grid-cols-2">
      <div className="w-full max-w-md justify-self-center rounded-[26px] bg-white p-6 sm:p-8">
        {children}
      </div>
      <div className="self-end max-lg:hidden">
        <Sofa group="few" />
      </div>
    </div>
  );
}

function NewPasswordScreen({ onDone }: { onDone: () => void }) {
  const [pwd, setPwd] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { error } = await (supabase as any).auth.updateUser({ password: pwd });
    setBusy(false);
    if (error) return setError(error.message);
    toast.success("New password saved.");
    onDone();
  }

  return (
    <Shell>
      <Welcome>
        <h1 className="title-2">Choose a new password</h1>
        <form className="mt-6 space-y-3" onSubmit={submit}>
          <div>
            <Label htmlFor="new-pwd">New password</Label>
            <Input
              id="new-pwd"
              type="password"
              autoComplete="new-password"
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              required
              minLength={8}
            />
          </div>
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? "…" : "Save password"}
          </Button>
        </form>
      </Welcome>
    </Shell>
  );
}

function AuthScreen() {
  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin");
  const [email, setEmail] = useState("");
  const [pwd, setPwd] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(
    linkFailed ? "That link has expired or was already used. Ask for a new one below." : null,
  );
  const [notice, setNotice] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const auth = (supabase as any).auth;
      if (mode === "reset") {
        const { error } = await auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/admin`,
        });
        if (error) throw error;
        setNotice(
          "If that email has an account, a link to choose a new password is on its way. Check your spam folder too.",
        );
      } else if (mode === "signup") {
        const redirectTo = `${window.location.origin}/admin`;
        const { error } = await auth.signUp({
          email,
          password: pwd,
          options: { emailRedirectTo: redirectTo },
        });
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
      <Welcome>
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
        <h1 className="title-2">
          {mode === "signup"
            ? "Create account"
            : mode === "reset"
              ? "Reset your password"
              : "Admin sign in"}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {mode === "reset"
            ? "Enter your email and we'll send you a link to choose a new password."
            : "Only accounts with admin rights can open the admin area."}
        </p>
        <form className="mt-6 space-y-3" onSubmit={submit}>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          {mode !== "reset" && (
            <div>
              <Label htmlFor="pwd">Password</Label>
              <Input
                id="pwd"
                type="password"
                value={pwd}
                onChange={(e) => setPwd(e.target.value)}
                required
                minLength={6}
              />
            </div>
          )}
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
            {busy
              ? "…"
              : mode === "signup"
                ? "Sign up"
                : mode === "reset"
                  ? "Send the link"
                  : "Sign in"}
          </Button>
          {mode !== "signup" && (
            <button
              type="button"
              className="w-full text-sm font-semibold underline"
              onClick={() => {
                setMode(mode === "reset" ? "signin" : "reset");
                setError(null);
                setNotice(null);
              }}
            >
              {mode === "reset" ? "Back to sign in" : "Forgot your password?"}
            </button>
          )}
        </form>
      </Welcome>
    </Shell>
  );
}

function Dashboard({ userId }: { userId: string }) {
  const {
    data: role,
    isPending,
    isError,
  } = useQuery({ queryKey: ["my-role", userId], queryFn: getMyRole, staleTime: 0 });
  const queryClient = useQueryClient();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).auth.signOut();
  }

  if (isPending)
    return (
      <Shell>
        <div className="p-8 text-muted-foreground">Checking admin access…</div>
      </Shell>
    );
  if (isError || !isAdminRole(role))
    return (
      <Shell>
        <Welcome>
          <h1 className="title-2">Admin access required</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This account cannot access the administration area. Sign in with an admin account.
          </p>
          <Button className="mt-4" variant="outline" onClick={signOut}>
            Sign out
          </Button>
        </Welcome>
      </Shell>
    );

  return <Cms onSignOut={signOut} />;
}

function Cms({ onSignOut }: { onSignOut: () => void }) {
  const { path, tab = "pages" } = Route.useSearch();
  useEffect(leaveOwnVisitsOut, []);
  const navigate = useNavigate({ from: "/admin" });
  const { data: pages, error } = useQuery({ queryKey: ["cms-pages"], queryFn: listPages });
  const dirty = useRef(false);
  const setDirty = useCallback((d: boolean) => {
    dirty.current = d;
  }, []);

  function go(search: { path?: string; tab?: Tab }) {
    if (
      dirty.current &&
      !window.confirm("You have changes that aren't saved. Leave without saving?")
    )
      return;
    dirty.current = false;
    void navigate({ search });
  }

  // Finding the page by key after a move keeps the editor open on it.
  const openKey = useRef<string | null>(null);
  const open = path
    ? (pages?.find((p) => p.path === path) ?? pages?.find((p) => p.key === openKey.current))
    : undefined;
  openKey.current = open?.key ?? null;

  return (
    <Shell
      nav={
        <>
          <nav
            aria-label="Admin"
            className="flex flex-wrap items-center gap-x-6 max-sm:w-full max-sm:justify-between max-sm:gap-x-2 lg:flex-1"
          >
            {(
              [
                ["pages", "Pages"],
                ["analytics", "Analytics"],
                ["media", "Images"],
                ["newsletter", "Newsletter"],
                ["settings", "Settings"],
              ] as [Tab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                aria-current={tab === id ? "page" : undefined}
                onClick={() => go({ tab: id === "pages" ? undefined : id })}
                className={headerLink}
              >
                {label}
              </button>
            ))}
          </nav>
          <button
            className={headerLink}
            onClick={() => {
              if (
                !dirty.current ||
                window.confirm("You have changes that aren't saved. Sign out anyway?")
              )
                onSignOut();
            }}
          >
            Sign out
          </button>
        </>
      }
    >
      <div className="gutter py-6">
        {tab === "analytics" && (
          <AnalyticsPanel pages={pages} onOpenPage={(to) => go({ path: to })} />
        )}
        {tab === "media" && <MediaLibraryPanel />}
        {tab === "newsletter" && (
          <NewsletterPanel setDirty={setDirty} onOpenPage={(to) => go({ path: to })} />
        )}
        {tab === "settings" && <SettingsPanel setDirty={setDirty} />}
        {tab === "pages" && (
          <>
            {error && <p className="p-8 text-destructive">{error.message}</p>}
            {!pages && !error && <p className="p-8 text-muted-foreground">Loading pages…</p>}
            {pages && open && (
              <PageEditor
                key={open.key}
                page={open}
                pages={pages}
                setDirty={setDirty}
                onClose={() => go({})}
                onMoved={(to) => void navigate({ search: { path: to }, replace: true })}
              />
            )}
            {pages && !open && (
              <>
                {path && (
                  <p className="mb-4 rounded-xl bg-game-butter p-3 text-sm">
                    {path} can't be edited here yet.
                  </p>
                )}
                <FirstTime>
                  <PagesPanel pages={pages} onOpen={(to) => go({ path: to })} />
                </FirstTime>
              </>
            )}
          </>
        )}
      </div>
    </Shell>
  );
}
