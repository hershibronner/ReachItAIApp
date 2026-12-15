"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, CircleAlert, CircleHelp, FileText, Loader2, Send, ChevronDown } from "lucide-react";
import type { Asset, Campaign, CampaignLine, MediaPlan, Submission } from "@/lib/types";
import { publicationById } from "@/lib/publications";
import { lineMonthly, planTotals } from "@/lib/engine";
import { checkSpec, type SpecCheck } from "@/lib/specs";
import { CAMPAIGN_STAGE, SUBMISSION_STATUS, campaignStage } from "@/lib/status";
import { bytes, date, dateTime, monthLabel, usd } from "@/lib/format";
import { Badge, Button, Card, CardHeader, DataTag, Monogram, SampleNotice, Select, Stat, cx } from "@/components/ui";
import { Uploader } from "@/components/Uploader";
import { FulfillmentControls, StatusSteps, SubmissionBadge, SubmissionHistory } from "./SubmissionTracker";

function SpecResult({ check }: { check: SpecCheck }) {
  const Icon = check.level === "ok" ? Check : check.level === "warn" ? CircleAlert : CircleHelp;
  const color = check.level === "ok" ? "text-good" : check.level === "warn" ? "text-warning" : "text-ink-3";
  return (
    <div className={cx("flex gap-1.5 text-[12px]", color)}>
      <Icon size={13} className="mt-0.5 shrink-0" />
      <span>{check.messages.join(" ")}</span>
    </div>
  );
}

export function Thumb({ asset, size = 40 }: { asset: Asset; size?: number }) {
  return asset.mime.startsWith("image/") ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/api/files/${asset.id}`} alt="" className="shrink-0 rounded border border-line bg-subtle object-cover" style={{ width: size, height: size }} />
  ) : (
    <span className="grid shrink-0 place-items-center rounded border border-line bg-subtle text-ink-3" style={{ width: size, height: size }}>
      <FileText size={size * 0.45} />
    </span>
  );
}

function nextMonths(n = 12) {
  const out: string[] = [];
  const d = new Date();
  for (let i = 0; i < n; i++) {
    const x = new Date(d.getFullYear(), d.getMonth() + i, 1);
    out.push(`${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}

export function CampaignWorkspace({ campaign: initial, plan, submissions, assets: initialAssets }: { campaign: Campaign; plan: MediaPlan | null; submissions: Submission[]; assets: Asset[] }) {
  const router = useRouter();
  const [campaign, setCampaign] = useState(initial);
  const [assets, setAssets] = useState(initialAssets);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [openSub, setOpenSub] = useState<string | null>(null);
  const latest = useRef(campaign);
  latest.current = campaign;

  const submitted = !!campaign.submittedAt;
  const stage = campaignStage(campaign, submissions);
  const included = campaign.lines.filter((l) => l.included);
  const totals = planTotals(included, campaign.durationMonths);
  const assetById = (id?: string | null) => assets.find((a) => a.id === id);

  async function patch(body: Partial<Omit<Campaign, "activity">> & { activity?: string }) {
    const res = await fetch(`/api/campaigns/${campaign.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await res.json();
    if (res.ok) setCampaign(data);
    else setError(data.error);
  }

  const setLines = (lines: CampaignLine[]) => {
    setCampaign({ ...campaign, lines });
    patch({ lines });
  };

  const onUploaded = (a: Asset) => {
    setAssets((xs) => [a, ...xs]);
    // Attach new files to every included publication that has no ad yet.
    const lines = latest.current.lines.map((l) => (l.included && !l.fileId ? { ...l, fileId: a.id } : l));
    latest.current = { ...latest.current, lines };
    setCampaign(latest.current);
    patch({ lines, activity: `Uploaded ${a.name}.` });
  };

  const checks = campaign.lines.map((l) => {
    const pub = publicationById(l.publicationId)!;
    const f = pub.formats.find((x) => x.id === l.formatId)!;
    const a = assetById(l.fileId);
    return a ? checkSpec(a, f) : null;
  });
  const readyCount = included.filter((l) => assetById(l.fileId)).length;
  const warnCount = campaign.lines.filter((l, i) => l.included && checks[i]?.level === "warn").length;
  const canSubmit = included.length > 0 && readyCount === included.length;

  async function submit() {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/campaigns/${campaign.id}/submit`, { method: "POST" });
    const data = await res.json();
    setBusy(false);
    setConfirming(false);
    if (!res.ok) return setError(data.error);
    router.refresh();
  }

  const stageInfo = CAMPAIGN_STAGE[stage];
  const campaignAssets = assets.filter((a) => campaign.lines.some((l) => l.fileId === a.id));

  return (
    <div className="mx-auto w-full max-w-[1280px] px-5 py-8 sm:px-8">
      <Link href="/campaigns" className="inline-flex items-center gap-1.5 text-[13px] text-ink-3 hover:text-ink">
        <ArrowLeft size={14} /> Campaigns
      </Link>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-1.5 flex items-center gap-2">
            <Badge tone={stageInfo.tone} dot>
              {stageInfo.label}
            </Badge>
            {plan && (
              <Link href={`/planner/${plan.id}`} className="text-[12.5px] text-ink-3 hover:text-ink hover:underline">
                From plan: {plan.name}
              </Link>
            )}
          </div>
          <h1 className="text-[24px] leading-tight font-semibold tracking-[-0.02em]">{campaign.name}</h1>
        </div>
      </div>

      <Card className="mt-6 grid grid-cols-2 gap-6 p-5 sm:grid-cols-4 sm:p-6">
        <Stat label="Monthly spend" value={usd(totals.monthly)} />
        <Stat label="Campaign total" value={usd(totals.total)} hint={`${campaign.durationMonths} months`} />
        <Stat label="Publications" value={included.length} />
        <div>
          <div className="text-[12px] font-medium text-ink-3">Starts</div>
          {submitted ? (
            <div className="mt-1 text-[22px] font-semibold tracking-[-0.01em]">{monthLabel(campaign.startMonth)}</div>
          ) : (
            <Select value={campaign.startMonth} onChange={(e) => patch({ startMonth: e.target.value })} className="mt-1.5 h-9 font-medium" aria-label="Start month">
              {nextMonths().map((m) => (
                <option key={m} value={m}>
                  {monthLabel(m)}
                </option>
              ))}
            </Select>
          )}
        </div>
      </Card>

      {error && <p className="mt-4 rounded-md bg-critical-soft px-3 py-2 text-[13px] text-critical">{error}</p>}

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          {!submitted ? (
            <>
              {/* Step 1 */}
              <Card>
                <CardHeader
                  title={
                    <span className="flex items-center gap-2">
                      <StepNum n={1} done={assets.length > 0 && readyCount > 0} /> Upload your advertisement
                    </span>
                  }
                  description="New files are attached to every publication that doesn't have an ad yet. You can change this below."
                />
                <div className="p-5">
                  <Uploader onUploaded={onUploaded} compact />
                </div>
              </Card>

              {/* Step 2 */}
              <Card>
                <CardHeader
                  title={
                    <span className="flex items-center gap-2">
                      <StepNum n={2} done={canSubmit} /> Choose publications &amp; match ads
                    </span>
                  }
                  description="Each publication has its own size and file requirements. We check what we can automatically."
                />
                <ul className="divide-y divide-line">
                  {campaign.lines.map((l, i) => {
                    const pub = publicationById(l.publicationId)!;
                    const f = pub.formats.find((x) => x.id === l.formatId)!;
                    return (
                      <li key={l.publicationId} className={cx("px-5 py-4", !l.included && "opacity-55")}>
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={l.included}
                            onChange={() => setLines(campaign.lines.map((x, j) => (j === i ? { ...x, included: !x.included } : x)))}
                            className="mt-2.5 h-3.5 w-3.5 accent-[var(--color-accent)]"
                            aria-label={`Include ${pub.name}`}
                          />
                          <Monogram text={pub.monogram} color={pub.brandColor} size={32} />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                              <div className="text-[13.5px] font-semibold">{pub.name}</div>
                              <div className="tnum text-[13px] font-medium">
                                {usd(lineMonthly(l))}
                                <span className="font-normal text-ink-3">/mo</span>
                              </div>
                            </div>
                            <div className="text-[12.5px] text-ink-3">
                              {l.insertionsPerMonth > 1 ? `${l.insertionsPerMonth} × ` : ""}
                              {f.name}
                              {f.dimensions && ` · ${f.dimensions.w} × ${f.dimensions.h} ${f.dimensions.unit}`}
                              {f.bleed && " · bleed"} · {f.fileTypes.join("/")}
                              {f.minDpi && ` · ${f.minDpi} dpi`}
                            </div>
                            {l.included && (
                              <div className="mt-2.5 flex flex-col gap-2 sm:flex-row sm:items-center">
                                <Select
                                  value={l.fileId ?? ""}
                                  onChange={(e) => setLines(campaign.lines.map((x, j) => (j === i ? { ...x, fileId: e.target.value || null } : x)))}
                                  className="h-8 text-[12.5px] sm:w-64"
                                  aria-label={`Ad file for ${pub.name}`}
                                >
                                  <option value="">{assets.length ? "Choose an ad file…" : "Upload an ad first"}</option>
                                  {assets.map((a) => (
                                    <option key={a.id} value={a.id}>
                                      {a.name}
                                    </option>
                                  ))}
                                </Select>
                                {checks[i] && <SpecResult check={checks[i]!} />}
                              </div>
                            )}
                            {f.specNotes && l.included && <div className="mt-1.5 text-[12px] text-ink-3">Publisher note: {f.specNotes}</div>}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </Card>

              {/* Step 3 */}
              <Card>
                <CardHeader
                  title={
                    <span className="flex items-center gap-2">
                      <StepNum n={3} done={false} /> Review &amp; submit
                    </span>
                  }
                />
                <div className="space-y-4 p-5">
                  <div className="grid grid-cols-1 gap-4 text-[13px] sm:grid-cols-3">
                    <div>
                      <div className="text-[12px] text-ink-3">Ready</div>
                      <div className="font-medium">
                        {readyCount} of {included.length} publications have an ad
                      </div>
                    </div>
                    <div>
                      <div className="text-[12px] text-ink-3">Spec warnings</div>
                      <div className={cx("font-medium", warnCount > 0 && "text-warning")}>{warnCount ? `${warnCount} to review` : "None"}</div>
                    </div>
                    <div>
                      <div className="text-[12px] text-ink-3">Commitment</div>
                      <div className="tnum font-medium">
                        {usd(totals.total)} over {campaign.durationMonths} mo
                      </div>
                    </div>
                  </div>
                  <div className="rounded-lg bg-subtle px-4 py-3 text-[12.5px] text-ink-2">
                    <p className="font-medium text-ink">What happens when you submit</p>
                    <p className="mt-1">
                      None of these publications have a direct integration yet, so your ads go to our fulfillment team, who send them to each publication and
                      track their response. <strong className="font-medium text-ink">Submitting is not the same as being published</strong> — each ad is marked
                      confirmed only when the publication confirms its run date, and published only once we have proof it ran.
                    </p>
                  </div>
                  {warnCount > 0 && (
                    <p className="flex items-start gap-1.5 text-[12.5px] text-warning">
                      <CircleAlert size={14} className="mt-0.5 shrink-0" /> Some files don&apos;t match the publication&apos;s specs. You can still submit; the
                      publication may ask for changes.
                    </p>
                  )}
                  {confirming ? (
                    <div className="flex flex-wrap items-center justify-end gap-2 rounded-lg border border-line px-4 py-3">
                      <span className="mr-auto text-[13px]">
                        Submit ads to {included.length} publication{included.length > 1 ? "s" : ""}?
                      </span>
                      <Button variant="ghost" onClick={() => setConfirming(false)} disabled={busy}>
                        Cancel
                      </Button>
                      <Button variant="primary" onClick={submit} disabled={busy}>
                        {busy ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Confirm &amp; submit
                      </Button>
                    </div>
                  ) : (
                    <div className="flex justify-end">
                      <Button variant="primary" size="lg" disabled={!canSubmit} onClick={() => setConfirming(true)}>
                        <Send size={15} /> Submit to {included.length} publication{included.length === 1 ? "" : "s"}
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            </>
          ) : (
            <Card>
              <CardHeader title="Publication status" description={`Submitted ${date(campaign.submittedAt!)}. Each publication confirms separately.`} />
              <ul className="divide-y divide-line">
                {submissions.map((s) => {
                  const pub = publicationById(s.publicationId)!;
                  const f = pub.formats.find((x) => x.id === s.formatId);
                  const a = assetById(s.fileId);
                  const open = openSub === s.id;
                  return (
                    <li key={s.id} className="px-5 py-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <Monogram text={pub.monogram} color={pub.brandColor} size={30} />
                        <div className="min-w-0 flex-1">
                          <div className="text-[13.5px] font-semibold">{pub.name}</div>
                          <div className="truncate text-[12px] text-ink-3">
                            {f?.name} · {a?.name ?? "file"}
                          </div>
                        </div>
                        <StatusSteps status={s.status} />
                        <SubmissionBadge status={s.status} />
                        <button onClick={() => setOpenSub(open ? null : s.id)} className="rounded p-1 text-ink-3 hover:bg-black/5" aria-label="Details" aria-expanded={open}>
                          <ChevronDown size={15} className={cx("transition-transform", open && "rotate-180")} />
                        </button>
                      </div>
                      <p className="mt-2 pl-[42px] text-[12.5px] text-ink-2">{SUBMISSION_STATUS[s.status].description}</p>
                      {open && (
                        <div className="animate-in mt-3 space-y-4 pl-[42px]">
                          <SubmissionHistory sub={s} />
                          <div className="rounded-lg border border-dashed border-line-strong px-3 py-2.5">
                            <div className="mb-2 text-[11.5px] font-medium tracking-wide text-ink-3 uppercase">Fulfillment (operations)</div>
                            <FulfillmentControls sub={s} />
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Spend by publication" />
            <ul className="space-y-3 px-5 py-4">
              {included.map((l) => {
                const pub = publicationById(l.publicationId)!;
                const v = lineMonthly(l);
                return (
                  <li key={l.publicationId}>
                    <div className="flex justify-between text-[12.5px]">
                      <span className="truncate">{pub.name}</span>
                      <span className="tnum flex items-center gap-1.5 text-ink-2">
                        {usd(v * campaign.durationMonths)} <DataTag status={l.priceStatus} />
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 rounded-full bg-subtle">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${(v / (totals.monthly || 1)) * 100}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </Card>
          {campaignAssets.length > 0 && (
            <Card>
              <CardHeader title="Files" />
              <ul className="space-y-2.5 px-5 py-4">
                {campaignAssets.map((a) => (
                  <li key={a.id} className="flex items-center gap-2.5">
                    <Thumb asset={a} size={32} />
                    <a href={`/api/files/${a.id}`} target="_blank" className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] font-medium hover:underline">{a.name}</div>
                      <div className="text-[11.5px] text-ink-3">
                        {bytes(a.size)}
                        {a.width ? ` · ${a.width}×${a.height}px` : ""}
                      </div>
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          )}
          <Card>
            <CardHeader title="Activity" />
            <ol className="space-y-3 px-5 py-4">
              {campaign.activity.slice(0, 12).map((a, i) => (
                <li key={i} className="text-[12.5px]">
                  <div className="text-ink-2">{a.text}</div>
                  <div className="text-[11.5px] text-ink-3">{dateTime(a.at)}</div>
                </li>
              ))}
            </ol>
          </Card>
          <SampleNotice>Rates are sample data. Final costs are confirmed by each publication.</SampleNotice>
        </div>
      </div>
    </div>
  );
}

function StepNum({ n, done }: { n: number; done: boolean }) {
  return (
    <span className={cx("grid h-5 w-5 place-items-center rounded-full text-[11px] font-semibold", done ? "bg-good text-white" : "bg-subtle text-ink-2 ring-1 ring-line-strong")}>
      {done ? <Check size={11} strokeWidth={3} /> : n}
    </span>
  );
}
