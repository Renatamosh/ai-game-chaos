import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const Input = z.object({
  scenario: z.string().min(1).max(120),
  history: z
    .array(z.object({ narration: z.string().max(4000), choice: z.string().max(400) }))
    .max(20),
  choice: z.string().max(400).optional(),
});

const Output = z.object({
  narration: z.string(),
  choices: z.array(z.string()).min(2).max(3),
});

export const gmTurn = createServerFn({ method: "POST" })
  .inputValidator(Input)
  .handler(async ({ data }) => {
    // Outside Lovable, set AI_API_KEY (any OpenAI-compatible service; Gemini by default).
    const ownKey = process.env.AI_API_KEY;
    const apiKey = ownKey || process.env.LOVABLE_API_KEY;
    const baseUrl = ownKey
      ? process.env.AI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta/openai"
      : "https://ai.gateway.lovable.dev/v1";
    const model = ownKey ? process.env.AI_MODEL || "gemini-2.5-flash" : "google/gemini-2.5-flash";
    if (!apiKey) {
      console.error("AI Game Master has no AI_API_KEY, so it cannot run.");
      throw new Error("AI Game Master is not available");
    }

    const messages = [
      {
        role: "system",
        content:
          "You are a creative, slightly chaotic Game Master for a short interactive text adventure. " +
          "Always reply with STRICT JSON of shape {\"narration\": string, \"choices\": string[3]}. " +
          "Narration: 3–6 vivid sentences, second person, cinematic, ending on a tension beat. " +
          "Choices: exactly 3 distinct, short (≤10 words), action-oriented. No meta commentary.",
      },
      {
        role: "user",
        content:
          `Scenario: ${data.scenario}\n` +
          (data.history.length
            ? `Story so far:\n${data.history.map((h, i) => `${i + 1}. ${h.narration}\n  -> Chose: ${h.choice}`).join("\n")}\n`
            : "") +
          (data.choice ? `Player just chose: ${data.choice}\n` : "Start the story.\n") +
          `Now give the next beat as JSON.`,
      },
    ];

    const res = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({
        model,
        messages,
        response_format: { type: "json_object" },
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`AI gateway error ${res.status}: ${text.slice(0, 200)}`);
    }
    const json = await res.json();
    const content = json.choices?.[0]?.message?.content ?? "{}";
    let parsed: unknown;
    try { parsed = JSON.parse(content); } catch { throw new Error("AI returned non-JSON"); }
    const result = Output.safeParse(parsed);
    if (!result.success) throw new Error("AI returned wrong shape");
    return result.data;
  });
