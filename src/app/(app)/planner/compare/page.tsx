import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { read } from "@/lib/db";
import { coverage, lineMonthly, planTotals } from "@/lib/engine";
import { PUBLICATIONS, publicationById } from "@/lib/publications";
import { objectiveById } from "@/lib/taxonomy";
import { usd } from "@/lib/format";
import { Badge, Card, Page, PageHeader } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function Compare({ searchParams }: { searchParams: Promise<{ ids?: string }> }) {
  const { ids } = await searchParams;
  const want = (ids ?? "").split(",").filter(Boolean);
  const plans = read().plans.filter((p) => want.includes(p.id));
  const pubIds = PUBLICATIONS.map((p) => p.id).filter((id) => plans.some((p) => p.lines.some((l) => l.publicationId === id)));

  const rows: { label: string; values: React.ReactNode[] }[] = [
    { label: "Monthly spend", values: plans.map((p) => usd(planTotals(p.lines, p.durationMonths).monthly)) },
    { label: "Campaign total", values: plans.map((p) => `${usd(planTotals(p.lines, p.durationMonths).total)} · ${p.durationMonths} mo`) },
    { label: "Publications", values: plans.map((p) => p.lines.length) },
    { label: "Average match", values: plans.map((p) => (p.lines.length ? Math.round(p.lines.reduce((a, l) => a + l.score, 0) / p.lines.length) : "—")) },
    {
      label: "Core market coverage",
      values: plans.map((p) => {
        const c = coverage(p.lines, p.inputs.markets);
        return `${c.filter((x) => x.covered === "core").length} of ${c.length}`;
      }),
    },
    { label: "Goal", values: plans.map((p) => objectiveById(p.inputs.objective).name) },
  ];

  return (
    <Page wide>
      <Link href="/planner" className="inline-flex items-center gap-1.5 text-[13px] text-ink-3 hover:text-ink">
        <ArrowLeft size={14} /> Media Planner
      </Link>
      <div className="mt-4">
        <PageHeader title="Compare plans" description="Side-by-side view of saved media plans." />
      </div>
      {plans.length < 2 ? (
        <Card className="mt-6 p-8 text-center text-[13px] text-ink-3">Select at least two plans on the Media Planner page to compare.</Card>
      ) : (
        <Card className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-[13px]">
            <thead>
              <tr className="border-b border-line">
                <th className="w-52 px-5 py-3 text-left font-medium text-ink-3"></th>
                {plans.map((p) => (
                  <th key={p.id} className="px-5 py-3 text-left align-top font-semibold">
                    <Link href={`/planner/${p.id}`} className="hover:underline">
                      {p.name}
                    </Link>
                    <div className="mt-1">
                      <Badge tone={p.status === "approved" ? "good" : "neutral"}>{p.status === "approved" ? "Approved" : "Draft"}</Badge>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.label}>
                  <td className="px-5 py-2.5 text-ink-3">{r.label}</td>
                  {r.values.map((v, i) => (
                    <td key={i} className="tnum px-5 py-2.5 font-medium">
                      {v}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td colSpan={plans.length + 1} className="bg-subtle px-5 py-2 text-[12px] font-medium tracking-wide text-ink-3 uppercase">
                  Spend by publication (monthly)
                </td>
              </tr>
              {pubIds.map((id) => (
                <tr key={id}>
                  <td className="px-5 py-2.5">{publicationById(id)!.name}</td>
                  {plans.map((p) => {
                    const l = p.lines.find((x) => x.publicationId === id);
                    return (
                      <td key={p.id} className="tnum px-5 py-2.5">
                        {l ? usd(lineMonthly(l)) : <span className="text-ink-4">—</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </Page>
  );
}
