// The one-click installer for the new design's texts, and the backup of everything in the CMS.
import { useState, type ReactNode } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, report } from "@/components/admin/fields";
import { downloadFile } from "@/lib/utils";

// Loaded when needed: the texts are large and only used here.
const lib = () => import("@/lib/site-content");

async function downloadBackup() {
  const backup = await (await lib()).makeBackup();
  downloadFile(
    `omg-games-backup-${backup.made.slice(0, 16).replace(/[:T]/g, "-")}.json`,
    JSON.stringify(backup),
    "application/json",
  );
}

/** Until the new texts are in the CMS, this stands in front of the page list. */
export function FirstTime({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const { data: installed, error } = useQuery({
    queryKey: ["site-content"],
    queryFn: async () => (await lib()).siteContentInstalled(),
  });
  const [progress, setProgress] = useState("");
  if (error) return <p className="p-8 text-destructive">{error.message}</p>;
  if (installed === undefined) return <p className="p-8 text-muted-foreground">Loading…</p>;
  if (installed) return children;
  return (
    <section className="rounded-[26px] bg-[#ffe08a] p-6 sm:p-10">
      <h1 className="title-2 max-w-2xl">One step before you can edit the new site</h1>
      <p className="mt-4 max-w-2xl text-lg">
        The new design already shows its new texts to visitors. This button puts them in the admin,
        so you can change every page here. It takes about a minute, and the site looks the same.
      </p>
      <ul className="mt-4 max-w-2xl list-disc space-y-1 pl-5">
        <li>A backup of the old site downloads first. Settings → Backup puts it back.</li>
        <li>Pages you already saved here keep your text.</li>
        <li>Old category addresses keep working and lead to the new ones.</li>
      </ul>
      <button
        className="btn mt-6"
        disabled={Boolean(progress)}
        onClick={async () => {
          setProgress("Making a backup…");
          await report("Done. Every page is ready to edit.", async () => {
            await downloadBackup();
            const { installSiteContent } = await lib();
            await installSiteContent((done, total) => setProgress(`Page ${done} of ${total}…`));
          });
          setProgress("");
          await queryClient.invalidateQueries();
        }}
      >
        {progress || "Add the new texts"}
      </button>
    </section>
  );
}

export function BackupCard() {
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState("");
  return (
    <Card
      title="Backup"
      help="A file with every text, setting, redirect and game question. Images stay in the media library and are not in the file."
    >
      <div className="flex flex-wrap gap-3">
        <Button
          variant="outline"
          disabled={Boolean(busy)}
          onClick={async () => {
            setBusy("backup");
            await report("Backup downloaded", downloadBackup);
            setBusy("");
          }}
        >
          {busy === "backup" ? "Making a backup…" : "Download a backup"}
        </Button>
        <Button variant="outline" disabled={Boolean(busy)} asChild>
          <label className="cursor-pointer">
            {busy === "restore" ? "Restoring…" : "Restore from a backup"}
            <input
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                setBusy("restore");
                await report("Everything is back as it was in the backup.", async () => {
                  const { readBackup, restoreBackup } = await lib();
                  const backup = readBackup(await file.text());
                  const made = new Date(backup.made).toLocaleString();
                  if (
                    !window.confirm(
                      `Replace all texts and settings with the backup of ${made}? Anything changed since then is lost.`,
                    )
                  )
                    throw new Error("Nothing was changed.");
                  await restoreBackup(backup);
                });
                setBusy("");
                await queryClient.invalidateQueries();
              }}
            />
          </label>
        </Button>
      </div>
    </Card>
  );
}
