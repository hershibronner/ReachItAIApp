"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { MediaPlan } from "@/lib/types";
import { planTotals } from "@/lib/engine";
import { usd, date } from "@/lib/format";
import { Badge, Card, Button } from "@/components/ui";

export function PlanList({ plans }: { plans: MediaPlan[] }) {
  const [sel, setSel] = useState<string[]>([]);
  const router = useRouter();
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= 3 ? s : [...s, id]));
  return (
    <>
      <Card className="divide-y divide-line overflow-hidden">
        {plans.map((p) => {
          const t = planTotals(p.lines, p.durationMonths);
          return (
            <div key={p.id} className="flex items-center gap-3 px-4 py-3 hover:bg-subtle/60">
              {plans.length > 1 && (
                <input
                  type="checkbox"
                  aria-label={`Select ${p.name} to compare`}
                  checked={sel.includes(p.id)}
                  onChange={() => toggle(p.id)}
                  className="h-3.5 w-3.5 accent-[var(--color-accent)]"
                />
              )}
              <Link href={`/planner/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13.5px] font-medium">{p.name}</div>
                  <div className="text-[12px] text-ink-3">
                    {p.lines.length} publication{p.lines.length === 1 ? "" : "s"} · {p.durationMonths} mo · updated {date(p.updatedAt)}
                  </div>
                </div>
                <div className="tnum text-right text-[13px] font-medium">
                  {usd(t.monthly)}
                  <span className="font-normal text-ink-3">/mo</span>
                </div>
                <Badge tone={p.status === "approved" ? "good" : "neutral"} dot>
                  {p.status === "approved" ? "Approved" : "Draft"}
                </Badge>
              </Link>
            </div>
          );
        })}
      </Card>
      {sel.length >= 2 && (
        <div className="sticky bottom-4 mt-3 flex justify-end">
          <Button variant="primary" onClick={() => router.push(`/planner/compare?ids=${sel.join(",")}`)}>
            Compare {sel.length} plans
          </Button>
        </div>
      )}
    </>
  );
}
