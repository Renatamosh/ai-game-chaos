import { useEffect, useRef, useState, type FormEvent } from "react";
import type {} from "altcha/types/react";
import { PRIVACY_PATH } from "@/lib/newsletter";

const field =
  "mt-1.5 block w-full rounded-2xl border-2 border-input bg-white px-4 py-3 text-lg font-normal";

export function ContactForm({ privacyLink }: { privacyLink: boolean }) {
  const [state, setState] = useState<"ready" | "sending" | "sent">("ready");
  const [error, setError] = useState("");
  const [widget, setWidget] = useState(false);
  const check = useRef<HTMLElement & { reset?: () => void }>(null);

  // The spam check is a browser component, and only this page needs it.
  useEffect(() => {
    import("altcha").then(
      () => setWidget(true),
      () => setError("The spam check didn't load. Please reload the page."),
    );
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (!data.altcha) return setError("Please tick the “I'm not a robot” box.");
    setError("");
    setState("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", body: JSON.stringify(data) });
      if (res.ok) return setState("sent");
      const { error: reason } = await res.json();
      throw new Error(reason);
    } catch (err) {
      const reason =
        err instanceof TypeError || err instanceof SyntaxError ? "" : (err as Error).message;
      setError(reason || "We couldn't send your message. Please try again in a moment.");
      setState("ready");
      check.current?.reset?.();
    }
  }

  if (state === "sent")
    return (
      <div role="status" className="rounded-[24px] bg-game-mint p-7">
        <h2 className="text-3xl">Message sent</h2>
        <p className="mt-2 text-lg">
          Thank you for writing. We will answer by email. In the meantime,{" "}
          <a href="/games" className="font-bold underline underline-offset-4">
            pick a game
          </a>
          .
        </p>
      </div>
    );
  return (
    <form onSubmit={submit} className="space-y-5 rounded-[24px] bg-peach p-5 sm:p-8">
      <h2 className="text-3xl">Send us a message</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="font-bold">
          Your name
          <input name="name" required maxLength={100} autoComplete="name" className={field} />
        </label>
        <label className="font-bold">
          Your email address
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            className={field}
          />
        </label>
      </div>
      <label className="block font-bold">
        Your message
        <textarea
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={6}
          className={field}
        />
      </label>
      <input
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="sr-only"
      />
      <div className="min-h-[74px]">
        {widget && (
          <altcha-widget
            ref={check}
            challenge="/api/contact"
            configuration='{"humanInteractionSignature":false,"hideFooter":true,"hideLogo":true}'
            style={{
              colorScheme: "light",
              "--altcha-border-radius": "16px",
              "--altcha-border-width": "2px",
              "--altcha-border-color": "var(--input)",
              "--altcha-padding": "1rem",
            }}
          />
        )}
      </div>
      {error && (
        <p role="alert" className="font-bold text-primary">
          {error}
        </p>
      )}
      <button className="btn" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
      {privacyLink && (
        <p className="text-[15px]">
          We use your details only to answer you. Read our{" "}
          <a href={PRIVACY_PATH} className="underline underline-offset-4">
            privacy policy
          </a>
          .
        </p>
      )}
    </form>
  );
}
