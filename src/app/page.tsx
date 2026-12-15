import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, FileCheck2, MessageSquareText, MoreHorizontal, Send, ShieldCheck, Sparkles } from "lucide-react";
import { Reveal } from "@/components/Motion";

/* Every number on this page is illustrative demo data, not a customer result. */

function Brand({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2">
      <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="7" fill={light ? "#ffffff" : "#F2F2F0"} />
        <path d="M12 7.5 21.5 16 12 24.5" fill="none" stroke="#2A2724" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className={`text-[15px] font-semibold tracking-[-0.02em] ${light ? "text-white" : ""}`}>
        ReachIt<span className={light ? "text-white/60" : "text-ink-3"}>.io</span>
      </span>
    </Link>
  );
}

function Chip({ children, mono = false, className = "" }: { children: React.ReactNode; mono?: boolean; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border border-black/10 bg-white/70 px-2.5 py-1 text-[12px] text-ink-2 ${
        mono ? "font-mono uppercase tracking-[0.14em]" : ""
      } ${className}`}
    >
      {children}
    </span>
  );
}

function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-black/[0.06] bg-[#f7f6f3]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-6">
        <Brand />
        <nav className="hidden items-center gap-8 text-[13.5px] text-ink-2 md:flex">
          <a href="#what" className="hover:text-ink">What it does</a>
          <a href="#why" className="hover:text-ink">Why ReachIt</a>
          <a href="#how" className="hover:text-ink">How it works</a>
          <Link href="/publications" className="hover:text-ink">Publications</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/planner" className="hidden rounded-full px-4 py-2 text-[13.5px] text-ink-2 hover:text-ink sm:block">Open workspace</Link>
          <Link href="/planner/new" className="group inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-brand-hover">
            Start a plan <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}

/* ─── Hero ─────────────────────────────────────────────────────────────── */

const PLAN_ROWS = [
  { name: "Rockland County Courier", fmt: "Half page · 4×", score: 94, share: 38, color: "#3f6146" },
  { name: "Valley Family Monthly", fmt: "Full page · 2×", score: 88, share: 27, color: "#d77a45" },
  { name: "Ramapo Shopper", fmt: "Quarter page · 6×", score: 81, share: 21, color: "#7d9bb3" },
  { name: "Rockland Home & Garden", fmt: "Newsletter banner · 3×", score: 74, share: 14, color: "#c9b9a5" },
];

function PlanCard() {
  return (
    <div className="w-[min(560px,86vw)] rounded-2xl bg-white p-5 text-left shadow-[0_30px_80px_-30px_rgba(20,20,20,.45)] ring-1 ring-black/5 sm:p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[12px] text-ink-3">Media plan</p>
          <p className="text-[15px] font-medium">Spring open house · Rockland families</p>
        </div>
        <MoreHorizontal size={18} className="text-ink-3" />
      </div>
      <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-1">
        <span className="text-[40px] leading-none font-light tracking-[-0.03em] tnum">$4,800</span>
        <span className="mb-1 inline-flex items-center gap-1 text-[12.5px] text-ink-2">
          <ArrowUpRight size={13} className="text-good" /> 4 publications · 15 insertions
        </span>
      </div>
      <div className="mt-4 flex h-2.5 gap-[3px] overflow-hidden rounded-full">
        {PLAN_ROWS.map((r, i) => (
          <div key={r.name} className="grow-x h-full rounded-[2px]" style={{ width: `${r.share}%`, background: r.color, "--d": `${400 + i * 120}ms` } as React.CSSProperties} />
        ))}
      </div>
      <ul className="mt-5 divide-y divide-black/[0.06]">
        {PLAN_ROWS.map((r) => (
          <li key={r.name} className="flex items-center gap-3 py-2.5">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: r.color }} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px]">{r.name}</p>
              <p className="text-[11.5px] text-ink-3">{r.fmt}</p>
            </div>
            <span className="hidden rounded-full bg-black/[0.04] px-2 py-0.5 text-[11.5px] text-ink-2 tnum sm:inline">{r.score} match</span>
            <span className="w-10 text-right text-[13px] tnum">{r.share}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Hero() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 pt-20 sm:pt-28">
      <div className="mx-auto max-w-[1100px] text-center">
        <div className="rise" style={{ "--d": "0ms" } as React.CSSProperties}>
          <Chip>
            <Sparkles size={12} className="mr-1.5" /> Local media planning, made simple
          </Chip>
        </div>
        <h1 className="rise mt-6 text-[44px] leading-[1.02] font-light tracking-[-0.045em] sm:text-[64px] lg:text-[76px]" style={{ "--d": "80ms" } as React.CSSProperties}>
          Tell us who you want to reach.
          <span className="font-serif-display mt-1 block text-[46px] italic tracking-[-0.02em] text-ink-3 sm:text-[70px] lg:text-[82px]">
            We&rsquo;ll find where, how &amp; how much.
          </span>
        </h1>
        <p className="rise mx-auto mt-6 max-w-[560px] text-[16px] leading-relaxed text-ink-2" style={{ "--d": "160ms" } as React.CSSProperties}>
          ReachIt turns a plain-language description of your audience into a ready-to-approve plan across local newspapers,
          magazines and newsletters&mdash;then carries your ads all the way to print.
        </p>
        <div className="rise mt-8 flex flex-wrap items-center justify-center gap-3" style={{ "--d": "240ms" } as React.CSSProperties}>
          <Link href="/planner/new" className="group inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-[14.5px] font-medium text-white transition-colors hover:bg-brand-hover">
            Start a media plan <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          <a href="#how" className="rounded-full border border-black/10 bg-white px-6 py-3 text-[14.5px] text-ink transition-colors hover:border-black/20">
            See how it works
          </a>
        </div>
      </div>

      <div className="rise relative mt-16 sm:mt-20" style={{ "--d": "320ms" } as React.CSSProperties}>
        <div className="lp-hero grain relative flex min-h-[520px] items-center justify-center overflow-hidden rounded-[28px] px-4 py-16 sm:min-h-[600px]">
          <div className="relative z-10">
            <PlanCard />
            <div className="glass absolute -top-6 -left-4 hidden items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] sm:flex lg:-left-24">
              <Sparkles size={13} /> Matched 4 of 14 publications
            </div>
            <div className="absolute -right-4 -bottom-5 hidden items-center gap-2 rounded-full bg-[#141414] px-3.5 py-1.5 text-[12.5px] text-white shadow-lg sm:flex lg:-right-20">
              <ShieldCheck size={13} className="text-[#9fd3a8]" /> Specs checked before submit
            </div>
          </div>
          <span className="absolute right-5 bottom-4 z-10 font-mono text-[10.5px] tracking-[0.12em] text-white/70 uppercase">Sample plan</span>
        </div>
      </div>
    </section>
  );
}

/* ─── Value prop: three grainy tiles ──────────────────────────────────── */

function ScoreWidget() {
  const parts = [
    { label: "Geography", w: 42, c: "#4f6f45" },
    { label: "Audience", w: 33, c: "#d9864f" },
    { label: "Category", w: 15, c: "#b9a68d" },
    { label: "Frequency", w: 10, c: "#d8d3ca" },
  ];
  return (
    <div className="w-[82%] rounded-2xl bg-white p-4 text-ink shadow-[0_20px_50px_-20px_rgba(0,0,0,.5)]">
      <div className="flex items-center justify-between">
        <p className="text-[12.5px]">Match score</p>
        <MoreHorizontal size={14} className="text-ink-3" />
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <span className="text-[34px] leading-none font-light tracking-[-0.03em]">94</span>
        <span className="text-[11px] text-ink-2">
          <ArrowUpRight size={11} className="inline text-good" /> core distribution in your towns
        </span>
      </div>
      <div className="mt-3 flex h-3 gap-[2px]">
        {parts.map((p) => (
          <div key={p.label} className="h-full" style={{ width: `${p.w}%`, background: `repeating-linear-gradient(90deg, ${p.c} 0 2px, transparent 2px 4px)` }} />
        ))}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[10.5px] text-ink-2">
        {parts.map((p) => (
          <span key={p.label} className="inline-flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: p.c }} />
            {p.label} {p.w}%
          </span>
        ))}
      </div>
    </div>
  );
}

function AllocationWidget() {
  const bars = [
    { l: "Shopper", h: 22, k: "amber" },
    { l: "Courier", h: 86, k: "hi" },
    { l: "Family", h: 54, k: "" },
    { l: "Home", h: 34, k: "" },
  ];
  return (
    <div className="w-[78%]">
      <div className="overflow-hidden rounded-2xl bg-[#171717] text-white shadow-[0_24px_60px_-20px_rgba(0,0,0,.6)]">
        <div className="flex items-center justify-between px-4 pt-3.5">
          <p className="text-[12.5px]">Budget split</p>
          <p className="text-[10.5px] text-white/40">$4,800</p>
        </div>
        <div className="relative mt-6 h-[150px] px-2">
          <div className="absolute inset-x-0 top-[14%] border-t border-dashed border-[#d68250]/70" />
          <div className="flex h-full items-end gap-2">
            {bars.map((b) => (
              <div key={b.l} className="relative flex h-full flex-1 flex-col justify-end">
                {b.k === "hi" && (
                  <span className="relative z-10 mx-auto mb-1.5 rounded-md bg-[#6f9468] px-2 py-0.5 text-[10.5px] whitespace-nowrap">$1,824</span>
                )}
                <div
                  className={`w-full rounded-t-md ${b.k === "hi" ? "lp-hatch-green" : b.k === "amber" ? "lp-hatch-amber" : "lp-hatch bg-white/[0.04]"}`}
                  style={{ height: `${b.h}%` }}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="flex border-t border-white/10 px-2 py-2.5 text-[12px]">
          {bars.map((b) => (
            <span key={b.l} className={`flex-1 text-center ${b.k === "hi" ? "text-white" : "text-white/35"}`}>
              {b.l}
            </span>
          ))}
        </div>
      </div>
      <p className="mt-4 text-center text-[13px] text-white/90">38% to your strongest match</p>
    </div>
  );
}

function MastheadWidget() {
  const pubs = [
    { i: "RS", bg: "#e8dccb", fg: "#3b2a1a" },
    { i: "VF", bg: "#f3c7a6", fg: "#5a2a10" },
    { i: "RC", bg: "#ffffff", fg: "#1d2e20", hi: true },
    { i: "HG", bg: "#c6d6c0", fg: "#1d2e20" },
  ];
  return (
    <div className="flex flex-col items-center">
      <span className="relative mb-3 rounded-md bg-white px-2 py-1 text-[10.5px] text-ink shadow">
        Rockland County Courier
        <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 bg-white" />
      </span>
      <div className="flex">
        {pubs.map((p, idx) => (
          <span
            key={p.i}
            className={`font-serif-display grid h-[62px] w-[62px] place-items-center rounded-full text-[24px] ring-[3px] ring-white/90 sm:h-[70px] sm:w-[70px] ${idx ? "-ml-3" : ""} ${p.hi ? "z-10 scale-110 shadow-xl" : ""}`}
            style={{ background: p.bg, color: p.fg }}
          >
            {p.i}
          </span>
        ))}
      </div>
      <div className="mt-6 flex items-center gap-2 rounded-full bg-black/25 px-3 py-1.5 text-[11.5px] text-white backdrop-blur">
        <Check size={12} /> Received · Confirmed · Published
      </div>
    </div>
  );
}

const TILES = [
  { bg: "lp-ember", w: <ScoreWidget />, t: "Plans built on fit, not guesswork", d: "Every publication gets a 0–100 score for geography, audience, category and frequency—so you can see exactly why it made the cut." },
  { bg: "lp-dusk", w: <AllocationWidget />, t: "A budget that knows where to go", d: "Spend is split by match strength, then each share buys the ad size and frequency mix that best serves your goal." },
  { bg: "lp-moss", w: <MastheadWidget />, t: "Every paper, one place to track", d: "Upload once, submit to every publication, and follow each one from Submitted through Published." },
];

function ValueProp() {
  return (
    <section id="what" className="mx-auto max-w-[1200px] scroll-mt-20 px-6 pt-32 sm:pt-40">
      <Reveal>
        <Chip mono>What it does</Chip>
        <div className="mt-6 grid gap-8 border-t border-black/[0.08] pt-8 md:grid-cols-[1.4fr_1fr]">
          <h2 className="text-[36px] leading-[1.06] font-light tracking-[-0.04em] sm:text-[52px]">
            Structure and clarity across every local ad you place
          </h2>
          <p className="max-w-[400px] text-[15.5px] leading-relaxed text-ink-3 md:justify-self-end">
            ReachIt replaces rate-card PDFs, phone tag and spreadsheets with one connected system built for local print and
            newsletter advertising.
          </p>
        </div>
      </Reveal>
      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {TILES.map((tile, i) => (
          <Reveal key={tile.t} delay={i * 90}>
            <div className={`${tile.bg} grain relative flex aspect-[3/4] items-center justify-center overflow-hidden`}>
              <div className="relative z-10 flex w-full justify-center">{tile.w}</div>
            </div>
            <h3 className="mt-4 text-[17px] tracking-[-0.01em]">{tile.t}</h3>
            <p className="mt-1 max-w-[340px] text-[13.5px] leading-relaxed text-ink-3">{tile.d}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ─── Comparison ──────────────────────────────────────────────────────── */

function Marquee({ items, tone }: { items: string[]; tone: "dark" | "warm" }) {
  const cls = tone === "dark" ? "bg-white/[0.12] text-white/75" : "bg-white/25 text-white";
  return (
    <div className="lp-marquee-mask overflow-hidden">
      <div className="lp-marquee flex gap-2">
        {[...items, ...items].map((t, i) => (
          <span key={i} aria-hidden={i >= items.length} className={`rounded-md px-3 py-1.5 text-[12.5px] whitespace-nowrap backdrop-blur ${cls}`}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function Why() {
  return (
    <section id="why" className="mx-auto max-w-[1200px] scroll-mt-20 px-6 pt-32 sm:pt-40">
      <Reveal className="text-center">
        <span className="inline-flex rounded-md bg-[#ece7df] px-2.5 py-1 text-[12px] text-ink-2">Why ReachIt</span>
        <h2 className="font-serif-display mt-5 text-[46px] leading-[1.02] sm:text-[68px]">
          Not your <span className="text-[#a89c8c] italic">typical</span> ad buy.
        </h2>
        <p className="mx-auto mt-4 max-w-[480px] text-[15.5px] leading-relaxed text-ink-3">
          Skip the cold calls and mystery rate cards. Get a plan you understand and ads that actually run.
        </p>
      </Reveal>
      <div className="mt-12 grid gap-4 md:grid-cols-2">
        <Reveal>
          <div className="lp-night grain relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-[26px] py-5 sm:aspect-[16/11]">
            <div className="relative z-10">
              <Marquee tone="dark" items={["Calling every paper", "Rate cards in PDFs", "Guessing at reach", "Missed deadlines", "Wrong file specs"]} />
            </div>
            <p className="relative z-10 text-center text-[44px] tracking-[-0.03em] text-white sm:text-[58px]">The old way</p>
            <p className="relative z-10 mx-auto max-w-[400px] px-6 text-center text-[13.5px] leading-relaxed text-white/75">
              Weeks of emails to learn prices, a gut feeling about who reads what, and no idea whether your ad made it to print.
            </p>
          </div>
        </Reveal>
        <Reveal delay={90}>
          <div className="lp-flame grain relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-[26px] py-5 sm:aspect-[16/11]">
            <div className="relative z-10">
              <Marquee tone="warm" items={["One plan, every paper", "Clear reasons", "Specs checked for you", "Tracked to publish", "Plain-language setup"]} />
            </div>
            <p className="font-serif-display relative z-10 text-center text-[52px] text-white sm:text-[68px]">ReachIt</p>
            <p className="relative z-10 mx-auto max-w-[400px] px-6 text-center text-[13.5px] leading-relaxed text-white/90">
              Describe your audience in a sentence, approve a plan in minutes, and watch every placement move to published.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─── How it works: fanned cards ──────────────────────────────────────── */

const STEPS = [
  { n: "01", t: "Describe", d: "Say who you want to reach—or what you want to spend—in plain words.", Icon: MessageSquareText, bg: "lp-pastel-1", o1: "#f4effe", o2: "#a08ff0", r: -9, y: 30 },
  { n: "02", t: "Review", d: "Get a scored plan with reasons for every pick and every pass.", Icon: Sparkles, bg: "lp-pastel-2", o1: "#efe9ff", o2: "#8c78ea", r: -4, y: 6 },
  { n: "03", t: "Approve", d: "Tweak sizes and frequency, compare scenarios, then lock it in.", Icon: Check, bg: "lp-pastel-3", o1: "#fff1f8", o2: "#c89be6", r: 0, y: 0 },
  { n: "04", t: "Upload", d: "Drop your ad once. We preflight it against each paper's specs.", Icon: FileCheck2, bg: "lp-pastel-4", o1: "#f0f2ff", o2: "#8f8ff0", r: 4, y: 6 },
  { n: "05", t: "Track", d: "Submitted, sent, received, confirmed, published—one view.", Icon: Send, bg: "lp-pastel-5", o1: "#eee8ff", o2: "#7a66e2", r: 9, y: 30 },
];

function How() {
  return (
    <section id="how" className="mx-auto max-w-[1200px] scroll-mt-20 px-6 pt-32 sm:pt-40">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-[36px] leading-[1.06] font-semibold tracking-[-0.035em] sm:text-[44px]">From idea to in print.</h2>
            <p className="mt-3 max-w-[460px] text-[15.5px] leading-relaxed text-ink-3">
              Five steps, one workspace. Hover a card to see what happens at each stage.
            </p>
          </div>
          <Link href="/planner/new" className="group inline-flex items-center gap-1.5 text-[14px] text-[#6b5bd6] hover:text-[#4f3fc0]">
            Start your first plan <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </Reveal>
      <Reveal delay={100}>
        <div className="-mx-6 mt-14 flex snap-x gap-4 overflow-x-auto px-6 pt-6 pb-16 lg:mx-0 lg:justify-center lg:gap-0 lg:overflow-visible lg:px-0">
          {STEPS.map((s, i) => (
            <div
              key={s.n}
              tabIndex={0}
              className={`lp-fan ${s.bg} relative w-[240px] shrink-0 snap-center rounded-[22px] p-5 ring-1 ring-white/70 shadow-[0_18px_40px_-22px_rgba(60,40,120,.35)] outline-none lg:w-[236px] ${i ? "lg:-ml-10" : ""}`}
              style={{ "--r": `${s.r}deg`, "--y": `${s.y}px`, zIndex: 10 - Math.abs(2 - i) } as React.CSSProperties}
            >
              <div className="flex h-[150px] items-center justify-center">
                <div className="lp-orb relative grid h-[92px] w-[92px] place-items-center" style={{ "--o1": s.o1, "--o2": s.o2 } as React.CSSProperties}>
                  <s.Icon size={30} strokeWidth={1.8} className="text-white drop-shadow" />
                </div>
              </div>
              <p className="font-mono text-[11px] tracking-[0.14em] text-[#6b5bd6]/70">{s.n}</p>
              <h3 className="mt-1 text-[20px] font-medium tracking-[-0.02em] text-[#1d1838]">{s.t}</h3>
              <p className="mt-2 text-[13px] leading-relaxed text-[#4a4466]">{s.d}</p>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/* ─── Closing CTA + footer ────────────────────────────────────────────── */

function Closing() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 pt-24 pb-10 sm:pt-28">
      <Reveal>
        <div className="lp-moss grain grain-strong relative overflow-hidden rounded-[28px] px-6 py-20 text-center sm:py-28">
          <div className="relative z-10">
            <h2 className="font-serif-display mx-auto max-w-[920px] text-[46px] leading-[1.02] text-white sm:text-[72px]">
              Reach the right readers, <span className="italic text-white/65">this week.</span>
            </h2>
            <p className="mx-auto mt-5 max-w-[440px] text-[15.5px] leading-relaxed text-white/75">
              Start with a budget or start with an audience. Your first plan takes a couple of minutes.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/planner/new" className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[14.5px] font-medium text-ink transition-transform hover:-translate-y-0.5">
                Start a media plan <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link href="/publications" className="glass rounded-full px-6 py-3 text-[14.5px]">
                Browse publications
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
      <footer className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-black/[0.08] pt-6 text-[12.5px] text-ink-3 sm:flex-row sm:items-center">
        <Brand />
        <p>Demo workspace · publication profiles, rates and plans shown are sample data.</p>
      </footer>
    </section>
  );
}

export default function Home() {
  return (
    <div className="lp min-h-screen overflow-x-clip">
      <Nav />
      <Hero />
      <ValueProp />
      <Why />
      <How />
      <Closing />
    </div>
  );
}
