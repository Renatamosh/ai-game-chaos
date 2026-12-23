// The one-click installer for the new design's texts, and the backup of everything in the CMS.
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, report } from "@/components/admin/fields";

// Loaded when needed: the texts are large and only used here.
const lib = () => import("@/lib/site-content");

async function downloadBackup() {
  const backup = await (await lib()).makeBackup();
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `omg-games-backup-${backup.made.slice(0, 16).replace(/[:T]/g, "-")}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function InstallCard() {
  const queryClient = useQueryClient();
  const { data: installed } = useQuery({
    queryKey: ["site-content"],
    queryFn: async () => (await lib()).siteContentInstalled(),
  });
  const [progress, setProgress] = useState("");
  if (installed !== false) return null;
  return (
    <Card
      title="Add the texts of the new design"
      help="Fills all pages with the approved texts, FAQs and SEO data, adds the new games and pages, and redirects the old category addresses. Pages you already saved here stay as they are."
    >
      <p className="text-sm">
        A backup file of the current site downloads first. With it you can put everything back under
        Site settings → Backup.
      </p>
      <Button
        disabled={Boolean(progress)}
        onClick={async () => {
          setProgress("Making a backup…");
          await report("The new texts are live. Open any page to edit them.", async () => {
            await downloadBackup();
            const { installSiteContent } = await lib();
            await installSiteContent((done, total) => setProgress(`Page ${done} of ${total}…`));
          });
          setProgress("");
          await queryClient.invalidateQueries();
        }}
      >
        {progress || "Add the new texts"}
      </Button>
    </Card>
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
