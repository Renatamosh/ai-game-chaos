// Receives the page views counted by src/lib/visits.ts and hands them to the database. The
// visitor's address is only passed along to make the anonymous code of the day, never stored.
import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { deviceOf, isBot } from "@/lib/visitor-agent";

const tag = z.string().max(300).catch("");
const View = z.object({
  id: z.uuid(),
  path: z.string().startsWith("/").max(200),
  source: tag,
  medium: tag,
  campaign: tag,
  timezone: tag,
  seconds: z.number().catch(0),
  taps: z.number().catch(0),
  finished: z.boolean().catch(false),
});

const first = (value: string | null) => (value ?? "").split(",")[0].trim();

export const Route = createFileRoute("/api/views")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const done = new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
        const { headers } = request;
        const host = first(headers.get("x-forwarded-host") ?? headers.get("host")).split(":")[0];
        const agent = (headers.get("user-agent") ?? "").slice(0, 400);
        // Previews and test copies of the site share the database, so only the real one counts.
        if (host !== (process.env.ANALYTICS_HOST ?? "omg-games.com") || isBot(agent)) return done;
        if (Number(headers.get("content-length") ?? 0) > 4000) return done;
        const view = View.safeParse(await request.json().catch(() => null));
        if (!view.success) return done;
        const ip = first(headers.get("x-forwarded-for")) || first(headers.get("x-real-ip"));
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error } = await (supabase as any).rpc("analytics_track", {
          view: { ...view.data, device: deviceOf(agent) },
          ip,
          agent,
        });
        // PGRST202: the tables have not been set up yet, which the admin page explains.
        if (error && error.code !== "PGRST202") console.error("analytics_track", error.message);
        return done;
      },
    },
  },
});
