import { getRouteApi } from "@tanstack/react-router";

/** Reads the alt text saved in the CMS for a page's image, wherever that image is shown. */
export function useImageAlt(): (pageKey: string, fallback: string) => string {
  const alts = getRouteApi("__root__").useLoaderData()?.imageAlts;
  return (pageKey, fallback) => alts?.[`${pageKey}|cover`] || fallback;
}
