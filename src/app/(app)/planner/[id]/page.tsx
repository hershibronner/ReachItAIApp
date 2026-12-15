import { notFound } from "next/navigation";
import { read } from "@/lib/db";
import { PlanEditor } from "@/components/planner/PlanEditor";

export const dynamic = "force-dynamic";

export default async function PlanPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const plan = read().plans.find((p) => p.id === id);
  if (!plan) notFound();
  return <PlanEditor initial={plan} />;
}
