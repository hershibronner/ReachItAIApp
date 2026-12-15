"use client";
import { useState } from "react";
import { usd } from "@/lib/format";

export interface Segment {
  id: string;
  label: string;
  value: number;
  color: string;
}

/** Stacked share-of-budget bar. Identity is carried by the legend; values in text ink. */
export function AllocationBar({ segments, total, showLegend = true }: { segments: Segment[]; total: number; showLegend?: boolean }) {
  const [hover, setHover] = useState<string | null>(null);
  const sum = segments.reduce((a, s) => a + s.value, 0);
  const denom = Math.max(total, sum) || 1;
  const unallocated = Math.max(0, total - sum);
  const h = segments.find((s) => s.id === hover);
  return (
    <div>
      <div className="relative">
        <div className="flex h-3.5 w-full gap-[2px]" role="img" aria-label="Budget allocation by publication">
          {segments.map((s, i) => (
            <div
              key={s.id}
              onMouseEnter={() => setHover(s.id)}
              onMouseLeave={() => setHover(null)}
              className="grow-x h-full transition-[opacity,width] duration-500"
              style={{
                width: `${(s.value / denom) * 100}%`,
                background: s.color,
                animationDelay: `${i * 90}ms`,
                opacity: hover && hover !== s.id ? 0.35 : 1,
                borderTopLeftRadius: i === 0 ? 4 : 0,
                borderBottomLeftRadius: i === 0 ? 4 : 0,
                borderTopRightRadius: i === segments.length - 1 && !unallocated ? 4 : 0,
                borderBottomRightRadius: i === segments.length - 1 && !unallocated ? 4 : 0,
              }}
            />
          ))}
          {unallocated > 0 && (
            <div
              title={`Unallocated ${usd(unallocated)}`}
              className="h-full rounded-r bg-subtle"
              style={{ width: `${(unallocated / denom) * 100}%`, backgroundImage: "repeating-linear-gradient(135deg, transparent 0 4px, rgba(0,0,0,.06) 4px 5px)" }}
            />
          )}
        </div>
        {h && (
          <div className="pointer-events-none absolute -top-11 left-1/2 z-10 -translate-x-1/2 rounded-md bg-ink px-2.5 py-1.5 text-[12px] whitespace-nowrap text-white shadow-pop">
            <span className="font-medium">{h.label}</span>
            <span className="tnum ml-2 text-white/70">
              {usd(h.value)} · {Math.round((h.value / denom) * 100)}%
            </span>
          </div>
        )}
      </div>
      {showLegend && (
        <ul className="mt-3.5 flex flex-wrap gap-x-5 gap-y-1.5">
          {segments.map((s) => (
            <li key={s.id} onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)} className="flex items-center gap-1.5 text-[12.5px] text-ink-2">
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: s.color }} />
              {s.label}
              <span className="tnum text-ink-3">{Math.round((s.value / denom) * 100)}%</span>
            </li>
          ))}
          {unallocated > 0 && (
            <li className="flex items-center gap-1.5 text-[12.5px] text-ink-3">
              <span className="h-2.5 w-2.5 rounded-[3px] border border-line-strong bg-subtle" />
              Unallocated <span className="tnum">{usd(unallocated)}</span>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

export const SERIES = ["var(--color-s1)", "var(--color-s2)", "var(--color-s3)", "var(--color-s4)", "var(--color-s5)", "var(--color-s6)", "var(--color-s7)", "var(--color-s8)"];
export const OTHER_COLOR = "#b0b0b7";

/** Stable color per entity: index in an append-only order list. Past 8 → "Other" gray. */
export function colorFor(order: string[], id: string) {
  const i = order.indexOf(id);
  return i >= 0 && i < SERIES.length ? SERIES[i] : OTHER_COLOR;
}
