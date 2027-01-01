// Newsletter signups. Visitors can add an address; only admins can read the list.
import { supabase } from "@/integrations/supabase/client";
import { fetchStandalonePage, type PageSection } from "@/lib/cms";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = supabase as any;

export interface Signup {
  id: string;
  email: string;
  page: string;
  created_at: string;
}

export const PRIVACY_PATH = "/privacy-policy";

/** The popup's texts. They are saved in the footer's "newsletter" slot; cta_href "on" shows it. */
export const POPUP_TEXT = {
  title: "A new game with your coffee?",
  body: "Get new games, question lists and break ideas by email. Unsubscribe whenever you like.",
  button: "Sign me up",
};
export interface Popup {
  on: boolean;
  title: string;
  body: string;
  button: string;
}
export function popupSettings(saved: PageSection | undefined): Popup {
  return {
    on: saved?.cta_href === "on",
    title: saved?.title || POPUP_TEXT.title,
    body: saved?.body || POPUP_TEXT.body,
    button: saved?.cta_label || POPUP_TEXT.button,
  };
}

export async function signUp(email: string, page: string): Promise<void> {
  const { error } = await sb.rpc("newsletter_signup", { address: email, from_page: page });
  if (error?.code === "22023") throw new Error("That doesn't look like an email address.");
  if (error) throw new Error("Something went wrong. Please try again in a moment.");
}

/** Everyone who signed up, newest first, or null when the table has not been created yet. */
export async function fetchSignups(): Promise<Signup[] | null> {
  const rows: Signup[] = [];
  for (;;) {
    const { data, error } = await sb
      .from("newsletter_signups")
      .select("*")
      .order("created_at", { ascending: false })
      .order("id")
      .range(rows.length, rows.length + 499);
    if (error && ["PGRST205", "42P01"].includes(error.code)) return null;
    if (error) throw new Error(error.message);
    rows.push(...data);
    if (data.length < 500) return rows;
  }
}

export async function deleteSignup(id: string): Promise<void> {
  const { data, error } = await sb.from("newsletter_signups").delete().eq("id", id).select("id");
  if (error) throw new Error(error.message);
  if (!data.length) throw new Error("Not removed: this account is not an admin.");
}

export async function privacyPolicyIsLive(): Promise<boolean> {
  return Boolean(await fetchStandalonePage(PRIVACY_PATH.slice(1)));
}

/** A spreadsheet file. Cells that a spreadsheet would run as a formula are turned into text. */
export function signupsCsv(rows: Signup[]): string {
  const cell = (value: string) => {
    const text = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
    return `"${text.replace(/"/g, '""')}"`;
  };
  return [
    "Email,Signed up on,Page",
    ...rows.map((r) => [r.email, r.created_at.slice(0, 10), r.page].map(cell).join(",")),
  ].join("\r\n");
}
