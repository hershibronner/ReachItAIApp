import Link from "next/link";
import { Megaphone } from "lucide-react";
import { read } from "@/lib/db";
import { planTotals } from "@/lib/engine";
import { CAMPAIGN_STAGE, campaignStage } from "@/lib/status";
import { monthLabel, usd } from "@/lib/format";
import { Badge, Card, EmptyState, LinkButton, Page, PageHeader } from "@/components/ui";

export const dynamic = "force-dynamic";

export default function Campaigns() {
  const db = read();
  const drafts = db.plans.filter((p) => p.status === "draft");
  return (
    <Page>
      <PageHeader
        title="Campaigns"
        description="Approved media plans become campaigns. Upload your ads, submit them, and track each publication's confirmation."
        actions={<LinkButton href="/planner" variant="primary">New media plan</LinkButton>}
      />
      <Card className="mt-6 overflow-hidden">
        {db.campaigns.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-[13px]">
              <thead>
                <tr className="border-b border-line text-left text-[12px] text-ink-3">
                  <th className="px-5 py-2.5 font-medium">Campaign</th>
                  <th className="px-3 py-2.5 font-medium">Status</th>
                  <th className="px-3 py-2.5 font-medium">Starts</th>
                  <th className="px-3 py-2.5 text-right font-medium">Publications</th>
                  <th className="px-5 py-2.5 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {db.campaigns.map((c) => {
                  const st = CAMPAIGN_STAGE[campaignStage(c, db.submissions)];
                  const inc = c.lines.filter((l) => l.included);
                  return (
                    <tr key={c.id} className="hover:bg-subtle/60">
                      <td className="px-5 py-3">
                        <Link href={`/campaigns/${c.id}`} className="font-medium hover:underline">
                          {c.name}
                        </Link>
                      </td>
                      <td className="px-3 py-3">
                        <Badge tone={st.tone} dot>
                          {st.label}
                        </Badge>
                      </td>
                      <td className="px-3 py-3 text-ink-2">{monthLabel(c.startMonth)}</td>
                      <td className="tnum px-3 py-3 text-right">{inc.length}</td>
                      <td className="tnum px-5 py-3 text-right font-medium">{usd(planTotals(inc, c.durationMonths).total)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState
            icon={<Megaphone size={18} />}
            title="No campaigns yet"
            description={drafts.length ? `You have ${drafts.length} draft plan${drafts.length > 1 ? "s" : ""}. Approve one to turn it into a campaign.` : "Build a media plan and approve it — it becomes a campaign here."}
            action={<LinkButton href="/planner" variant="primary">{drafts.length ? "Review draft plans" : "Start planning"}</LinkButton>}
          />
        )}
      </Card>
    </Page>
  );
}
