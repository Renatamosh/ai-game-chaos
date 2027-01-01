// Counts visits for /admin → Analytics, without cookies or anything else kept in the browser. Each
// page view is sent when it starts, after ten seconds, and when the page is hidden or left.
import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

/** A page view as the browser sends it to /api/views. Later sends update the first one. */
export interface PageView {
  id: string;
  path: string;
  source: string;
  medium: string;
  campaign: string;
  timezone: string;
  seconds: number;
  taps: number;
  finished: boolean;
}

/** Longer without a tap, key or scroll, and the page is open but nobody is looking. */
const IDLE = 120_000;
/** A page that comes back after this long is a new visit, as in Google Analytics. */
const NEW_VISIT = 30 * 60_000;
/** Set in browsers that have opened the admin, so the owner's own visits are left out. */
const OWNER_KEY = "omg-owner";

export function leaveOwnVisitsOut() {
  try {
    localStorage.setItem(OWNER_KEY, "1");
  } catch {
    // Blocked storage: these visits are then counted.
  }
}
function isOwner() {
  try {
    return localStorage.getItem(OWNER_KEY) !== null;
  } catch {
    return false;
  }
}

let view: PageView | null = null;
let activeAt = 0;
let active = 0;
let arrived = false;

function touch() {
  const now = performance.now();
  if (document.visibilityState === "visible") active += Math.min(now - activeAt, IDLE);
  activeAt = now;
}

function send() {
  if (!view) return;
  const body = JSON.stringify({ ...view, seconds: Math.round(active / 1000) });
  const blob = new Blob([body], { type: "application/json" });
  if (!navigator.sendBeacon?.("/api/views", blob))
    fetch("/api/views", { method: "POST", body: blob, keepalive: true }).catch(() => {});
}

/** Where this visit came from: a campaign link's tags, else the site that linked here. */
export function arrival(search: string, referrer: string, host: string) {
  const query = new URLSearchParams(search);
  const from = URL.canParse(referrer) ? new URL(referrer).hostname.replace(/^www\./, "") : "";
  return {
    source: query.get("utm_source") || (from === host.replace(/^www\./, "") ? "" : from),
    medium: query.get("utm_medium") ?? "",
    campaign: query.get("utm_campaign") ?? "",
  };
}

function begin(path: string) {
  // Only the first page knows where the visitor came from; the browser keeps repeating it.
  const from = arrived
    ? arrival("", "", "")
    : arrival(location.search, document.referrer, location.hostname);
  arrived = true;
  active = 0;
  activeAt = performance.now();
  view = {
    // Not randomUUID(): that is missing in older phones.
    id: "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
      (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (+c / 4)))).toString(16),
    ),
    path: path.replace(/(.)\/+$/, "$1").slice(0, 200),
    ...from,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? "",
    taps: 0,
    finished: false,
    seconds: 0,
  };
  send();
}

/** Something was pressed inside a game. */
export function countTap() {
  if (view) view.taps++;
}
/** A game was played to its end. */
export function countFinish() {
  if (!view) return;
  view.finished = true;
  touch();
  send();
}

/** Counts every public page the visitor opens. Used once, around the whole site. */
export function useCountVisits() {
  const path = useRouterState({ select: (s) => (s.resolvedLocation ?? s.location).pathname });
  useEffect(() => {
    if (/^\/admin(\/|$)/.test(path) || navigator.webdriver || isOwner()) return;
    let ten: ReturnType<typeof setTimeout>;
    let hiddenAt = 0;
    const start = () => {
      begin(path);
      ten = setTimeout(() => {
        touch();
        send();
      }, 10_500);
    };
    const leave = () => {
      touch();
      send();
      view = null;
      clearTimeout(ten);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        // touch() skips hidden time, so the last stretch in view is added here.
        active += Math.min(performance.now() - activeAt, IDLE);
        activeAt = performance.now();
        hiddenAt = Date.now();
        send();
        return;
      }
      if (!view || Date.now() - hiddenAt > NEW_VISIT) {
        clearTimeout(ten);
        start();
      } else activeAt = performance.now();
    };
    // Coming back with the back button can show the page as it was left: that is a new view.
    const onShow = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      clearTimeout(ten);
      start();
      hiddenAt = Date.now();
    };
    // A page opened in a background tab, or loaded ahead by the browser, counts once it is seen.
    if (document.visibilityState === "visible") start();
    const activity = ["pointerdown", "keydown", "scroll"];
    activity.forEach((e) => addEventListener(e, touch, { passive: true }));
    document.addEventListener("visibilitychange", onVisibility);
    addEventListener("pageshow", onShow);
    return () => {
      activity.forEach((e) => removeEventListener(e, touch));
      document.removeEventListener("visibilitychange", onVisibility);
      removeEventListener("pageshow", onShow);
      leave();
    };
  }, [path]);
}
