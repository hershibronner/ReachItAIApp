import { NextResponse } from "next/server";
import { buildPlan } from "@/lib/engine";
import { mutate, newId, now, read } from "@/lib/db";
import { categoryName } from "@/lib/taxonomy";
import type { MediaPlan, PlanInputs } from "@/lib/types";

export async function GET() {
  return NextResponse.json(read().plans);
}

export async function POST(req: Request) {
  const body = (await req.json()) as { inputs: PlanInputs; name?: string };
  const inputs = body.inputs;
  if (!inputs?.category || !Array.isArray(inputs.markets)) {
    return NextResponse.json({ error: "Category and markets are required." }, { status: 400 });
  }
  if (inputs.mode === "budget" && !(Number(inputs.monthlyBudget) > 0)) {
    return NextResponse.json({ error: "Enter a budget greater than zero." }, { status: 400 });
  }
  const result = buildPlan(inputs);
  const ts = now();
  const plan: MediaPlan = {
    id: newId("plan"),
    name: body.name?.trim() || `${inputs.businessName?.trim() || categoryName(inputs.category)} — media plan`,
    status: "draft",
    inputs: { ...inputs, monthlyBudget: result.monthlyBudget },
    lines: result.lines,
    considered: result.considered,
    estimatedMonthlyBudget: result.estimate?.monthly ?? null,
    durationMonths: inputs.durationMonths || 3,
    campaignId: null,
    createdAt: ts,
    updatedAt: ts,
  };
  mutate((db) => db.plans.unshift(plan));
  return NextResponse.json(plan);
}
