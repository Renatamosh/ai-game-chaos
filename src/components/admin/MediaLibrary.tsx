// Media library UI used inside /admin. Provides:
//  - <MediaLibraryPanel />: browse/upload/crop/rename/delete assets.
//  - <MediaPicker value onChange kind />: reusable field that lets an editor
//    pick or upload an asset and stores the resulting URL as a string.
import { useEffect, useMemo, useRef, useState } from "react";
import Cropper, { type Area } from "react-easy-crop";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { TextField } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  deleteMedia,
  fetchMedia,
  renameMedia,
  uploadCroppedImage,
  uploadMedia,
  type MediaAsset,
} from "@/lib/media";

const MEDIA_KEY = ["media-all"];

function useMedia(kind?: "image" | "audio") {
  return useQuery({ queryKey: [...MEDIA_KEY, kind ?? "all"], queryFn: () => fetchMedia(kind) });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: MEDIA_KEY });
}

async function toastify<T>(label: string, fn: () => Promise<T>) {
  try {
    const r = await fn();
    toast.success(label);
    return r;
  } catch (e) {
    toast.error((e as Error).message);
    return undefined;
  }
}

// ---------- Upload button ----------
function UploadButton({ kind, onDone }: { kind: "image" | "audio"; onDone: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  async function handle(files: FileList | null) {
    if (!files || !files.length) return;
    setBusy(true);
    try {
      for (const file of Array.from(files)) {
        let width: number | undefined;
        let height: number | undefined;
        if (kind === "image" && file.type.startsWith("image/")) {
          const dims = await readImageDims(file);
          width = dims.width;
          height = dims.height;
        }
        await uploadMedia({ file, filename: file.name, kind, title: file.name, width, height });
      }
      toast.success("Uploaded");
      onDone();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
      if (ref.current) ref.current.value = "";
    }
  }
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept={kind === "image" ? "image/*" : "audio/*"}
        multiple
        className="hidden"
        onChange={(e) => handle(e.target.files)}
      />
      <Button size="sm" onClick={() => ref.current?.click()} disabled={busy}>
        {busy ? "Uploading…" : `Upload ${kind}`}
      </Button>
    </>
  );
}

function readImageDims(file: File): Promise<{ width: number; height: number }> {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      res({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => {
      rej(new Error("Could not read image"));
      URL.revokeObjectURL(url);
    };
    img.src = url;
  });
}

// ---------- Full library panel ----------
export function MediaLibraryPanel() {
  const [kind, setKind] = useState<"image" | "audio" | undefined>(undefined);
  const { data } = useMedia(kind);
  const invalidate = useInvalidate();
  const [cropping, setCropping] = useState<MediaAsset | null>(null);

  return (
    <div className="space-y-4">
      <h1 className="title-2">Images and sound</h1>
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-card p-4">
        <div className="flex gap-2">
          {(["all", "image", "audio"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setKind(k === "all" ? undefined : k)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold uppercase ${
                (kind ?? "all") === k
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="ml-auto flex gap-2">
          <UploadButton kind="image" onDone={invalidate} />
          <UploadButton kind="audio" onDone={invalidate} />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {(data ?? []).map((m) => (
          <MediaCard key={m.id} m={m} onChange={invalidate} onCrop={() => setCropping(m)} />
        ))}
        {data && data.length === 0 && (
          <div className="col-span-full rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
            No assets yet — upload one above.
          </div>
        )}
      </div>

      {cropping && (
        <CropDialog
          asset={cropping}
          onClose={() => setCropping(null)}
          onSaved={() => {
            setCropping(null);
            invalidate();
          }}
        />
      )}
    </div>
  );
}

function MediaCard({
  m,
  onChange,
  onCrop,
}: {
  m: MediaAsset;
  onChange: () => void;
  onCrop: () => void;
}) {
  const [title, setTitle] = useState(m.title);
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card p-3">
      <div className="aspect-video overflow-hidden rounded-lg bg-background">
        {m.kind === "image" ? (
          <img src={m.url} alt={m.title} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <audio controls src={m.url} className="w-full px-2" />
          </div>
        )}
      </div>
      <Input className="mt-2" value={title} onChange={(e) => setTitle(e.target.value)} />
      <div className="mt-1 truncate text-xs text-muted-foreground">
        {m.kind} · {m.width && m.height ? `${m.width}×${m.height} · ` : ""}
        {m.size_bytes ? `${Math.round(m.size_bytes / 1024)} KB` : ""}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            navigator.clipboard.writeText(m.url).then(() => toast.success("URL copied"))
          }
        >
          Copy URL
        </Button>
        {m.kind === "image" && (
          <Button size="sm" variant="outline" onClick={onCrop}>
            Crop
          </Button>
        )}
        {title !== m.title && (
          <Button
            size="sm"
            onClick={async () => {
              await toastify("Renamed", () => renameMedia(m.id, title));
              onChange();
            }}
          >
            Save
          </Button>
        )}
        <Button
          size="sm"
          variant="destructive"
          onClick={async () => {
            if (!confirm("Delete this asset?")) return;
            await toastify("Deleted", () => deleteMedia(m));
            onChange();
          }}
        >
          Delete
        </Button>
      </div>
    </div>
  );
}

// ---------- Cropper dialog ----------
function CropDialog({
  asset,
  onClose,
  onSaved,
}: {
  asset: MediaAsset;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState<number>(16 / 9);
  const [pixels, setPixels] = useState<Area | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!pixels) return;
    setBusy(true);
    try {
      const blob = await cropImageToBlob(asset.url, pixels);
      await uploadCroppedImage(asset, blob, Math.round(pixels.width), Math.round(pixels.height));
      toast.success("Cropped copy saved");
      onSaved();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="cms max-w-3xl">
        <DialogHeader>
          <DialogTitle>Crop image</DialogTitle>
        </DialogHeader>
        <div className="relative h-[420px] w-full overflow-hidden rounded-lg bg-black">
          <Cropper
            image={asset.url}
            crop={crop}
            zoom={zoom}
            aspect={aspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={(_a, area) => setPixels(area)}
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-2">
            {[
              ["16:9", 16 / 9],
              ["4:3", 4 / 3],
              ["1:1", 1],
              ["3:4", 3 / 4],
              ["Free", 0],
            ].map(([label, v]) => (
              <button
                key={label as string}
                onClick={() => setAspect((v as number) || NaN)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                  aspect === v
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border"
                }`}
              >
                {label as string}
              </button>
            ))}
          </div>
          <div className="ml-auto flex items-center gap-2 text-sm">
            <Label htmlFor="zoom">Zoom</Label>
            <input
              id="zoom"
              type="range"
              min={1}
              max={4}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save} disabled={busy}>
            {busy ? "Saving…" : "Save cropped copy"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

async function cropImageToBlob(src: string, area: Area): Promise<Blob> {
  const img = await loadImage(src);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(area.width);
  canvas.height = Math.round(area.height);
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.drawImage(img, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);
  return await new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error("Crop failed"))), "image/png", 0.92),
  );
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => res(img);
    img.onerror = () => rej(new Error("Image load failed"));
    img.src = src;
  });
}

// ---------- Reusable picker for admin forms ----------
export function MediaPicker({
  value,
  onChange,
  kind = "image",
  label = "Image",
  alt,
  onAltChange,
}: {
  value: string;
  onChange: (url: string) => void;
  kind?: "image" | "audio";
  label?: string;
  /** With onAltChange, a field for the image's alt text appears once an image is chosen. */
  alt?: string;
  onAltChange?: (alt: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const { data } = useMedia(kind);
  const invalidate = useInvalidate();
  const filtered = useMemo(() => data ?? [], [data]);

  useEffect(() => {
    if (!open) return;
    invalidate();
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <Label className="text-xs uppercase tracking-wide text-muted-foreground">{label}</Label>
      <div className="mt-1 flex items-center gap-3">
        {value ? (
          kind === "image" ? (
            <img src={value} alt="" className="h-14 w-14 rounded-md object-cover" />
          ) : (
            <audio controls src={value} className="h-8" />
          )
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-md border border-dashed border-border text-xs text-muted-foreground">
            none
          </div>
        )}
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste a URL or pick…"
        />
        <Button type="button" size="sm" variant="outline" onClick={() => setOpen(true)}>
          Library
        </Button>
        {value && (
          <Button type="button" size="sm" variant="ghost" onClick={() => onChange("")}>
            Clear
          </Button>
        )}
      </div>
      {value && onAltChange && (
        <div className="mt-3">
          <TextField
            label="What the image shows (alt text)"
            value={alt ?? ""}
            onChange={onAltChange}
            placeholder="Friends playing a party game at a table"
          />
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="cms max-w-4xl">
          <DialogHeader>
            <DialogTitle>Pick or upload {kind === "image" ? "an image" : "audio"}</DialogTitle>
          </DialogHeader>
          <div className="flex justify-end">
            <UploadButton kind={kind} onDone={invalidate} />
          </div>
          <div className="mt-2 grid max-h-[60vh] gap-3 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  onChange(m.url);
                  setOpen(false);
                }}
                className="group overflow-hidden rounded-lg border border-border bg-card text-left hover:border-primary"
              >
                <div className="aspect-video bg-background">
                  {m.kind === "image" ? (
                    <img src={m.url} alt={m.title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full items-center justify-center text-4xl">🎧</div>
                  )}
                </div>
                <div className="truncate p-2 text-xs">{m.title}</div>
              </button>
            ))}
            {filtered.length === 0 && (
              <div className="col-span-full rounded-lg border border-dashed p-8 text-center text-sm text-muted-foreground">
                No {kind}s uploaded yet.
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
