import { read } from "@/lib/db";
import { Page, PageHeader } from "@/components/ui";
import { FileLibrary } from "@/components/FileLibrary";

export const dynamic = "force-dynamic";

export default function Files() {
  const db = read();
  const usage: Record<string, string[]> = {};
  for (const c of db.campaigns) for (const l of c.lines) if (l.fileId) (usage[l.fileId] ??= []).includes(c.name) || usage[l.fileId].push(c.name);
  const submitted = [...new Set(db.submissions.map((s) => s.fileId))];
  return (
    <Page wide>
      <PageHeader title="Files & Assets" description="Your ad creative. Files used in a submitted campaign are kept for the record." />
      <FileLibrary assets={db.assets} usage={usage} locked={submitted} />
    </Page>
  );
}
