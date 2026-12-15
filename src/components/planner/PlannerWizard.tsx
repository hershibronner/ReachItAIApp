"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Sparkles, Loader2 } from "lucide-react";
import type { ChannelPref, Focus, Objective, PlanInputs, PlanMode, Settings } from "@/lib/types";
import { AUDIENCES, CATEGORIES, CHANNEL_OPTIONS, FOCUS_OPTIONS, MARKETS, OBJECTIVES, REGIONS, categoryById, marketName } from "@/lib/taxonomy";
import { parseAudience, type ParsedAudience } from "@/lib/parse";
import { scoreAll } from "@/lib/engine";
import { Analyzing } from "./Analyzing";
import { AIBadge } from "@/components/Aurora";
import { usd } from "@/lib/format";
import { Button, Card, Input, Label, Select, cx } from "@/components/ui";

// ─── Small controls ─────────────────────────────────────────────────────────

export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cx(
        "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-[13.5px] transition-all duration-200",
        on ? "border-ink bg-ink font-medium text-white" : "border-line-strong bg-surface text-ink-2 hover:border-ink-4 hover:text-ink"
      )}
    >
      {on && <Check size={13} strokeWidth={2.4} />}
      {children}
    </button>
  );
}

export function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { id: T; name: string }[] }) {
  return (
    <div className="inline-flex rounded-lg border border-line bg-subtle p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          className={cx("h-7.5 rounded-md px-3 text-[13px] transition-colors", value === o.id ? "bg-surface font-medium text-ink shadow-card" : "text-ink-2 hover:text-ink")}
        >
          {o.name}
        </button>
      ))}
    </div>
  );
}

export function RadioCards<T extends string>({ value, onChange, options, cols = 2 }: { value: T; onChange: (v: T) => void; options: { id: T; name: string; description: string }[]; cols?: number }) {
  return (
    <div className={cx("grid grid-cols-1 gap-2", cols === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
      {options.map((o) => {
        const on = value === o.id;
        return (
          <button
            key={o.id}
            type="button"
            onClick={() => onChange(o.id)}
            className={cx(
              "rounded-xl border px-4 py-3.5 text-left transition-all duration-200",
              on ? "border-ink bg-white ring-1 ring-ink" : "border-line-strong bg-surface hover:border-ink-4"
            )}
          >
            <div className="text-[13.5px] font-medium">{o.name}</div>
            <div className="mt-0.5 text-[12.5px] text-ink-3">{o.description}</div>
          </button>
        );
      })}
    </div>
  );
}

export function MarketPicker({ value, onChange, suggested = [] }: { value: string[]; onChange: (v: string[]) => void; suggested?: string[] }) {
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  return (
    <div className="space-y-5">
      {REGIONS.map((r) => {
        const ms = MARKETS.filter((m) => m.region === r.id);
        const all = ms.every((m) => value.includes(m.id));
        return (
          <div key={r.id}>
            <div className="mb-2 flex items-center justify-between">
              <div className="text-[12px] font-medium tracking-wide text-ink-3 uppercase">{r.name}</div>
              <button
                type="button"
                className="text-[12px] text-ink-3 hover:text-ink"
                onClick={() => onChange(all ? value.filter((v) => !ms.some((m) => m.id === v)) : [...new Set([...value, ...ms.map((m) => m.id)])])}
              >
                {all ? "Clear" : "Select all"}
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {ms.map((m) => (
                <Chip key={m.id} on={value.includes(m.id)} onClick={() => toggle(m.id)}>
                  {m.name}
                  {suggested.includes(m.id) && !value.includes(m.id) && <span className="text-[11px] text-accent">nearby</span>}
                </Chip>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AudiencePicker({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  return (
    <div className="flex flex-wrap gap-1.5">
      {AUDIENCES.map((a) => (
        <Chip key={a.id} on={value.includes(a.id)} onClick={() => toggle(a.id)}>
          {a.name}
        </Chip>
      ))}
    </div>
  );
}

function AgeRange({ min, max, setMin, setMax }: { min: string; max: string; setMin: (v: string) => void; setMax: (v: string) => void }) {
  return (
    <div>
      <Label hint="optional">Age range</Label>
      <div className="flex items-center gap-2">
        <Input inputMode="numeric" placeholder="30" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, "").slice(0, 2))} className="w-20" aria-label="Minimum age" />
        <span className="text-ink-3">to</span>
        <Input inputMode="numeric" placeholder="65" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, "").slice(0, 2))} className="w-20" aria-label="Maximum age" />
      </div>
      <p className="mt-1.5 text-[12px] text-ink-3">Recorded on your plan. Not used for matching yet — publications haven&apos;t provided verified age data.</p>
    </div>
  );
}

// ─── Wizard ─────────────────────────────────────────────────────────────────

const EXAMPLES = [
  "Orthodox Jewish homeowners in Monsey, Airmont, Spring Valley and surrounding communities.",
  "Young couples and families in Lakewood looking to buy their first home.",
  "Parents of young children in Rockland County, ages 28–45.",
];

type StepId = "business" | "where" | "who" | "goal" | "describe" | "confirm";

export function PlannerWizard({ mode, settings }: { mode: PlanMode; settings: Settings }) {
  const router = useRouter();
  const steps: { id: StepId; title: string }[] =
    mode === "budget"
      ? [
          { id: "business", title: "Your business" },
          { id: "where", title: "Where" },
          { id: "who", title: "Who" },
          { id: "goal", title: "Goal & budget" },
        ]
      : [
          { id: "describe", title: "Your audience" },
          { id: "confirm", title: "Confirm targeting" },
          { id: "goal", title: "Goal" },
        ];

  const [step, setStepRaw] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const setStep = (n: number) => {
    setDir(n > step ? 1 : -1);
    setStepRaw(n);
  };
  const [businessName, setBusinessName] = useState(settings.businessName);
  const [category, setCategory] = useState(settings.category);
  const [markets, setMarkets] = useState<string[]>(mode === "budget" ? settings.defaultMarkets : []);
  const [audiences, setAudiences] = useState<string[]>([]);
  const [ageMin, setAgeMin] = useState("");
  const [ageMax, setAgeMax] = useState("");
  const [description, setDescription] = useState("");
  const [parsed, setParsed] = useState<ParsedAudience | null>(null);
  const [objective, setObjective] = useState<Objective>("leads");
  const [channel, setChannel] = useState<ChannelPref>("both");
  const [focus, setFocus] = useState<Focus>("balanced");
  const [duration, setDuration] = useState(3);
  const [budget, setBudget] = useState("");
  const [period, setPeriod] = useState<"month" | "total">("month");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const current = steps[step].id;
  const budgetNum = Number(budget.replace(/[^\d.]/g, "")) || 0;
  const monthly = period === "month" ? budgetNum : budgetNum / duration;

  const inputs: PlanInputs = useMemo(
    () => ({
      mode,
      businessName: businessName.trim() || undefined,
      category,
      markets,
      audiences,
      ageRange: ageMin && ageMax ? [Number(ageMin), Number(ageMax)] : null,
      audienceDescription: description.trim() || undefined,
      objective,
      channel,
      focus,
      durationMonths: duration,
      monthlyBudget: mode === "budget" ? Math.round(monthly) : null,
    }),
    [mode, businessName, category, markets, audiences, ageMin, ageMax, description, objective, channel, focus, duration, monthly]
  );

  const matchCount = useMemo(() => (category && markets.length ? scoreAll(inputs).filter((s) => s.eligible).length : null), [inputs, category, markets.length]);

  const canContinue = (() => {
    switch (current) {
      case "business":
        return !!category;
      case "where":
        return markets.length > 0;
      case "who":
        return audiences.length > 0;
      case "describe":
        return description.trim().length >= 8;
      case "confirm":
        return markets.length > 0 && audiences.length > 0 && !!category;
      case "goal":
        return mode === "audience" || monthly >= 100;
    }
  })();

  function next() {
    setError(null);
    if (current === "describe") {
      const p = parseAudience(description);
      setParsed(p);
      setMarkets(p.markets);
      setAudiences(p.audiences);
      if (p.category && !category) setCategory(p.category);
      if (p.ageRange) {
        setAgeMin(String(p.ageRange[0]));
        setAgeMax(String(p.ageRange[1]));
      }
    }
    if (current === "business" && !audiences.length) {
      setAudiences(categoryById(category)?.suggestedAudiences ?? []);
    }
    if (step < steps.length - 1) setStep(step + 1);
    else generate();
  }

  async function generate() {
    setBusy(true);
    setError(null);
    try {
      const minDelay = new Promise((r) => setTimeout(r, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1100));
      const res = await fetch("/api/plans", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ inputs }) });
      const data = await res.json();
      if (res.ok) await minDelay;
      if (!res.ok) throw new Error(data.error ?? "Couldn't create the plan.");
      router.push(`/planner/${data.id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  const isLast = step === steps.length - 1;

  if (busy) return <Analyzing inputs={inputs} />;

  return (
    <div className="mx-auto w-full max-w-[720px] px-5 py-8 sm:py-12">
      <div className="mb-8 flex items-center justify-between">
        <Link href="/planner" className="inline-flex items-center gap-1.5 text-[13px] text-ink-3 hover:text-ink">
          <ArrowLeft size={14} /> Media Planner
        </Link>
        <span className="flex items-center gap-2 text-[12.5px] text-ink-3"><AIBadge label="AI planner" />{mode === "budget" ? "I have a budget" : "I know who I want to reach"}</span>
      </div>

      <ol className="mb-8 flex gap-1.5" aria-label="Progress">
        {steps.map((s, i) => (
          <li key={s.id} className="flex-1">
            <div className="h-1 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-accent transition-transform duration-500 ease-out" style={{ transform: `scaleX(${i <= step ? 1 : 0})`, transformOrigin: "left" }} />
            </div>
            <div className={cx("mt-2 hidden text-[12px] sm:block", i === step ? "font-medium text-ink" : "text-ink-3")}>{s.title}</div>
          </li>
        ))}
      </ol>

      <div key={current} className={dir === 1 ? "slide-right" : "slide-left"}>
        {current === "business" && (
          <section>
            <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.025em] sm:text-[28px]">What kind of business are you advertising?</h1>
            <p className="mt-1.5 text-[14px] text-ink-2">This tells us which publications your customers read and which ad formats tend to work.</p>
            <div className="mt-7 space-y-6">
              <div>
                <Label hint="optional">Business name</Label>
                <Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="e.g. Rockland Home Renovations" />
              </div>
              <div>
                <Label>Category</Label>
                <div className="flex flex-wrap gap-1.5">
                  {CATEGORIES.map((c) => (
                    <Chip key={c.id} on={category === c.id} onClick={() => setCategory(c.id)}>
                      {c.name}
                    </Chip>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {current === "where" && (
          <section>
            <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.025em] sm:text-[28px]">Where are your customers?</h1>
            <p className="mt-1.5 text-[14px] text-ink-2">Pick the communities you want to reach. We&apos;ll only recommend publications that distribute there.</p>
            <div className="mt-7">
              <MarketPicker value={markets} onChange={setMarkets} />
            </div>
          </section>
        )}

        {current === "who" && (
          <section>
            <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.025em] sm:text-[28px]">Who are you trying to reach?</h1>
            <p className="mt-1.5 text-[14px] text-ink-2">
              We pre-selected typical customers for {categoryById(category)?.name.toLowerCase() ?? "your category"}. Adjust as needed.
            </p>
            <div className="mt-7 space-y-7">
              <AudiencePicker value={audiences} onChange={setAudiences} />
              <AgeRange min={ageMin} max={ageMax} setMin={setAgeMin} setMax={setAgeMax} />
            </div>
          </section>
        )}

        {current === "describe" && (
          <section>
            <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.025em] sm:text-[28px]">Describe who you want to reach</h1>
            <p className="mt-1.5 text-[14px] text-ink-2">In your own words — who they are and where they live. You&apos;ll confirm what we understood next.</p>
            <textarea
              autoFocus
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="e.g. Orthodox Jewish homeowners in Monsey, Airmont and Spring Valley"
              className="mt-6 w-full resize-none rounded-xl border border-line-strong bg-surface px-3.5 py-3 text-[15px] leading-relaxed placeholder:text-ink-4 focus:border-ink focus:ring-3 focus:ring-black/5 focus:outline-none"
            />
            <div className="mt-4">
              <div className="mb-2 text-[12px] text-ink-3">Try an example</div>
              <div className="flex flex-col gap-1.5">
                {EXAMPLES.map((e) => (
                  <button key={e} type="button" onClick={() => setDescription(e)} className="rounded-md px-2.5 py-1.5 text-left text-[13px] text-ink-2 hover:bg-black/[0.04] hover:text-ink">
                    “{e}”
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}

        {current === "confirm" && (
          <section>
            <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.025em] sm:text-[28px]">Here&apos;s what ReachIt AI understood</h1>
            <p className="mt-1.5 text-[14px] text-ink-2">Check and adjust before we build your plan.</p>
            <Card className="mt-5 bg-subtle/50 px-4 py-3 text-[13.5px] text-ink-2 italic">“{description.trim()}”</Card>
            <div className="mt-7 space-y-8">
              <div>
                <Label>What are you advertising?</Label>
                <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="">Choose a category…</option>
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
                {parsed?.category && parsed.category === category && <p className="mt-1.5 text-[12px] text-ink-3">Detected from your description.</p>}
              </div>
              <div>
                <Label hint={markets.length ? `${markets.length} selected` : undefined}>Communities</Label>
                {parsed && !parsed.markets.length && <p className="mb-3 text-[12.5px] text-warning">We couldn&apos;t find a location in your description — pick the communities below.</p>}
                {parsed && parsed.nearby.length > 0 && (
                  <div className="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-line bg-surface px-3 py-2 text-[12.5px] text-ink-2">
                    You mentioned surrounding communities.
                    <button type="button" className="font-medium text-accent hover:underline" onClick={() => setMarkets([...new Set([...markets, ...parsed.nearby])])}>
                      Add {parsed.nearby.length} nearby: {parsed.nearby.slice(0, 3).map(marketName).join(", ")}
                      {parsed.nearby.length > 3 ? "…" : ""}
                    </button>
                  </div>
                )}
                <MarketPicker value={markets} onChange={setMarkets} suggested={parsed?.nearby} />
              </div>
              <div>
                <Label>Audience</Label>
                {parsed && !parsed.audiences.length && <p className="mb-3 text-[12.5px] text-warning">Pick at least one audience group.</p>}
                <AudiencePicker value={audiences} onChange={setAudiences} />
              </div>
              <AgeRange min={ageMin} max={ageMax} setMin={setAgeMin} setMax={setAgeMax} />
            </div>
          </section>
        )}

        {current === "goal" && (
          <section>
            <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.025em] sm:text-[28px]">{mode === "budget" ? "What's your goal and budget?" : "What's the goal of this campaign?"}</h1>
            <p className="mt-1.5 text-[14px] text-ink-2">
              {mode === "budget" ? "Your goal decides whether we favor bigger ads or more frequent ones." : "We'll propose a budget based on your goal. You can adjust it on the next screen."}
            </p>
            <div className="mt-7 space-y-8">
              <div>
                <Label>Goal</Label>
                <RadioCards value={objective} onChange={setObjective} options={OBJECTIVES} />
              </div>
              {mode === "budget" && (
                <div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="budget">Budget</Label>
                    <Segmented value={period} onChange={setPeriod} options={[{ id: "month", name: "Per month" }, { id: "total", name: "Total" }]} />
                  </div>
                  <div className="relative mt-2">
                    <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[18px] text-ink-3">$</span>
                    <input
                      id="budget"
                      inputMode="numeric"
                      value={budget}
                      onChange={(e) => {
                        const d = e.target.value.replace(/\D/g, "").slice(0, 7);
                        setBudget(d ? Number(d).toLocaleString("en-US") : "");
                      }}
                      placeholder="5,000"
                      className="tnum h-12 w-full rounded-xl border border-line-strong bg-surface pr-3 pl-8 text-[20px] font-medium placeholder:text-ink-4 focus:border-ink focus:ring-3 focus:ring-black/5 focus:outline-none"
                    />
                  </div>
                  {budgetNum > 0 && (
                    <p className="tnum mt-1.5 text-[12.5px] text-ink-3">
                      {period === "month" ? `${usd(budgetNum * duration)} over ${duration} months` : `${usd(monthly)} per month over ${duration} months`}
                    </p>
                  )}
                </div>
              )}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <Label>Campaign length</Label>
                  <Select value={duration} onChange={(e) => setDuration(Number(e.target.value))}>
                    {[1, 2, 3, 4, 6, 9, 12].map((m) => (
                      <option key={m} value={m}>
                        {m} month{m > 1 ? "s" : ""}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label>Media</Label>
                  <Segmented value={channel} onChange={setChannel} options={CHANNEL_OPTIONS} />
                </div>
              </div>
              <div>
                <Label>How many publications?</Label>
                <RadioCards value={focus} onChange={setFocus} options={FOCUS_OPTIONS} cols={3} />
              </div>
            </div>
          </section>
        )}
      </div>

      {error && <p className="mt-6 rounded-md bg-critical-soft px-3 py-2 text-[13px] text-critical">{error}</p>}

      <div className="mt-10 flex items-center justify-between border-t border-line pt-5">
        <Button variant="ghost" onClick={() => (step ? setStep(step - 1) : router.push("/planner"))} disabled={busy}>
          <ArrowLeft size={14} /> Back
        </Button>
        <div className="flex items-center gap-4">
          {matchCount !== null && (current === "goal" || current === "who" || current === "confirm") && (
            <span className="hidden text-[12.5px] text-ink-3 sm:inline">
              {matchCount} publication{matchCount === 1 ? "" : "s"} match so far
            </span>
          )}
          <Button variant="primary" size="lg" onClick={next} disabled={!canContinue || busy}>
            {busy ? (
              <>
                <Loader2 size={15} className="animate-spin" /> Building your plan…
              </>
            ) : isLast ? (
              <>
                <Sparkles size={15} /> {mode === "budget" ? "Generate plan with AI" : "Generate plan & budget with AI"}
              </>
            ) : (
              <>
                Continue <ArrowRight size={14} />
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
