import { NextResponse } from "next/server";
import { mutate, newId, now } from "@/lib/db";
import type { MediaPlan } from "@/lib/types";

export async function POST(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const copy = mutate((db) => {
    const plan = db.plans.find((p) => p.id === id);
    if (!plan) return null;
    const ts = now();
    const c: MediaPlan = { ...structuredClone(plan), id: newId("plan"), name: `${plan.name} (copy)`, status: "draft", campaignId: null, createdAt: ts, updatedAt: ts };
    db.plans.unshift(c);
    return c;
  });
  return copy ? NextResponse.json(copy) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
