/*
 * Media Intelligence Engine
 * ─────────────────────────
 * Pure, deterministic functions (run on server and in the browser):
 *   scorePublication → how well a publication matches the advertiser's targeting
 *   allocate         → split a monthly budget into concrete placements
 *   estimateBudget   → propose a budget when the advertiser only knows the audience
 *
 * Scoring uses only: distribution vs target markets, audience profile vs target
 * audience, category fit, frequency/inventory vs objective. It never uses
 * readership, because no readership figure in the dataset is verified.
 */
import type { AdFormat, ConsideredPublication, Objective, PlanInputs, PlanLine, Publication, ScoreBreakdown } from "./types";
import { PUBLICATIONS, formatById, publicationById } from "./publications";
import { audienceName, categoryById, focusById, marketById, marketName, objectiveById } from "./taxonomy";

export const MIN_SCORE = 45;
const WEIGHTS = { geo: 0.42, audience: 0.33, category: 0.15, fit: 0.1 };

// ─── Scoring ────────────────────────────────────────────────────────────────

export interface Scored {
  pub: Publication;
  breakdown: ScoreBreakdown;
  reasons: string[];
  cautions: string[];
  eligible: boolean;
  ineligibleReason?: string;
}

function targetAudiences(inputs: PlanInputs): string[] {
  if (inputs.audiences.length) return inputs.audiences;
  return categoryById(inputs.category)?.suggestedAudiences ?? ["general-community"];
}

function audienceMatch(pub: Publication, tag: string): number {
  const direct = pub.audiences.find((a) => a.tag === tag);
  if (direct) return direct.strength === "primary" ? 1 : 0.6;
  const has = (t: string, s?: "primary" | "secondary") => pub.audiences.some((a) => a.tag === t && (!s || a.strength === s));
  // Related audiences get partial credit.
  if (tag === "hasidic" && has("orthodox-jewish", "primary")) return 0.45;
  if (tag === "orthodox-jewish" && has("hasidic", "primary")) return 0.75;
  if (tag === "parents" && has("families", "primary")) return 0.55;
  if (tag === "families" && has("parents", "primary")) return 0.7;
  if (has("general-community", "primary") && !["orthodox-jewish", "hasidic", "business-owners"].includes(tag)) return 0.35;
  return 0;
}

export function channelFormats(pub: Publication, channel: PlanInputs["channel"]): AdFormat[] {
  return pub.formats.filter((f) => f.price != null && (channel === "both" || f.channel === channel));
}

const PROPER = /^(Orthodox|Chassidic)/;
const lowerName = (tag: string) => {
  const n = audienceName(tag);
  return PROPER.test(n) ? n : n.toLowerCase();
};

function list(items: string[]): string {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

const FREQ_OBJECTIVES: Objective[] = ["leads", "event", "hiring", "promotion"];

export function scorePublication(pub: Publication, inputs: PlanInputs): Scored {
  const reasons: string[] = [];
  const cautions: string[] = [];

  // Geography
  const markets = inputs.markets;
  let geo = 0.5;
  const primaryHits = markets.filter((m) => pub.distribution.primary.includes(m));
  const secondaryHits = markets.filter((m) => pub.distribution.secondary.includes(m));
  if (markets.length) {
    const pubRegions = new Set([...pub.distribution.primary, ...pub.distribution.secondary].map((m) => marketById(m)?.region));
    const perMarket = markets.map((m) => {
      if (pub.distribution.primary.includes(m)) return 1;
      if (pub.distribution.secondary.includes(m)) return 0.6;
      if (pub.distribution.national) return 0.5;
      if (pubRegions.has(marketById(m)?.region)) return 0.15;
      return 0;
    });
    geo = perMarket.reduce((a: number, b) => a + b, 0) / markets.length;
  }
  if (primaryHits.length) {
    reasons.push(
      `Core distribution in ${list(primaryHits.map(marketName))}${markets.length > 1 ? ` — ${primaryHits.length} of your ${markets.length} markets` : ""}.`
    );
  }
  if (secondaryHits.length) reasons.push(`Partial distribution in ${list(secondaryHits.map(marketName))}.`);
  if (pub.distribution.national && markets.length) {
    reasons.push("Wide distribution across many communities, including yours.");
    cautions.push("Wide distribution: part of this spend reaches readers outside your target markets.");
  }
  const missed = markets.filter((m) => !pub.distribution.primary.includes(m) && !pub.distribution.secondary.includes(m));
  if (!pub.distribution.national && missed.length && (primaryHits.length || secondaryHits.length) && missed.length <= 3) {
    cautions.push(`Doesn't list distribution in ${list(missed.map(marketName))}.`);
  }

  // Audience
  const targets = targetAudiences(inputs);
  const matches = targets.map((t) => ({ t, v: audienceMatch(pub, t) }));
  const audience = matches.reduce((a, b) => a + b.v, 0) / targets.length;
  const strong = matches.filter((m) => m.v >= 1).map((m) => lowerName(m.t));
  const partial = matches.filter((m) => m.v > 0 && m.v < 1).map((m) => lowerName(m.t));
  if (strong.length) reasons.push(`Core readership includes ${list(strong)}.`);
  if (partial.length) reasons.push(`Also reaches ${list(partial)}.`);
  const unmatched = matches.filter((m) => m.v === 0).map((m) => lowerName(m.t));
  if (unmatched.length && (strong.length || partial.length)) cautions.push(`Profile doesn't indicate ${list(unmatched)} as a readership group.`);

  // Category
  const cat = categoryById(inputs.category);
  const catFit = pub.categoryAffinity.includes(inputs.category);
  const category = catFit ? 1 : 0.35;
  if (cat && catFit) reasons.push(`${cat.name} is a natural fit for this readership.`);

  // Objective / frequency / inventory fit
  const freqObj = FREQ_OBJECTIVES.includes(inputs.objective);
  const freqFit = pub.frequency === "weekly" ? 1 : pub.frequency === "biweekly" ? (freqObj ? 0.75 : 0.9) : freqObj ? 0.5 : 0.85;
  const invFactor = pub.inventory.status === "open" ? 1 : pub.inventory.status === "limited" ? 0.85 : 0.5;
  const fit = freqFit * invFactor;
  if (pub.frequency === "weekly" && freqObj) reasons.push("Weekly issues allow repeated exposure, which suits your goal.");
  if (pub.frequency === "monthly" && freqObj) cautions.push("Monthly frequency limits how often readers see your ad.");
  if (pub.inventory.status === "limited") cautions.push("Ad space is limited — premium positions may be unavailable.");

  if (pub.readership.status !== "verified") cautions.push("Readership not verified.");

  const total = Math.round(100 * (WEIGHTS.geo * geo + WEIGHTS.audience * audience + WEIGHTS.category * category + WEIGHTS.fit * fit));

  let eligible = true;
  let ineligibleReason: string | undefined;
  if (!channelFormats(pub, inputs.channel).length) {
    eligible = false;
    ineligibleReason = `No ${inputs.channel} ad formats with published rates.`;
  } else if (markets.length && geo < 0.2) {
    eligible = false;
    ineligibleReason = "Not distributed in your selected markets.";
  } else if (total < MIN_SCORE) {
    eligible = false;
    ineligibleReason = audience < 0.3 ? "Readership doesn't match your target audience." : "Low overall match for your targeting.";
  }

  return { pub, breakdown: { geo, audience, category, fit, total }, reasons, cautions, eligible, ineligibleReason };
}

export function scoreAll(inputs: PlanInputs): Scored[] {
  return PUBLICATIONS.map((p) => scorePublication(p, inputs)).sort((a, b) => b.breakdown.total - a.breakdown.total);
}

// ─── Placement options ──────────────────────────────────────────────────────

export interface Option {
  format: AdFormat;
  n: number; // insertions (or weeks) per month
  cost: number; // monthly
  utility: number;
}

export function maxUnitsPerMonth(pub: Publication, f: AdFormat): number {
  if (f.priceUnit === "month") return 1;
  if (f.priceUnit === "week") return 4;
  return Math.max(1, Math.round(pub.issuesPerMonth));
}

export function unitLabel(f: AdFormat, n: number): string {
  if (f.priceUnit === "month") return "per month";
  if (f.priceUnit === "week") return n === 1 ? "week / mo" : "weeks / mo";
  return n === 1 ? "insertion / mo" : "insertions / mo";
}

function utility(f: AdFormat, n: number, objective: Objective) {
  const o = objectiveById(objective);
  return Math.pow(f.sizeWeight, o.sizeExp) * Math.pow(n, o.freqExp);
}

export function options(pub: Publication, inputs: PlanInputs): Option[] {
  const out: Option[] = [];
  for (const f of channelFormats(pub, inputs.channel)) {
    for (let n = 1; n <= maxUnitsPerMonth(pub, f); n++) {
      out.push({ format: f, n, cost: f.price! * n, utility: utility(f, n, inputs.objective) });
    }
  }
  return out.sort((a, b) => a.cost - b.cost);
}

function bestUnder(opts: Option[], cap: number): Option | null {
  let best: Option | null = null;
  for (const o of opts) {
    if (o.cost > cap) continue;
    if (!best || o.utility > best.utility + 1e-9 || (Math.abs(o.utility - best.utility) < 1e-9 && o.cost < best.cost)) best = o;
  }
  return best;
}

// ─── Allocation (budget known) ──────────────────────────────────────────────

export interface AllocationResult {
  lines: PlanLine[];
  considered: ConsideredPublication[];
  total: number;
}

interface Working {
  s: Scored;
  opts: Option[];
  current: Option;
}

export function allocate(inputs: PlanInputs, monthlyBudget: number, opt: { exclude?: string[] } = {}): AllocationResult {
  const scored = scoreAll(inputs);
  const exclude = new Set(opt.exclude ?? []);
  const limit = focusById(inputs.focus).maxPubs;
  const considered: ConsideredPublication[] = [];

  const eligible = scored.filter((s) => {
    if (exclude.has(s.pub.id)) {
      considered.push({ publicationId: s.pub.id, score: s.breakdown.total, reason: "Removed from this plan." });
      return false;
    }
    if (!s.eligible) {
      considered.push({ publicationId: s.pub.id, score: s.breakdown.total, reason: s.ineligibleReason! });
      return false;
    }
    return true;
  });

  let chosen = eligible.slice(0, limit);
  const benched = eligible.slice(limit);
  const dropped = new Map<string, string>();

  // Drop publications whose smallest placement can't fit in their fair share.
  for (;;) {
    const w = chosen.map((c) => Math.pow(c.breakdown.total / 100, 2));
    const sum = w.reduce((a, b) => a + b, 0);
    const tooExpensive = chosen
      .map((c, i) => ({ c, share: (monthlyBudget * w[i]) / sum, min: options(c.pub, inputs)[0]?.cost ?? Infinity }))
      .filter((x) => x.min > x.share * 1.3);
    if (!tooExpensive.length || chosen.length <= 1) break;
    const victim = tooExpensive[tooExpensive.length - 1];
    dropped.set(victim.c.pub.id, `Smallest placement ($${victim.min.toLocaleString()}/mo) doesn't fit after higher-ranked publications.`);
    chosen = chosen.filter((c) => c !== victim.c);
  }

  const w = chosen.map((c) => Math.pow(c.breakdown.total / 100, 2));
  const wSum = w.reduce((a, b) => a + b, 0);
  let working: Working[] = chosen
    .map((s, i) => {
      const opts = options(s.pub, inputs);
      const share = (monthlyBudget * w[i]) / wSum;
      const current = bestUnder(opts, share * 1.1) ?? opts[0];
      return { s, opts, current };
    })
    .filter((x) => x.current);

  const total = () => working.reduce((a, x) => a + x.current.cost, 0);

  // Trim if over budget: downgrade lowest-ranked lines first, then drop.
  let guard = 0;
  while (total() > monthlyBudget && guard++ < 500) {
    let changed = false;
    for (let i = working.length - 1; i >= 0 && !changed; i--) {
      const x = working[i];
      const cheaper = bestUnder(x.opts.filter((o) => o.cost < x.current.cost), x.current.cost - 1);
      if (cheaper) {
        x.current = cheaper;
        changed = true;
      }
    }
    if (!changed) {
      const last = working[working.length - 1];
      if (!last) break;
      dropped.set(last.s.pub.id, `Smallest placement ($${last.opts[0].cost.toLocaleString()}/mo) exceeds the remaining budget.`);
      working = working.slice(0, -1);
    }
  }

  // Spend what's left on the highest-value improvements (bigger ad, more insertions, or another publication).
  const pool = [...benched, ...chosen.filter((c) => dropped.has(c.pub.id))];
  guard = 0;
  while (guard++ < 500) {
    const left = monthlyBudget - total();
    if (left <= 0) break;
    let best: { apply: () => void; value: number } | null = null;
    for (const x of working) {
      for (const o of x.opts) {
        const dc = o.cost - x.current.cost;
        const du = o.utility - x.current.utility;
        if (dc <= 0 || dc > left || du <= 1e-9) continue;
        const value = ((x.s.breakdown.total / 100) * du) / dc;
        if (!best || value > best.value) best = { value, apply: () => (x.current = o) };
      }
    }
    if (working.length < limit) {
      for (const s of pool) {
        if (working.some((x) => x.s.pub.id === s.pub.id)) continue;
        const opts = options(s.pub, inputs);
        const o = bestUnder(opts, left);
        if (!o) continue;
        const value = ((s.breakdown.total / 100) * o.utility * 1.15) / o.cost; // small bonus for broader coverage
        if (!best || value > best.value)
          best = {
            value,
            apply: () => {
              working.push({ s, opts, current: o });
              dropped.delete(s.pub.id);
            },
          };
      }
    }
    if (!best) break;
    best.apply();
  }

  working.sort((a, b) => b.s.breakdown.total - a.s.breakdown.total);
  const grand = total();
  const lines = working.map((x, i) => toLine(x.s, x.current, inputs, { share: grand ? x.current.cost / grand : 0, rank: i, count: working.length }));

  for (const s of eligible) {
    if (working.some((x) => x.s.pub.id === s.pub.id)) continue;
    considered.push({
      publicationId: s.pub.id,
      score: s.breakdown.total,
      reason: dropped.get(s.pub.id) ?? `Ranked below your top ${limit} (${focusById(inputs.focus).name.toLowerCase()} plan).`,
    });
  }
  considered.sort((a, b) => b.score - a.score);
  return { lines, considered, total: grand };
}

function cadence(pub: Publication, f: AdFormat, n: number): string {
  if (f.priceUnit === "month") return "for the full month";
  if (f.priceUnit === "week") return n >= 4 ? "every week" : `${n} week${n > 1 ? "s" : ""} each month`;
  const issues = Math.round(pub.issuesPerMonth);
  if (n >= issues) return "in every issue";
  if (issues === 4 && n === 2) return "every other week";
  if (n === 1) return "once a month";
  return `in ${n} of ${issues} issues each month`;
}

function toLine(s: Scored, o: Option, inputs: PlanInputs, ctx: { share: number; rank: number; count: number }): PlanLine {
  const obj = objectiveById(inputs.objective);
  const pct = Math.round(ctx.share * 100);
  const parts: string[] = [];
  parts.push(
    ctx.rank === 0 && ctx.count > 1
      ? `Largest share (${pct}%) because it is the strongest match for your targeting.`
      : `${pct}% of the monthly budget, weighted by its match score of ${s.breakdown.total}.`
  );
  parts.push(`Buys ${o.n > 1 ? `${o.n} × ` : ""}${o.format.name.toLowerCase()} ${cadence(s.pub, o.format, o.n)}.`);
  if (o.format.sizeWeight >= 1 && obj.sizeExp >= 0.9) parts.push("A large format suits an awareness goal.");
  else if (o.n > 1 && obj.freqExp >= 0.8) parts.push("Repetition is favored over size for your goal.");
  return {
    publicationId: s.pub.id,
    formatId: o.format.id,
    insertionsPerMonth: o.n,
    unitPrice: o.format.price!,
    priceStatus: o.format.priceStatus,
    score: s.breakdown.total,
    breakdown: s.breakdown,
    reasons: s.reasons,
    cautions: s.cautions,
    allocationNote: parts.join(" "),
  };
}

/** Build a line for a publication the advertiser adds manually. */
export function manualLine(pubId: string, inputs: PlanInputs, formatId?: string): PlanLine | null {
  const pub = publicationById(pubId);
  if (!pub) return null;
  const s = scorePublication(pub, inputs);
  const opts = options(pub, inputs);
  const pick = formatId ? opts.find((o) => o.format.id === formatId && o.n === 1) : bestUnder(opts, 700) ?? opts[0];
  if (!pick) return null;
  const line = toLine(s, pick, inputs, { share: 0, rank: 1, count: 2 });
  line.allocationNote = "Added manually.";
  line.manuallyEdited = true;
  return line;
}

// ─── Estimation (audience known, budget unknown) ────────────────────────────

const roundTo = (v: number, step: number) => Math.round(v / step) * step;

export function estimateBudget(inputs: PlanInputs): { monthly: number; basis: string } {
  const limit = focusById(inputs.focus).maxPubs;
  const eligible = scoreAll(inputs).filter((s) => s.eligible).slice(0, limit);
  if (!eligible.length) return { monthly: 0, basis: "No publications match this targeting." };
  const freqObj = FREQ_OBJECTIVES.includes(inputs.objective);
  const bigObj = inputs.objective === "awareness" || inputs.objective === "launch";
  let sum = 0;
  for (const s of eligible) {
    const score = s.breakdown.total;
    const targetWeight = score >= 80 ? (bigObj ? 1 : 0.55) : score >= 65 ? 0.55 : 0.3;
    const opts = options(s.pub, inputs);
    const formats = [...new Set(opts.map((o) => o.format))];
    const f = formats.reduce((a, b) => (Math.abs(b.sizeWeight - targetWeight) < Math.abs(a.sizeWeight - targetWeight) ? b : a));
    let n = 1;
    if (f.priceUnit === "week") n = freqObj ? 4 : 2;
    else if (f.priceUnit === "insertion") {
      const issues = Math.round(s.pub.issuesPerMonth);
      n = issues >= 4 ? (freqObj && score >= 75 ? 4 : 2) : issues === 2 ? (freqObj ? 2 : 1) : 1;
    }
    sum += f.price! * n;
  }
  return {
    monthly: roundTo(sum, 50),
    basis: `Based on a typical placement in each of the ${eligible.length} best-matching publications, sized to your goal (${objectiveById(inputs.objective).name.toLowerCase()}).`,
  };
}

export function buildPlan(inputs: PlanInputs) {
  let monthly = inputs.monthlyBudget ?? 0;
  let estimate: { monthly: number; basis: string } | null = null;
  if (inputs.mode === "audience" || !monthly) {
    estimate = estimateBudget(inputs);
    monthly = estimate.monthly;
  }
  const result = allocate(inputs, monthly);
  return { ...result, monthlyBudget: monthly, estimate };
}

export function scenarios(inputs: PlanInputs, monthly: number, exclude: string[] = []) {
  const levels = [
    { key: "lean", label: "Leaner", factor: 0.6 },
    { key: "current", label: "Current", factor: 1 },
    { key: "expanded", label: "Expanded", factor: 1.6 },
  ];
  return levels.map((l) => {
    const budget = l.factor === 1 ? monthly : roundTo(monthly * l.factor, 50);
    const r = allocate(inputs, budget, { exclude });
    return { ...l, budget, ...r };
  });
}

// ─── Plan analytics ─────────────────────────────────────────────────────────

export function lineMonthly(l: { unitPrice: number; insertionsPerMonth: number }) {
  return l.unitPrice * l.insertionsPerMonth;
}

export function planTotals(lines: { unitPrice: number; insertionsPerMonth: number }[], months: number) {
  const monthly = lines.reduce((a, l) => a + lineMonthly(l), 0);
  return { monthly, total: monthly * months };
}

export function coverage(lines: { publicationId: string }[], markets: string[]) {
  return markets.map((m) => {
    const pubs = lines
      .map((l) => publicationById(l.publicationId)!)
      .filter(Boolean)
      .map((p) => ({
        id: p.id,
        name: p.name,
        level: p.distribution.primary.includes(m) ? "core" : p.distribution.secondary.includes(m) ? "partial" : p.distribution.national ? "wide" : null,
      }))
      .filter((x) => x.level) as { id: string; name: string; level: "core" | "partial" | "wide" }[];
    return { market: m, pubs, covered: pubs.some((p) => p.level === "core") ? "core" : pubs.length ? "partial" : "none" };
  });
}

export function planCautions(inputs: PlanInputs): string[] {
  const out = ["All rates and publication profiles are sample data. Confirm with each publisher before booking."];
  out.push("Readership is not verified for any publication, so it is not used in scoring.");
  if (inputs.ageRange) out.push(`Age range (${inputs.ageRange[0]}–${inputs.ageRange[1]}) is recorded but not scored — publications have not provided verified age data.`);
  return out;
}

export { formatById };
