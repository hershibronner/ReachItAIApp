import { NextResponse } from "next/server";
import { mutate, newId, now } from "@/lib/db";
import type { Campaign } from "@/lib/types";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = mutate((db) => {
    const plan = db.plans.find((p) => p.id === id);
    if (!plan) return { error: "Not found", status: 404 };
    if (plan.campaignId) return { campaignId: plan.campaignId };
    if (!plan.lines.length) return { error: "Add at least one publication before approving.", status: 400 };
    const ts = now();
    const d = new Date();
    d.setMonth(d.getMonth() + 1);
    const campaign: Campaign = {
      id: newId("cmp"),
      name: plan.name.replace(/ — media plan$/, "") + " campaign",
      planId: plan.id,
      durationMonths: plan.durationMonths,
      startMonth: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      lines: plan.lines.map((l) => ({
        publicationId: l.publicationId,
        formatId: l.formatId,
        insertionsPerMonth: l.insertionsPerMonth,
        unitPrice: l.unitPrice,
        priceStatus: l.priceStatus,
        fileId: null,
        included: true,
      })),
      submittedAt: null,
      createdAt: ts,
      updatedAt: ts,
      activity: [{ at: ts, text: `Media plan “${plan.name}” approved and campaign created.` }],
    };
    db.campaigns.unshift(campaign);
    plan.status = "approved";
    plan.campaignId = campaign.id;
    plan.updatedAt = ts;
    return { campaignId: campaign.id };
  });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result);
}
