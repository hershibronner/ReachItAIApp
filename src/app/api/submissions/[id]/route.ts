import { NextResponse } from "next/server";
import { mutate, now } from "@/lib/db";
import { publicationById } from "@/lib/publications";
import { NEXT_STATUSES, SUBMISSION_STATUS } from "@/lib/status";
import type { SubmissionStatus } from "@/lib/types";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { status, note } = (await req.json()) as { status: SubmissionStatus; note?: string };
  const result = mutate((db) => {
    const s = db.submissions.find((x) => x.id === id);
    if (!s) return { error: "Not found", status: 404 };
    if (!NEXT_STATUSES[s.status].includes(status)) return { error: `Can't move from ${s.status} to ${status}.`, status: 400 };
    const ts = now();
    s.status = status;
    s.history.push({ status, at: ts, note: note?.trim() || undefined });
    const c = db.campaigns.find((x) => x.id === s.campaignId);
    if (c) {
      c.activity.unshift({ at: ts, text: `${publicationById(s.publicationId)?.name}: ${SUBMISSION_STATUS[status].label}${note ? ` — ${note}` : ""}` });
      c.updatedAt = ts;
    }
    return { submission: s };
  });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result.submission);
}
