// What a browser's own description says: a person's device, or a robot.
export const isBot = (agent: string) =>
  !agent ||
  /bot\b|bot\/|crawl|spider|slurp|headless|lighthouse|pagespeed|prerender|scrap|monitor|uptime|preview|facebookexternalhit|python|curl|wget|axios|go-http|java\/|phantom|selenium|puppeteer|playwright/i.test(
    agent,
  );

export function deviceOf(agent: string): "Phone" | "Tablet" | "Computer" {
  if (/ipad|tablet|silk|kindle|android(?!.*mobile)/i.test(agent)) return "Tablet";
  return /mobi|iphone|ipod|android/i.test(agent) ? "Phone" : "Computer";
}
