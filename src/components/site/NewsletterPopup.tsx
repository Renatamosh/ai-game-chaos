// A small card in the corner that asks for an email address. It never covers the page or a game,
// and stays away for a month after it was closed.
import { useRouterState } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Character } from "@/components/site/Character";
import { PRIVACY_PATH, signUp, type Popup } from "@/lib/newsletter";

const KEY = "omg-newsletter";
const DELAY = 20_000;
const MONTH = 30 * 24 * 60 * 60 * 1000;

function asked(): boolean {
  try {
    const saved = localStorage.getItem(KEY);
    return saved === "joined" || Date.now() - Number(saved ?? 0) < MONTH;
  } catch {
    // Without storage we can't remember a "no", so don't ask.
    return true;
  }
}
function remember(value: string) {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    // See above.
  }
}

export function NewsletterPopup({ popup, privacyLink }: { popup: Popup; privacyLink: boolean }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [state, setState] = useState<"hidden" | "open" | "sending" | "done">("hidden");
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [error, setError] = useState("");
  const wanted = popup.on && path !== PRIVACY_PATH;

  useEffect(() => {
    if (!wanted || asked()) return;
    const timer = setTimeout(() => setState("open"), DELAY);
    return () => clearTimeout(timer);
  }, [wanted]);

  if (state === "hidden" || !wanted) return null;
  const close = () => {
    if (state !== "done") remember(String(Date.now()));
    setState("hidden");
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setState("sending");
    try {
      // People don't see the second field; programs that fill in every form do.
      if (!trap) await signUp(email, path);
      remember("joined");
      setState("done");
    } catch (err) {
      setError((err as Error).message);
      setState("open");
    }
  }

  return (
    <aside
      aria-label="Newsletter"
      className="fixed inset-x-3 bottom-3 max-sm:[body:has([data-omg-editor])_&]:bottom-20 z-40 rounded-[28px] border-4 border-border bg-[#FFFBF5] p-5 shadow-[0_18px_40px_rgba(43,33,64,.22)] sm:left-5 sm:right-auto sm:w-[380px]"
    >
      <button
        onClick={close}
        aria-label="Close"
        className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full text-2xl leading-none hover:bg-secondary"
      >
        ×
      </button>
      <div className="flex items-center gap-3 pr-9">
        <Character character="mug" size={56} />
        <p className="font-display text-2xl font-semibold leading-tight">
          {state === "done" ? "You're on the list." : popup.title}
        </p>
      </div>
      {state === "done" ? (
        <p role="status" className="mt-2">
          Thank you. Enjoy your break!
        </p>
      ) : (
        <form onSubmit={submit} className="mt-2">
          <p className="text-muted-foreground">{popup.body}</p>
          <div className="mt-3 flex gap-2">
            <input
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              aria-label="Your email address"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="min-h-12 min-w-0 flex-1 rounded-2xl border-2 border-input bg-white px-3.5"
            />
            <button className="btn shrink-0 px-4" disabled={state === "sending"}>
              {state === "sending" ? "Sending…" : popup.button}
            </button>
          </div>
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            value={trap}
            onChange={(e) => setTrap(e.target.value)}
            className="sr-only"
          />
          {error && (
            <p role="alert" className="mt-2 font-bold text-primary">
              {error}
            </p>
          )}
          {privacyLink && (
            <p className="mt-2 text-sm text-muted-foreground">
              How we use your address:{" "}
              <a href={PRIVACY_PATH} className="underline">
                privacy policy
              </a>
              .
            </p>
          )}
        </form>
      )}
    </aside>
  );
}
