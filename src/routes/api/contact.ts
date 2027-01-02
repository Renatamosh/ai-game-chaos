// GET gives the contact form a spam check to solve, POST sends the message.
import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";

// Loaded on first use, so a problem in the mail code can never stop the other pages.
const contact = () => import("@/lib/contact.server");

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

export const Route = createFileRoute("/api/contact")({
  server: {
    handlers: {
      GET: async () => Response.json(await (await contact()).newChallenge(), { headers }),
      POST: async ({ request }) => {
        // Hostinger puts the visitor's address first.
        const sender = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
        const text = await request.text();
        const input = text.length < 30_000 ? safeJson(text) : null;
        const { status, error } = await (await contact()).handleMessage(input, sender);
        return Response.json({ error }, { status, headers });
      },
    },
  },
});

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
