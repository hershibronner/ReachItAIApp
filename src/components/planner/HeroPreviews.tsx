"use client";
import { useEffect, useState } from "react";
import { CountUp } from "@/components/Motion";

/** Static-looking product cards with a single, quiet entrance animation. */
function Panel({ title, badge, sub, children }: { title: string; badge: string; sub: string; children: React.ReactNode }) {
  return (
    <div className="w-full rounded-[18px] border border-line bg-white p-5 shadow-[0_8px_24px_-12px_rgba(0,0,0,.12)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[14px] font-semibold tracking-[-0.01em]">{title}</span>
            <span className="rounded-md bg-subtle px-1.5 py-0.5 text-[11px] font-medium text-ink-2">{badge}</span>
          </div>
          <div className="mt-0.5 text-[12px] text-ink-3">{sub}</div>
        </div>
      </div>
      <div className="mt-4">{children}</div>
    </div>
  );
}

const ROWS = [
  { name: "Monsey View", v: 1500 },
  { name: "WeeklyLink", v: 1200 },
  { name: "Ramapo Shopper", v: 1180 },
  { name: "Community Connection", v: 850 },
];

export function BudgetPreview() {
  return (
    <Panel title="Media plan" badge="Draft" sub="Home improvement · Monsey">
      <div className="text-[11px] font-medium text-ink-3">Monthly budget</div>
      <div className="mt-1.5 flex h-10 items-center rounded-xl border border-line-strong px-3.5 text-[14px]">
        <span className="text-ink-3">$</span>
        <span className="ml-1.5 font-medium">
          <CountUp value={4730} format={(x) => Math.round(x).toLocaleString()} duration={600} />
        </span>
      </div>
      <ul className="mt-3 space-y-1.5">
        {ROWS.map((r, i) => (
          <li key={r.name} className="rise flex items-center justify-between rounded-xl bg-panel px-3.5 py-2.5 text-[12.5px]" style={{ "--d": `${150 + i * 70}ms` } as React.CSSProperties}>
            <span className="font-medium">{r.name}</span>
            <span className="tnum text-good">${r.v.toLocaleString()}/mo</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

const TEXT = "Orthodox Jewish homeowners in Monsey, Airmont and Spring Valley";
const MATCHED = [
  ["Monsey", "Core coverage"],
  ["Airmont", "Core coverage"],
  ["Spring Valley", "Core coverage"],
];

export function AudiencePreview() {
  const [typed, setTyped] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setTyped(TEXT.length);
    const t = setInterval(() => setTyped((x) => (x >= TEXT.length ? (clearInterval(t), x) : x + 1)), 22);
    return () => clearInterval(t);
  }, []);
  const done = typed >= TEXT.length;
  return (
    <Panel title="Audience" badge="Parsed" sub={done ? "3 markets · 2 audiences matched" : "Reading description…"}>
      <div className="min-h-[60px] rounded-xl border border-line-strong px-3.5 py-2.5 text-[13px] leading-relaxed">
        <span className={done ? "" : "caret"}>{TEXT.slice(0, typed)}</span>
      </div>
      <ul className="mt-3 space-y-1.5">
        {MATCHED.map(([m, s], i) => (
          <li
            key={m}
            className={`flex items-center justify-between rounded-xl bg-panel px-3.5 py-2.5 text-[12.5px] transition-opacity duration-300 ${done ? "opacity-100" : "opacity-0"}`}
            style={{ transitionDelay: `${i * 80}ms` }}
          >
            <span className="font-medium">{m}</span>
            <span className="text-good">{s}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
