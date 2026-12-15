import { NextResponse } from "next/server";
import { mutate, now, read } from "@/lib/db";
import type { MediaPlan } from "@/lib/types";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_: Request, { params }: Ctx) {
  const { id } = await params;
  const plan = read().plans.find((p) => p.id === id);
  return plan ? NextResponse.json(plan) : NextResponse.json({ error: "Not found" }, { status: 404 });
}

export async function PATCH(req: Request, { params }: Ctx) {
  const { id } = await params;
  const patch = (await req.json()) as Partial<Pick<MediaPlan, "name" | "lines" | "considered" | "durationMonths" | "inputs">>;
  const result = mutate((db) => {
    const plan = db.plans.find((p) => p.id === id);
    if (!plan) return { error: "Not found", status: 404 };
    if (plan.status === "approved" && (patch.lines || patch.inputs || patch.durationMonths)) {
      return { error: "Approved plans are locked. Duplicate it to make changes.", status: 409 };
    }
    if (patch.name !== undefined) plan.name = patch.name.trim() || plan.name;
    if (patch.lines) plan.lines = patch.lines;
    if (patch.considered) plan.considered = patch.considered;
    if (patch.durationMonths) plan.durationMonths = Math.max(1, Math.min(24, Math.round(patch.durationMonths)));
    if (patch.inputs) plan.inputs = patch.inputs;
    plan.updatedAt = now();
    return { plan };
  });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json(result.plan);
}

export async function DELETE(_: Request, { params }: Ctx) {
  const { id } = await params;
  const res = mutate((db) => {
    const plan = db.plans.find((p) => p.id === id);
    if (!plan) return 404;
    if (plan.campaignId) return 409;
    db.plans = db.plans.filter((p) => p.id !== id);
    return 200;
  });
  if (res === 409) return NextResponse.json({ error: "This plan has a campaign and can't be deleted." }, { status: 409 });
  return NextResponse.json({ ok: res === 200 }, { status: res });
}
