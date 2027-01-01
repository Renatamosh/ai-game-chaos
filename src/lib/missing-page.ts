import { notFound, redirect } from "@tanstack/react-router";
import { fetchRedirect } from "@/lib/cms";
import { currentPath, OLD_PATHS } from "@/lib/retired";

/** For addresses with nothing to show: follow a move or a redirect made in the CMS, or give a 404. */
export async function missingPage(path: string): Promise<never> {
  const moved = currentPath(path);
  const target =
    moved !== path ? moved : currentPath((await fetchRedirect(path)) ?? OLD_PATHS[path] ?? path);
  if (target !== path) throw redirect({ href: target, statusCode: 301 });
  throw notFound();
}
