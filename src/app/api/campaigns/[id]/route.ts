import { NextResponse } from "next/server";
import { mutate, now } from "@/lib/db";
import type { Campaign } from "@/lib/types";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const patch = (await req.json()) as Partial<Pick<Campaign, "name" | "lines" | "startMonth">> & { activity?: string };
  const result = mutate((db) => {
    const c = db.campaigns.find((x) => x.id === id);
    if (!c) return null;
    if (c.submittedAt && patch.lines) return "locked";
    if (patch.name) c.name = patch.name.trim();
    if (patch.startMonth && /^\d{4}-\d{2}$/.test(patch.startMonth)) c.startMonth = patch.startMonth;
    if (patch.lines) c.lines = patch.lines;
    if (patch.activity) c.activity.unshift({ at: now(), text: patch.activity });
    c.updatedAt = now();
    return c;
  });
  if (result === "locked") return NextResponse.json({ error: "Campaign already submitted." }, { status: 409 });
  return result ? NextResponse.json(result) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
