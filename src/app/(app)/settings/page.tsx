import { read } from "@/lib/db";
import { PUBLICATIONS } from "@/lib/publications";
import { Card, CardHeader, Page, PageHeader } from "@/components/ui";
import { SettingsForm } from "@/components/SettingsForm";

export const dynamic = "force-dynamic";

export default function SettingsPage() {
  const { settings } = read();
  const fictional = PUBLICATIONS.filter((p) => p.fictional).length;
  return (
    <Page>
      <PageHeader title="Settings" description="Your business profile pre-fills new media plans." />
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <SettingsForm initial={settings} />
        <Card className="h-fit">
          <CardHeader title="Data sources" />
          <div className="space-y-3 px-5 py-4 text-[12.5px] text-ink-2">
            <p>
              <span className="font-medium text-ink">{PUBLICATIONS.length} publications</span>, all sample profiles ({fictional} fictional). No rate, distribution or
              audience fact is verified yet.
            </p>
            <p>Readership is not provided for any publication and is never used in scoring.</p>
            <p>Publisher integrations: none. Submissions use the manual fulfillment workflow.</p>
            <p className="text-ink-3">Workspace data is stored locally in ./data/db.json.</p>
          </div>
        </Card>
      </div>
    </Page>
  );
}
