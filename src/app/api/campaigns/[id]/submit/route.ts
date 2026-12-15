import { NextResponse } from "next/server";
import { mutate, newId, now } from "@/lib/db";
import { publicationById } from "@/lib/publications";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = mutate((db) => {
    const c = db.campaigns.find((x) => x.id === id);
    if (!c) return { error: "Not found", status: 404 };
    if (c.submittedAt) return { error: "Already submitted.", status: 409 };
    const lines = c.lines.filter((l) => l.included);
    if (!lines.length) return { error: "Select at least one publication.", status: 400 };
    const missing = lines.filter((l) => !l.fileId || !db.assets.some((a) => a.id === l.fileId));
    if (missing.length) {
      return { error: `Attach an ad for ${missing.map((l) => publicationById(l.publicationId)?.name).join(", ")}.`, status: 400 };
    }
    const ts = now();
    for (const l of lines) {
      db.submissions.push({
        id: newId("sub"),
        campaignId: c.id,
        publicationId: l.publicationId,
        formatId: l.formatId,
        fileId: l.fileId!,
        status: "awaiting_fulfillment",
        history: [{ status: "awaiting_fulfillment", at: ts, note: "Submitted by advertiser." }],
        createdAt: ts,
      });
    }
    c.submittedAt = ts;
    c.updatedAt = ts;
    c.activity.unshift({ at: ts, text: `Submitted ads to ${lines.length} publication${lines.length > 1 ? "s" : ""}. Awaiting publisher confirmation.` });
    return { ok: true };
  });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result);
}
