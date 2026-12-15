"use client";
import { useEffect, useMemo, useState } from "react";
import { Check, Sparkles, X } from "lucide-react";
import type { PlanInputs } from "@/lib/types";
import { scoreAll } from "@/lib/engine";
import { marketName } from "@/lib/taxonomy";
import { Aurora } from "@/components/Aurora";

/** Shown while the plan is generated: walks through the real scoring results for every publication. */
export function Analyzing({ inputs }: { inputs: PlanInputs }) {
  const scored = useMemo(() => scoreAll(inputs), [inputs]);
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((x) => Math.min(scored.length, x + 1)), 1000 / scored.length);
    return () => clearInterval(t);
  }, [scored.length]);
  const phase = i < scored.length * 0.45 ? "Reading publication profiles" : i < scored.length ? "Matching audiences and markets" : "Allocating your budget";
  const pct = Math.round((i / scored.length) * 100);
  return (
    <div className="mx-auto flex min-h-[85vh] w-full max-w-[640px] flex-col justify-center px-5 py-12">
      <Aurora className="rounded-[22px] border border-line">
        <div className="p-6 sm:p-8">
          <div className="glass rounded-2xl p-5">
            <div className="flex items-center justify-between text-[13px]">
              <span className="flex items-center gap-2 font-medium">
                <Sparkles size={14} /> ReachIt AI is building your plan
              </span>
              <span className="font-mono text-[12px] text-white/85">{pct}%</span>
            </div>
            <div className="mt-4 h-[2px] overflow-hidden rounded bg-white/30">
              <div className="h-full bg-white transition-[width] duration-150" style={{ width: `${pct}%` }} />
            </div>
            <p key={phase} className="animate-in mt-3 font-mono text-[11.5px] text-white/85">
              {phase}
              {inputs.markets.length > 0 && ` · ${inputs.markets.slice(0, 3).map(marketName).join(", ")}${inputs.markets.length > 3 ? "…" : ""}`}
            </p>
          </div>
          <ul className="mt-3 min-h-[230px] space-y-1.5">
            {scored.slice(Math.max(0, i - 5), i).map((s) => (
              <li key={s.pub.id} className="glass slide-right flex items-center gap-3 rounded-xl px-3.5 py-2.5">
                <span className="flex-1 truncate text-[13px] font-medium">{s.pub.name}</span>
                <span className="font-mono text-[11.5px] text-white/85">match {s.breakdown.total}</span>
                <span className={`grid h-5 w-5 place-items-center rounded-full ${s.eligible ? "bg-white text-[#2f6b3c]" : "bg-white/25 text-white"}`}>
                  {s.eligible ? <Check size={11} strokeWidth={3} /> : <X size={11} strokeWidth={3} />}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Aurora>
    </div>
  );
}
