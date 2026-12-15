import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";

const BINARY = [
  "1111111111111110",
  "1111111111111111",
  "1110111111111011",
  "1111001111100001",
  "0001000000111100",
  "1101111111100111",
  "0000100000011010",
];

function Binary({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute font-mono text-[11px] leading-[14px] tracking-[0.2em] text-white/35 select-none ${className}`}
      style={{ maskImage: "radial-gradient(closest-side, #000 30%, transparent)", WebkitMaskImage: "radial-gradient(closest-side, #000 30%, transparent)" }}
    >
      {BINARY.map((r, i) => (
        <div key={i}>{r}</div>
      ))}
    </div>
  );
}

/** Soft organic gradient with film grain and faint binary texture. Content renders on top. */
export function Aurora({ children, className = "", binary = true }: { children?: ReactNode; className?: string; binary?: boolean }) {
  return (
    <div className={`aurora grain relative overflow-hidden ${className}`}>
      {binary && (
        <>
          <Binary className="top-2 right-4" />
          <Binary className="bottom-0 left-[12%]" />
        </>
      )}
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}

/** Small marker that a feature is AI-powered. */
export function AIBadge({ label = "AI", className = "" }: { label?: string; className?: string }) {
  return (
    <span className={`ai-chip inline-flex items-center gap-1 rounded-full px-2 py-[2px] text-[10.5px] font-semibold tracking-[0.02em] text-[#10301c] ${className}`}>
      <Sparkles size={10} strokeWidth={2.4} />
      {label}
    </span>
  );
}
