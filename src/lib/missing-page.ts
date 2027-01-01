import { notFound, redirect } from "@tanstack/react-router";
import { fetchRedirect } from "@/lib/cms";
import { OLD_PATHS, RETIRED_PATHS } from "@/lib/retired";

/** For addresses with nothing to show: follow a redirect made in the CMS, or give a 404. */
export async function missingPage(path: string): Promise<never> {
  const target = RETIRED_PATHS[path] ?? (await fetchRedirect(path)) ?? OLD_PATHS[path];
  if (target && target !== path) throw redirect({ href: target, statusCode: 301 });
  throw notFound();
}
