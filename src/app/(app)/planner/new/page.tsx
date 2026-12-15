import { read } from "@/lib/db";
import { PlannerWizard } from "@/components/planner/PlannerWizard";

export const dynamic = "force-dynamic";

export default async function NewPlan({ searchParams }: { searchParams: Promise<{ path?: string }> }) {
  const { path } = await searchParams;
  const { settings } = read();
  return <PlannerWizard mode={path === "audience" ? "audience" : "budget"} settings={settings} />;
}
