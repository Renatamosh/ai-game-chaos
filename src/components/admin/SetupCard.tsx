// Shown where a part of the admin needs a database table that does not exist yet.
import { Button } from "@/components/ui/button";
import { Card, report } from "@/components/admin/fields";

export function SetupCard({ title, help, sql }: { title: string; help: string; sql: string }) {
  return (
    <Card
      title={title}
      help={`${help} Copy the text below into the SQL editor of the site's database and run it once, or ask Lovable to run it as a migration. Then reload this page.`}
    >
      <Button
        variant="outline"
        onClick={() => report("Copied", () => navigator.clipboard.writeText(sql))}
      >
        Copy the setup text
      </Button>
      <details className="text-sm">
        <summary className="cursor-pointer font-semibold">See it</summary>
        <pre className="mt-2 max-h-80 overflow-auto rounded-xl bg-muted p-3 text-xs">{sql}</pre>
      </details>
    </Card>
  );
}
