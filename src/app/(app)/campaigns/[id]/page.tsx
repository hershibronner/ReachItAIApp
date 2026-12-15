import { notFound } from "next/navigation";
import { read } from "@/lib/db";
import { CampaignWorkspace } from "@/components/campaign/CampaignWorkspace";

export const dynamic = "force-dynamic";

export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const db = read();
  const campaign = db.campaigns.find((c) => c.id === id);
  if (!campaign) notFound();
  return (
    <CampaignWorkspace
      key={campaign.updatedAt}
      campaign={campaign}
      plan={db.plans.find((p) => p.id === campaign.planId) ?? null}
      submissions={db.submissions.filter((s) => s.campaignId === id)}
      assets={db.assets}
    />
  );
}
