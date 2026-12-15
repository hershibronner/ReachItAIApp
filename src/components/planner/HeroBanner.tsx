"use client";
import { useEffect, useRef } from "react";
import { Radar, Sparkles } from "lucide-react";
import { AIBadge, Aurora } from "@/components/Aurora";

const LINE = 0; // collapses fully; no leftover line

/**
 * Hero banner that shrinks away into the gradient as the page scrolls.
 * Styles are written straight to the DOM on scroll (no re-renders), and a spacer
 * keeps the document height constant so the page doesn't jump.
 */
export function HeroBanner({ pubs, markets }: { pubs: number; markets: number }) {
  const shell = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const spacer = useRef<HTMLDivElement>(null);
  const fade = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const el = shell.current!;
    const inner = content.current!;
    const sp = spacer.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let full = inner.offsetHeight;
    let raf = 0;

    const apply = () => {
      raf = 0;
      // Finish collapsing within the scroll the page actually has (short pages / tall windows).
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const range = Math.max(1, Math.min(full - LINE, maxScroll * 0.9));
      const p = Math.min(1, Math.max(0, window.scrollY / range));
      const e = reduce ? (p > 0.5 ? 1 : 0) : p;
      const h = full - e * (full - LINE);
      el.style.height = `${h}px`;
      sp.style.height = `${full - h}px`;
      el.style.borderRadius = `${20 - e * 18}px`;
      el.style.borderColor = `rgba(232,232,230,${1 - e})`;
      // Text and glass card fade out early; the cream panel melts away so the gradient fills the line.
      const textOut = Math.max(0, 1 - e * 2.2);
      for (const f of fade.current) f.style.opacity = String(textOut);
      el.style.setProperty("--cream", String(Math.max(0, 1 - e * 1.6)));
      // Fade the gradient out over the last stretch so it disappears instead of leaving a line.
      el.style.opacity = String(Math.min(1, (1 - e) / 0.25));
      el.style.visibility = e >= 1 ? "hidden" : "visible";
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const ro = new ResizeObserver(() => {
      full = inner.offsetHeight;
      apply();
    });
    ro.observe(inner);
    window.addEventListener("scroll", onScroll, { passive: true });
    apply();
    return () => {
      window.removeEventListener("scroll", onScroll);
      ro.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  const addFade = (n: HTMLDivElement | null) => {
    if (n && !fade.current.includes(n)) fade.current.push(n);
  };

  return (
    <>
      <div
        ref={shell}
        className="sticky top-14 z-20 overflow-hidden border border-line md:top-3"
        style={{ borderRadius: 20, "--cream": 1 } as React.CSSProperties}
        aria-label="ReachIt AI media planner"
      >
        <div className="absolute inset-0" aria-hidden>
          <Aurora className="h-full" />
        </div>
        <div ref={content} className="relative grid grid-cols-1 lg:grid-cols-[1fr_1.05fr]">
          {/* Cream panel with a soft fade into the gradient */}
          <div className="pointer-events-none absolute inset-0 lg:right-[49%]" style={{ opacity: "var(--cream)" }} aria-hidden>
            <div className="absolute inset-0 bg-[#fcfaf6] max-lg:hidden" />
            <div className="absolute inset-y-0 left-full w-44 bg-gradient-to-r from-[#fcfaf6] via-[#fcfaf6]/60 to-transparent max-lg:hidden" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#fcfaf6] from-55% to-[#fcfaf6]/0 lg:hidden" />
          </div>

          <div ref={addFade} className="relative flex flex-col justify-between gap-10 p-8 sm:p-11">
            <div>
              <AIBadge label="AI media planner" />
              <h1 className="mt-5 text-[36px] leading-[1.08] font-light tracking-[-0.035em] text-[#3d3d3d] sm:text-[46px]">
                Plan local advertising with AI that knows your market
              </h1>
            </div>
            <p className="max-w-md text-[14.5px] leading-relaxed text-ink-3">
              Tell ReachIt AI who you want to reach. It analyzes every publication in your area and decides where, how, and how much to advertise — with the
              reasoning shown.
            </p>
          </div>

          <div ref={addFade} className="relative flex min-h-[300px] items-center justify-center p-8 lg:pl-14">
            <div className="glass w-full max-w-[400px] rounded-2xl p-4">
              <div className="flex items-center justify-between text-[13px]">
                <span className="flex items-center gap-2 font-medium">
                  <Sparkles size={14} /> AI analysis
                </span>
                <span className="font-mono text-[12px] text-white/80">{pubs} pubs</span>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-white text-[#2f6b3c]">
                  <Radar size={11} strokeWidth={2.4} />
                </span>
                <div className="relative h-[2px] flex-1 overflow-hidden rounded bg-white/30">
                  <div className="scan absolute inset-y-0 w-1/3 bg-white" />
                </div>
                <span className="font-mono text-[11px] text-white/85">{markets} markets</span>
              </div>
              <div className="mt-4 space-y-1.5 font-mono text-[11.5px]">
                {[
                  ["Monsey View", "match 99"],
                  ["WeeklyLink", "match 93"],
                  ["Ramapo Shopper", "match 84"],
                ].map(([n, v]) => (
                  <div key={n} className="flex justify-between rounded-lg bg-white/10 px-3 py-1.5">
                    <span className="font-sans text-[12.5px]">{n}</span>
                    <span className="text-white/85">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div ref={spacer} aria-hidden />
    </>
  );
}
