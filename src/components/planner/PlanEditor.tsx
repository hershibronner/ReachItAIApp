"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  CircleAlert,
  Copy,
  Info,
  Loader2,
  Minus,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import type { MediaPlan, PlanInputs, PlanLine } from "@/lib/types";
import { publicationById } from "@/lib/publications";
import {
  allocate,
  channelFormats,
  coverage,
  lineMonthly,
  manualLine,
  maxUnitsPerMonth,
  planCautions,
  planTotals,
  scenarios,
  scoreAll,
  unitLabel,
} from "@/lib/engine";
import { CATEGORIES, CHANNEL_OPTIONS, FOCUS_OPTIONS, OBJECTIVES, audienceName, categoryName, focusById, marketName, objectiveById } from "@/lib/taxonomy";
import { usd } from "@/lib/format";
import { AllocationBar, colorFor } from "@/components/AllocationBar";
import { Badge, Button, Card, CardHeader, DataTag, LinkButton, Monogram, SampleNotice, ScoreMeter, Select, Stat, cx } from "@/components/ui";
import { AudiencePicker, MarketPicker, Segmented } from "./PlannerWizard";
import { CountUp } from "@/components/Motion";
import { AIBadge } from "@/components/Aurora";

const FREQ_LABEL = { weekly: "Weekly", biweekly: "Every 2 weeks", monthly: "Monthly" };

type CloseFn = (after?: () => void) => void;

function Dialog({ title, onClose, children, wide }: { title: string; onClose: () => void; children: React.ReactNode | ((close: CloseFn) => React.ReactNode); wide?: boolean }) {
  const [closing, setClosing] = useState(false);
  const close: CloseFn = useCallback(
    (after) => {
      if (closing) return;
      setClosing(true);
      setTimeout(() => {
        after?.();
        onClose();
      }, 170);
    },
    [closing, onClose]
  );
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [close]);
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className={cx("fixed inset-0 bg-black/30 backdrop-blur-[3px]", closing ? "overlay-out" : "overlay-in")}
        onMouseDown={() => close()}
        aria-hidden
      />
      <div className="pointer-events-none relative flex min-h-full items-start justify-center p-4 pt-[8vh]">
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className={cx(
            "pointer-events-auto w-full overflow-hidden rounded-[20px] border border-line bg-surface shadow-[0_24px_60px_-20px_rgba(0,0,0,.3),0_2px_8px_rgba(0,0,0,.06)]",
            wide ? "max-w-2xl" : "max-w-lg",
            closing ? "dialog-out" : "dialog-in"
          )}
        >
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="text-[14px] font-semibold">{title}</h2>
            <button aria-label="Close" onClick={() => close()} className="rounded-full p-1.5 text-ink-3 transition-colors hover:bg-black/5 hover:text-ink">
              <X size={16} />
            </button>
          </div>
          {typeof children === "function" ? children(close) : children}
        </div>
      </div>
    </div>
  );
}

function Breakdown({ line }: { line: PlanLine }) {
  const rows = [
    ["Geography", line.breakdown.geo],
    ["Audience", line.breakdown.audience],
    ["Category fit", line.breakdown.category],
    ["Timing & availability", line.breakdown.fit],
  ] as const;
  return (
    <div className="space-y-1.5">
      {rows.map(([k, v]) => (
        <div key={k} className="flex items-center gap-3 text-[12px]">
          <span className="w-36 shrink-0 text-ink-3">{k}</span>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-subtle">
            <div className="h-full rounded-full bg-ink-3" style={{ width: `${Math.round(v * 100)}%` }} />
          </div>
          <span className="tnum w-8 text-right text-ink-2">{Math.round(v * 100)}</span>
        </div>
      ))}
    </div>
  );
}

function LineCard({
  line,
  color,
  share,
  inputs,
  readOnly,
  onChange,
  onRemove,
}: {
  line: PlanLine;
  color: string;
  share: number;
  inputs: PlanInputs;
  readOnly: boolean;
  onChange: (l: PlanLine) => void;
  onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const pub = publicationById(line.publicationId)!;
  const formats = channelFormats(pub, inputs.channel === "both" ? "both" : inputs.channel);
  const allFormats = formats.some((f) => f.id === line.formatId) ? formats : pub.formats.filter((f) => f.price != null);
  const format = pub.formats.find((f) => f.id === line.formatId)!;
  const max = maxUnitsPerMonth(pub, format);
  const covered = inputs.markets.filter((m) => pub.distribution.primary.includes(m));

  const setFormat = (id: string) => {
    const f = pub.formats.find((x) => x.id === id)!;
    onChange({ ...line, formatId: id, unitPrice: f.price!, priceStatus: f.priceStatus, insertionsPerMonth: Math.min(line.insertionsPerMonth, maxUnitsPerMonth(pub, f)), manuallyEdited: true });
  };
  const setN = (n: number) => onChange({ ...line, insertionsPerMonth: Math.max(1, Math.min(max, n)), manuallyEdited: true });

  return (
    <Card className="overflow-hidden">
      <div className="flex items-start gap-3.5 p-4 sm:p-5">
        <div className="relative">
          <Monogram text={pub.monogram} color={pub.brandColor} size={38} />
          <span className="absolute -right-1 -bottom-1 h-3 w-3 rounded-[3px] ring-2 ring-surface" style={{ background: color }} aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <Link href={`/publications/${pub.id}`} className="truncate text-[14.5px] font-semibold hover:underline">
                  {pub.name}
                </Link>
                {pub.fictional && <Badge>Fictional</Badge>}
              </div>
              <div className="mt-0.5 text-[12.5px] text-ink-3">
                {FREQ_LABEL[pub.frequency]} {pub.kind}
                {covered.length > 0 && ` · core in ${covered.slice(0, 3).map(marketName).join(", ")}${covered.length > 3 ? ` +${covered.length - 3}` : ""}`}
                {pub.distribution.national && " · wide distribution"}
              </div>
            </div>
            <div className="text-right">
              <div className="tnum text-[16px] font-semibold">{usd(lineMonthly(line))}</div>
              <div className="tnum text-[12px] text-ink-3">per month · {Math.round(share * 100)}%</div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
            <div className="min-w-[210px] flex-1 sm:flex-none">
              <div className="mb-1 text-[11.5px] font-medium text-ink-3">Ad format</div>
              {readOnly ? (
                <div className="text-[13px]">{format.name}</div>
              ) : (
                <Select value={line.formatId} onChange={(e) => setFormat(e.target.value)} className="h-8 text-[13px]" aria-label={`Ad format for ${pub.name}`}>
                  {allFormats.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name} — {usd(f.price!)}
                      {f.priceUnit !== "insertion" ? ` / ${f.priceUnit}` : ""}
                    </option>
                  ))}
                </Select>
              )}
            </div>
            <div>
              <div className="mb-1 text-[11.5px] font-medium text-ink-3">Frequency</div>
              <div className="flex items-center gap-2">
                {!readOnly && max > 1 && (
                  <div className="flex items-center rounded-md border border-line-strong">
                    <button aria-label="Fewer" onClick={() => setN(line.insertionsPerMonth - 1)} disabled={line.insertionsPerMonth <= 1} className="grid h-7.5 w-7 place-items-center text-ink-2 hover:bg-subtle disabled:text-ink-4">
                      <Minus size={13} />
                    </button>
                    <span className="tnum w-6 text-center text-[13px] font-medium">{line.insertionsPerMonth}</span>
                    <button aria-label="More" onClick={() => setN(line.insertionsPerMonth + 1)} disabled={line.insertionsPerMonth >= max} className="grid h-7.5 w-7 place-items-center text-ink-2 hover:bg-subtle disabled:text-ink-4">
                      <Plus size={13} />
                    </button>
                  </div>
                )}
                <span className="text-[13px] text-ink-2">
                  {(readOnly || max <= 1) && `${line.insertionsPerMonth} `}
                  {unitLabel(format, line.insertionsPerMonth)}
                </span>
              </div>
            </div>
            <div>
              <div className="mb-1 text-[11.5px] font-medium text-ink-3">Rate</div>
              <div className="flex items-center gap-1.5 text-[13px]">
                <span className="tnum">{usd(line.unitPrice)}</span>
                <DataTag status={line.priceStatus} />
              </div>
            </div>
            <div>
              <div className="mb-1 text-[11.5px] font-medium text-ink-3">Match</div>
              <ScoreMeter score={line.score} />
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
            <button onClick={() => setOpen(!open)} className="inline-flex items-center gap-1 text-[12.5px] font-medium text-ink-2 hover:text-ink" aria-expanded={open}>
              AI reasoning
              <ChevronDown size={14} className={cx("transition-transform", open && "rotate-180")} />
            </button>
            {!readOnly && (
              <button onClick={onRemove} className="inline-flex items-center gap-1 text-[12.5px] text-ink-3 hover:text-critical">
                <Trash2 size={13} /> Remove
              </button>
            )}
          </div>

          {open && (
            <div className="animate-in mt-3 grid grid-cols-1 gap-5 sm:grid-cols-[1.4fr_1fr]">
              <div className="space-y-3">
                <ul className="space-y-1.5">
                  {line.reasons.map((r) => (
                    <li key={r} className="flex gap-2 text-[13px] text-ink-2">
                      <Check size={14} className="mt-0.5 shrink-0 text-good" />
                      {r}
                    </li>
                  ))}
                </ul>
                <div className="rounded-md bg-subtle px-3 py-2 text-[12.5px] text-ink-2">
                  <span className="font-medium text-ink">Budget: </span>
                  {line.manuallyEdited ? "Adjusted by you." : line.allocationNote}
                </div>
                {line.cautions.length > 0 && (
                  <ul className="space-y-1">
                    {line.cautions.map((c) => (
                      <li key={c} className="flex gap-2 text-[12.5px] text-ink-3">
                        <Info size={13} className="mt-0.5 shrink-0" />
                        {c}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div>
                <div className="mb-2 text-[11.5px] font-medium text-ink-3">Match score {line.score} / 100</div>
                <Breakdown line={line} />
                {format.dimensions && (
                  <div className="mt-4 text-[12px] text-ink-3">
                    Spec: {format.dimensions.w} × {format.dimensions.h} {format.dimensions.unit}
                    {format.bleed ? ", full bleed" : ""} · {format.fileTypes.join(", ")}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

export function PlanEditor({ initial }: { initial: MediaPlan }) {
  const router = useRouter();
  const [plan, setPlan] = useState(initial);
  const [lines, setLines] = useState(initial.lines);
  const [inputs, setInputs] = useState(initial.inputs);
  const [duration, setDuration] = useState(initial.durationMonths);
  const [name, setName] = useState(initial.name);
  const [excluded, setExcluded] = useState<string[]>([]);
  const [colorOrder, setColorOrder] = useState(initial.lines.map((l) => l.publicationId));
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<null | "save" | "approve" | "dup">(null);
  const [error, setError] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [showTargeting, setShowTargeting] = useState(false);
  const [showCompare, setShowCompare] = useState(false);

  const readOnly = plan.status === "approved";
  const target = inputs.monthlyBudget ?? 0;
  const totals = planTotals(lines, duration);
  const over = totals.monthly - target;

  const update = (fn: () => void) => {
    fn();
    setDirty(true);
  };

  const rebalance = (budget: number, nextInputs = inputs, ex = excluded) => {
    const r = allocate(nextInputs, budget, { exclude: ex });
    setLines(r.lines);
    setPlan((p) => ({ ...p, considered: r.considered }));
    setColorOrder((o) => [...o, ...r.lines.map((l) => l.publicationId).filter((id) => !o.includes(id))]);
    setDirty(true);
  };

  const setBudget = (b: number) => {
    const next = { ...inputs, monthlyBudget: b };
    setInputs(next);
    rebalance(b, next);
  };

  const segments = lines.map((l) => ({ id: l.publicationId, label: publicationById(l.publicationId)!.name, value: lineMonthly(l), color: colorFor(colorOrder, l.publicationId) }));
  const cov = coverage(lines, inputs.markets);
  const covCore = cov.filter((c) => c.covered === "core").length;
  const avgScore = lines.length ? Math.round(lines.reduce((a, l) => a + l.score, 0) / lines.length) : 0;

  const others = useMemo(() => {
    const inPlan = new Set(lines.map((l) => l.publicationId));
    return scoreAll(inputs).filter((s) => !inPlan.has(s.pub.id));
  }, [lines, inputs]);
  const consideredReason = (id: string) => plan.considered.find((c) => c.publicationId === id)?.reason;

  const sliderMax = Math.max(10000, Math.ceil(((plan.estimatedMonthlyBudget ?? target) * 2.5) / 1000) * 1000);

  async function save(): Promise<boolean> {
    setBusy("save");
    setError(null);
    const res = await fetch(`/api/plans/${plan.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, lines, considered: plan.considered, durationMonths: duration, inputs: { ...inputs, durationMonths: duration } }),
    });
    const data = await res.json();
    setBusy(null);
    if (!res.ok) {
      setError(data.error);
      return false;
    }
    setPlan(data);
    setDirty(false);
    router.refresh();
    return true;
  }

  async function approve() {
    if (dirty && !(await save())) return;
    setBusy("approve");
    const res = await fetch(`/api/plans/${plan.id}/approve`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      setBusy(null);
      return;
    }
    router.push(`/campaigns/${data.campaignId}`);
  }

  async function duplicate() {
    setBusy("dup");
    const res = await fetch(`/api/plans/${plan.id}/duplicate`, { method: "POST" });
    const data = await res.json();
    router.push(`/planner/${data.id}`);
  }

  function regenerate() {
    if (dirty && !confirm("Regenerate recommendations? Your manual changes will be replaced.")) return;
    setExcluded([]);
    rebalance(target, inputs, []);
  }

  async function renameOnly() {
    if (name.trim() === plan.name) return;
    await fetch(`/api/plans/${plan.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
    router.refresh();
  }

  return (
    <div className="mx-auto w-full max-w-[1280px] px-5 py-8 sm:px-8">
      <Link href="/planner" className="inline-flex items-center gap-1.5 text-[13px] text-ink-3 hover:text-ink">
        <ArrowLeft size={14} /> Media Planner
      </Link>

      {/* Header */}
      <div className="mt-4 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex items-center gap-2">
            <Badge tone={readOnly ? "good" : "neutral"} dot>
              {readOnly ? "Approved" : dirty ? "Unsaved changes" : "Draft"}
            </Badge>
            <AIBadge label="AI-generated" />
            <span className="text-[12.5px] text-ink-3">{inputs.mode === "budget" ? "Built from your budget" : "Budget recommended from your audience"}</span>
          </div>
          <textarea
            rows={1}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!readOnly) setDirty(true);
            }}
            onBlur={() => readOnly && renameOnly()}
            onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), (e.target as HTMLTextAreaElement).blur())}
            aria-label="Plan name"
            className="-mx-1 w-full resize-none rounded-md bg-transparent px-1 [field-sizing:content] text-[26px] leading-tight font-semibold tracking-[-0.025em] hover:bg-black/[0.03] focus:bg-surface focus:ring-3 focus:ring-accent/15 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {readOnly ? (
            <>
              <Button onClick={duplicate} disabled={!!busy}>
                <Copy size={14} /> Duplicate to edit
              </Button>
              {plan.campaignId && (
                <LinkButton variant="primary" href={`/campaigns/${plan.campaignId}`}>
                  View campaign
                </LinkButton>
              )}
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={regenerate}>
                <RefreshCw size={14} /> Regenerate with AI
              </Button>
              <Button onClick={save} disabled={!dirty || !!busy}>
                {busy === "save" ? <Loader2 size={14} className="animate-spin" /> : null}
                {dirty ? "Save plan" : "Saved"}
              </Button>
              <Button variant="primary" onClick={approve} disabled={!lines.length || !!busy}>
                {busy === "approve" ? <Loader2 size={14} className="animate-spin" /> : <Check size={14} />}
                Approve plan
              </Button>
            </>
          )}
        </div>
      </div>
      {error && <p className="mt-4 rounded-md bg-critical-soft px-3 py-2 text-[13px] text-critical">{error}</p>}

      {/* Summary */}
      <Card className="mt-6 p-5 sm:p-6">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          <Stat
            label="Monthly spend"
            value={<CountUp value={totals.monthly} format={(n) => usd(n)} />}
            hint={inputs.mode === "budget" ? `of ${usd(target)} budget` : plan.estimatedMonthlyBudget ? `recommended ${usd(plan.estimatedMonthlyBudget)}` : undefined}
          />
          <Stat label={`Campaign total · ${duration} mo`} value={<CountUp value={totals.total} format={(n) => usd(n)} />} />
          <Stat label="Publications" value={lines.length} hint={`avg. match ${avgScore}`} />
          <Stat label="Markets with core coverage" value={`${covCore} of ${cov.length}`} hint={cov.length - covCore ? `${cov.length - covCore} partial or uncovered` : "All covered"} />
        </div>
        {lines.length > 0 && (
          <div className="mt-6">
            <AllocationBar segments={segments} total={Math.max(totals.monthly, inputs.mode === "budget" ? target : 0)} />
          </div>
        )}
        {over > 0 && inputs.mode === "budget" && (
          <p className="mt-4 flex items-center gap-1.5 text-[12.5px] text-warning">
            <CircleAlert size={14} /> {usd(over)} over your monthly budget.
          </p>
        )}
      </Card>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Lines */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Recommended publications</h2>
            {!readOnly && (
              <Button size="sm" onClick={() => setShowAdd(true)}>
                <Plus size={13} /> Add publication
              </Button>
            )}
          </div>
          {lines.length === 0 && (
            <Card className="px-6 py-12 text-center">
              <p className="text-[14px] font-semibold">No publications in this plan</p>
              <p className="mx-auto mt-1 max-w-sm text-[13px] text-ink-3">
                {target < 200 ? "Your budget is below the smallest available placement." : "Nothing matched this targeting, or every publication was removed."} Try a higher budget, more
                markets, or add a publication.
              </p>
            </Card>
          )}
          {lines.map((l, idx) => (
            <div key={l.publicationId} className="rise" style={{ "--d": `${Math.min(idx, 8) * 70}ms` } as React.CSSProperties}>
            <LineCard
              key={l.publicationId}
              line={l}
              inputs={inputs}
              readOnly={readOnly}
              color={colorFor(colorOrder, l.publicationId)}
              share={totals.monthly ? lineMonthly(l) / totals.monthly : 0}
              onChange={(nl) => update(() => setLines(lines.map((x) => (x.publicationId === nl.publicationId ? nl : x))))}
              onRemove={() =>
                update(() => {
                  setLines(lines.filter((x) => x.publicationId !== l.publicationId));
                  setExcluded([...excluded, l.publicationId]);
                  setPlan((p) => ({ ...p, considered: [{ publicationId: l.publicationId, score: l.score, reason: "Removed by you." }, ...p.considered.filter((c) => c.publicationId !== l.publicationId)] }));
                })
              }
            />
            </div>
          ))}

          {/* Considered */}
          {others.length > 0 && (
            <Card className="mt-6">
              <CardHeader title="Also considered" description="Every publication in the database is evaluated. Here's why these aren't in your plan." />
              <ul className="divide-y divide-line">
                {others.map((s) => (
                  <li key={s.pub.id} className="flex items-center gap-3 px-5 py-2.5">
                    <Monogram text={s.pub.monogram} color={s.pub.brandColor} size={24} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-medium">{s.pub.name}</div>
                      <div className="truncate text-[12px] text-ink-3">{consideredReason(s.pub.id) ?? s.ineligibleReason ?? "Not selected."}</div>
                    </div>
                    <ScoreMeter score={s.breakdown.total} className="hidden sm:flex" />
                    {!readOnly && channelFormats(s.pub, inputs.channel).length > 0 && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          const nl = manualLine(s.pub.id, inputs);
                          if (!nl) return;
                          update(() => {
                            setLines([...lines, nl]);
                            setExcluded(excluded.filter((x) => x !== s.pub.id));
                            setColorOrder((o) => (o.includes(s.pub.id) ? o : [...o, s.pub.id]));
                          });
                        }}
                      >
                        <Plus size={13} /> Add
                      </Button>
                    )}
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <Card>
            <CardHeader title={inputs.mode === "budget" ? "Budget" : "AI-recommended budget"} />
            <div className="space-y-4 px-5 py-4">
              <div>
                <div className="flex items-baseline justify-between">
                  <span className="text-[12.5px] text-ink-3">Monthly budget</span>
                  <span className="tnum text-[18px] font-semibold">{usd(target)}</span>
                </div>
                {!readOnly && (
                  <>
                    <input
                      type="range"
                      min={300}
                      max={sliderMax}
                      step={50}
                      value={Math.min(target, sliderMax)}
                      onChange={(e) => setBudget(Number(e.target.value))}
                      className="mt-3 w-full"
                      aria-label="Monthly budget"
                    />
                    <div className="tnum flex justify-between text-[11px] text-ink-4">
                      <span>$300</span>
                      <span>{usd(sliderMax)}</span>
                    </div>
                    <p className="mt-2 text-[12px] text-ink-3">Moving the budget rebalances the plan live.</p>
                  </>
                )}
                {inputs.mode === "audience" && plan.estimatedMonthlyBudget != null && (
                  <p className="mt-2 text-[12px] text-ink-3">
                    We estimated {usd(plan.estimatedMonthlyBudget)}/mo from a typical placement in each best-matching publication, sized to your goal.
                    {!readOnly && target !== plan.estimatedMonthlyBudget && (
                      <button className="ml-1 font-medium text-accent hover:underline" onClick={() => setBudget(plan.estimatedMonthlyBudget!)}>
                        Reset
                      </button>
                    )}
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between border-t border-line pt-4">
                <span className="text-[12.5px] text-ink-3">Campaign length</span>
                {readOnly ? (
                  <span className="text-[13px]">{duration} months</span>
                ) : (
                  <Select value={duration} onChange={(e) => update(() => setDuration(Number(e.target.value)))} className="h-8 w-32 text-[13px]" aria-label="Campaign length">
                    {[1, 2, 3, 4, 6, 9, 12].map((m) => (
                      <option key={m} value={m}>
                        {m} month{m > 1 ? "s" : ""}
                      </option>
                    ))}
                  </Select>
                )}
              </div>
              {!readOnly && (
                <Button className="w-full" onClick={() => setShowCompare(true)}>
                  Compare budget options
                </Button>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Targeting"
              action={
                !readOnly && (
                  <button onClick={() => setShowTargeting(true)} className="inline-flex items-center gap-1 text-[12.5px] font-medium text-accent hover:underline">
                    <SlidersHorizontal size={13} /> Edit
                  </button>
                )
              }
            />
            <dl className="space-y-3 px-5 py-4 text-[13px]">
              {inputs.businessName && (
                <div>
                  <dt className="text-[12px] text-ink-3">Business</dt>
                  <dd>{inputs.businessName}</dd>
                </div>
              )}
              <div>
                <dt className="text-[12px] text-ink-3">Category</dt>
                <dd>{categoryName(inputs.category)}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-ink-3">Audience</dt>
                <dd>{inputs.audiences.map(audienceName).join(", ")}</dd>
              </div>
              {inputs.ageRange && (
                <div>
                  <dt className="text-[12px] text-ink-3">Age</dt>
                  <dd>
                    {inputs.ageRange[0]}–{inputs.ageRange[1]} <span className="text-ink-3">(not scored)</span>
                  </dd>
                </div>
              )}
              <div>
                <dt className="text-[12px] text-ink-3">Goal</dt>
                <dd>{objectiveById(inputs.objective).name}</dd>
              </div>
              <div>
                <dt className="text-[12px] text-ink-3">Mix</dt>
                <dd>
                  {focusById(inputs.focus).name} · {CHANNEL_OPTIONS.find((c) => c.id === inputs.channel)?.name}
                </dd>
              </div>
              {inputs.audienceDescription && (
                <div>
                  <dt className="text-[12px] text-ink-3">Your description</dt>
                  <dd className="text-ink-2 italic">“{inputs.audienceDescription}”</dd>
                </div>
              )}
            </dl>
          </Card>

          <Card>
            <CardHeader title="Geographic coverage" description="Which plan publications reach each of your markets." />
            <ul className="divide-y divide-line">
              {cov.map((c) => (
                <li key={c.market} className="flex items-start gap-2.5 px-5 py-2.5">
                  <span
                    className={cx(
                      "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                      c.covered === "core" ? "bg-good" : c.covered === "partial" ? "bg-warning" : "border border-ink-4"
                    )}
                    aria-hidden
                  />
                  <div className="min-w-0">
                    <div className="text-[13px] font-medium">
                      {marketName(c.market)} <span className="font-normal text-ink-3">· {c.covered === "core" ? "Core" : c.covered === "partial" ? "Partial" : "Not covered"}</span>
                    </div>
                    {c.pubs.length > 0 && <div className="text-[12px] text-ink-3">{c.pubs.map((p) => p.name).join(", ")}</div>}
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <div className="space-y-2">
            {planCautions(inputs).map((c) => (
              <SampleNotice key={c}>{c}</SampleNotice>
            ))}
          </div>
        </div>
      </div>

      {showAdd && (
        <Dialog title="Add a publication" onClose={() => setShowAdd(false)} wide>
          {(close) => (
          <ul className="max-h-[60vh] divide-y divide-line overflow-y-auto">
            {others.map((s, idx) => {
              const can = channelFormats(s.pub, inputs.channel).length > 0;
              return (
                <li key={s.pub.id} className="rise flex items-center gap-3 px-5 py-3" style={{ "--d": `${60 + Math.min(idx, 10) * 30}ms` } as React.CSSProperties}>
                  <Monogram text={s.pub.monogram} color={s.pub.brandColor} size={30} />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-medium">{s.pub.name}</div>
                    <div className="text-[12px] text-ink-3">{s.eligible ? s.reasons[0] ?? "Matches your targeting." : s.ineligibleReason}</div>
                  </div>
                  <ScoreMeter score={s.breakdown.total} />
                  <Button
                    size="sm"
                    disabled={!can}
                    onClick={() => {
                      const nl = manualLine(s.pub.id, inputs);
                      if (!nl) return;
                      close(() =>
                        update(() => {
                          setLines([...lines, nl]);
                          setExcluded(excluded.filter((x) => x !== s.pub.id));
                          setColorOrder((o) => (o.includes(s.pub.id) ? o : [...o, s.pub.id]));
                        })
                      );
                    }}
                  >
                    Add
                  </Button>
                </li>
              );
            })}
            {!others.length && <li className="px-5 py-8 text-center text-[13px] text-ink-3">Every publication is already in this plan.</li>}
          </ul>
          )}
        </Dialog>
      )}

      {showCompare && (
        <CompareDialog
          inputs={inputs}
          budget={target}
          excluded={excluded}
          duration={duration}
          onClose={() => setShowCompare(false)}
          onApply={(b) => {
            setBudget(b);
            setShowCompare(false);
          }}
        />
      )}

      {showTargeting && (
        <TargetingDialog
          inputs={inputs}
          onClose={() => setShowTargeting(false)}
          onApply={(next) => {
            setInputs(next);
            setExcluded([]);
            rebalance(next.monthlyBudget ?? target, next, []);
            setShowTargeting(false);
          }}
        />
      )}
    </div>
  );
}

function CompareDialog({ inputs, budget, excluded, duration, onClose, onApply }: { inputs: PlanInputs; budget: number; excluded: string[]; duration: number; onClose: () => void; onApply: (b: number) => void }) {
  const sc = useMemo(() => scenarios(inputs, budget, excluded), [inputs, budget, excluded]);
  return (
    <Dialog title="Compare budget options" onClose={onClose} wide>
      {(close) => (
      <>
      <div className="grid grid-cols-1 gap-px bg-line sm:grid-cols-3">
        {sc.map((s) => {
          const markets = coverage(s.lines, inputs.markets).filter((c) => c.covered === "core").length;
          return (
            <div key={s.key} className={cx("rise flex flex-col bg-surface p-5", s.key === "current" && "bg-accent-soft/40")} style={{ "--d": `${80 + ["lean", "current", "expanded"].indexOf(s.key) * 70}ms` } as React.CSSProperties}>
              <div className="text-[12px] font-medium text-ink-3">{s.label}</div>
              <div className="tnum mt-1 text-[20px] font-semibold">
                {usd(s.budget)}
                <span className="text-[13px] font-normal text-ink-3">/mo</span>
              </div>
              <div className="tnum text-[12px] text-ink-3">{usd(s.total * duration)} over {duration} mo</div>
              <div className="mt-4 space-y-0.5 text-[12.5px] text-ink-2">
                <div>{s.lines.length} publications</div>
                <div>
                  Core coverage in {markets} of {inputs.markets.length} markets
                </div>
              </div>
              <ul className="mt-4 flex-1 space-y-1.5 border-t border-line pt-3">
                {s.lines.map((l) => {
                  const p = publicationById(l.publicationId)!;
                  const f = p.formats.find((x) => x.id === l.formatId)!;
                  return (
                    <li key={l.publicationId} className="text-[12.5px]">
                      <div className="font-medium">{p.name}</div>
                      <div className="text-ink-3">
                        {l.insertionsPerMonth > 1 ? `${l.insertionsPerMonth} × ` : ""}
                        {f.name.toLowerCase()} · {usd(lineMonthly(l))}
                      </div>
                    </li>
                  );
                })}
              </ul>
              {s.key !== "current" ? (
                <Button className="mt-4" size="sm" onClick={() => close(() => onApply(s.budget))}>
                  Use this option
                </Button>
              ) : (
                <div className="mt-4 h-7 text-center text-[12px] leading-7 text-ink-3">Current plan</div>
              )}
            </div>
          );
        })}
      </div>
      <p className="border-t border-line px-5 py-3 text-[12px] text-ink-3">Each option is a fresh recommendation at that budget. Rates are sample data.</p>
      </>
      )}
    </Dialog>
  );
}

function TargetingDialog({ inputs, onClose, onApply }: { inputs: PlanInputs; onClose: () => void; onApply: (i: PlanInputs) => void }) {
  const [draft, setDraft] = useState(inputs);
  const set = <K extends keyof PlanInputs>(k: K, v: PlanInputs[K]) => setDraft({ ...draft, [k]: v });
  return (
    <Dialog title="Edit targeting" onClose={onClose} wide>
      {(close) => (
      <>
      <div className="max-h-[65vh] space-y-6 overflow-y-auto px-5 py-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <div className="mb-1.5 text-[13px] font-medium">Category</div>
            <Select value={draft.category} onChange={(e) => set("category", e.target.value)}>
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <div className="mb-1.5 text-[13px] font-medium">Goal</div>
            <Select value={draft.objective} onChange={(e) => set("objective", e.target.value as PlanInputs["objective"])}>
              {OBJECTIVES.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <div className="flex flex-wrap gap-6">
          <div>
            <div className="mb-1.5 text-[13px] font-medium">Media</div>
            <Segmented value={draft.channel} onChange={(v) => set("channel", v)} options={CHANNEL_OPTIONS} />
          </div>
          <div>
            <div className="mb-1.5 text-[13px] font-medium">Publications</div>
            <Segmented value={draft.focus} onChange={(v) => set("focus", v)} options={FOCUS_OPTIONS} />
          </div>
        </div>
        <div>
          <div className="mb-2 text-[13px] font-medium">Audience</div>
          <AudiencePicker value={draft.audiences} onChange={(v) => set("audiences", v)} />
        </div>
        <div>
          <div className="mb-2 text-[13px] font-medium">Markets</div>
          <MarketPicker value={draft.markets} onChange={(v) => set("markets", v)} />
        </div>
      </div>
      <div className="flex justify-end gap-2 border-t border-line px-5 py-3">
        <Button variant="ghost" onClick={() => close()}>
          Cancel
        </Button>
        <Button variant="primary" disabled={!draft.markets.length || !draft.audiences.length} onClick={() => close(() => onApply(draft))}>
          Update recommendations
        </Button>
      </div>
      </>
      )}
    </Dialog>
  );
}

