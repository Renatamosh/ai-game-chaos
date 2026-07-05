// Media library helpers: upload/list/delete assets in the `media` bucket
// (private bucket + signed URLs) and metadata rows in public.media_assets.
import { supabase } from "@/integrations/supabase/client";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = supabase as any;

export interface MediaAsset {
  id: string;
  title: string;
  kind: "image" | "audio";
  storage_path: string;
  url: string;
  mime_type: string | null;
  width: number | null;
  height: number | null;
  size_bytes: number | null;
  created_at: string;
}

// 10 years — effectively permanent for public consumption.
const SIGNED_TTL = 60 * 60 * 24 * 365 * 10;

export async function fetchMedia(kind?: "image" | "audio"): Promise<MediaAsset[]> {
  let q = sb.from("media_assets").select("*").order("created_at", { ascending: false });
  if (kind) q = q.eq("kind", kind);
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as MediaAsset[];
}

async function signPath(path: string): Promise<string> {
  const { data, error } = await sb.storage.from("media").createSignedUrl(path, SIGNED_TTL);
  if (error) throw error;
  return data.signedUrl as string;
}

export async function uploadMedia(opts: {
  file: Blob;
  filename: string;
  kind: "image" | "audio";
  title?: string;
  width?: number;
  height?: number;
}): Promise<MediaAsset> {
  const ext = opts.filename.split(".").pop() || (opts.kind === "image" ? "png" : "mp3");
  const safe = opts.filename.toLowerCase().replace(/[^a-z0-9._-]/g, "-");
  const path = `${opts.kind}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safe}`;
  const { error: upErr } = await sb.storage
    .from("media")
    .upload(path, opts.file, { contentType: opts.file.type || undefined, upsert: false });
  if (upErr) throw upErr;
  const url = await signPath(path);
  const { data, error } = await sb
    .from("media_assets")
    .insert({
      title: opts.title || opts.filename,
      kind: opts.kind,
      storage_path: path,
      url,
      mime_type: opts.file.type || null,
      width: opts.width ?? null,
      height: opts.height ?? null,
      size_bytes: (opts.file as File).size ?? null,
    })
    .select()
    .single();
  if (error) throw error;
  return data as MediaAsset;
}

export async function deleteMedia(asset: MediaAsset): Promise<void> {
  await sb.storage.from("media").remove([asset.storage_path]);
  const { error } = await sb.from("media_assets").delete().eq("id", asset.id);
  if (error) throw error;
}

export async function renameMedia(id: string, title: string): Promise<void> {
  const { error } = await sb.from("media_assets").update({ title }).eq("id", id);
  if (error) throw error;
}

// Given a cropped Blob, upload as replacement (new asset) and return it.
export async function uploadCroppedImage(
  original: MediaAsset,
  blob: Blob,
  width: number,
  height: number,
): Promise<MediaAsset> {
  const base = original.title.replace(/\.[^.]+$/, "");
  return uploadMedia({
    file: blob,
    filename: `${base}-cropped.png`,
    kind: "image",
    title: `${original.title} (cropped ${width}×${height})`,
    width,
    height,
  });
}
