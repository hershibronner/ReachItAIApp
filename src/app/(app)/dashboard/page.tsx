import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { read } from "@/lib/db";
import { planTotals, lineMonthly } from "@/lib/engine";
import { publicationById } from "@/lib/publications";
import { CAMPAIGN_STAGE, campaignStage } from "@/lib/status";
import { date, usd } from "@/lib/format";
import { Badge, Card, CardHeader, EmptyState, LinkButton, Page, PageHeader, Stat } from "@/components/ui";

export const dynamic = "force-dynamic";

export default function Dashboard() {
  const db = read();
  const stages = db.campaigns.map((c) => ({ c, stage: campaignStage(c, db.submissions) }));
  const active = stages.filter((s) => s.stage !== "completed");
  const committed = db.campaigns.reduce((a, c) => a + planTotals(c.lines.filter((l) => l.included), c.durationMonths).total, 0);
  const drafts = db.plans.filter((p) => p.status === "draft");
  const pending = db.submissions.filter((s) => ["awaiting_fulfillment", "sent", "received"].includes(s.status));

  const byPub = new Map<string, number>();
  for (const c of db.campaigns) for (const l of c.lines) if (l.included) byPub.set(l.publicationId, (byPub.get(l.publicationId) ?? 0) + lineMonthly(l) * c.durationMonths);
  const spend = [...byPub.entries()].sort((a, b) => b[1] - a[1]);
  const maxSpend = spend[0]?.[1] ?? 1;

  const todo = [
    ...stages.filter((s) => s.stage === "needs_creative").map((s) => ({ href: `/campaigns/${s.c.id}`, text: `Upload ads for ${s.c.name}` })),
    ...stages.filter((s) => s.stage === "ready").map((s) => ({ href: `/campaigns/${s.c.id}`, text: `Submit ${s.c.name}` })),
    ...stages.filter((s) => s.stage === "action_needed").map((s) => ({ href: `/campaigns/${s.c.id}`, text: `A publication requested changes on ${s.c.name}` })),
    ...drafts.slice(0, 3).map((p) => ({ href: `/planner/${p.id}`, text: `Review and approve “${p.name}”` })),
  ];

  if (!db.plans.length && !db.campaigns.length) {
    return (
      <Page>
        <PageHeader title="Dashboard" />
        <Card className="mt-6">
          <EmptyState
            icon={<Compass size={18} />}
            title="Start with a media plan"
            description="Tell us your budget or who you want to reach. Your plans, campaigns and spending will show up here."
            action={<LinkButton href="/planner" variant="primary">Open the Media Planner</LinkButton>}
          />
        </Card>
      </Page>
    );
  }

  return (
    <Page>
      <PageHeader title="Dashboard" description="Your plans, campaigns and where every ad stands." actions={<LinkButton href="/planner" variant="primary">New media plan</LinkButton>} />

      <Card className="mt-6 grid grid-cols-2 gap-6 p-5 sm:grid-cols-4 sm:p-6">
        <Stat label="Committed spend" value={usd(committed)} hint="across approved campaigns" />
        <Stat label="Active campaigns" value={active.length} />
        <Stat label="Draft plans" value={drafts.length} />
        <Stat label="Awaiting publisher" value={pending.length} hint="submitted, not yet confirmed" />
      </Card>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Campaigns" action={<Link href="/campaigns" className="text-[12.5px] text-ink-3 hover:text-ink">View all</Link>} />
            {db.campaigns.length ? (
              <ul className="divide-y divide-line">
                {stages.slice(0, 6).map(({ c, stage }) => {
                  const st = CAMPAIGN_STAGE[stage];
                  const subs = db.submissions.filter((s) => s.campaignId === c.id);
                  const confirmed = subs.filter((s) => s.status === "confirmed" || s.status === "published").length;
                  return (
                    <li key={c.id}>
                      <Link href={`/campaigns/${c.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-subtle/60">
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-[13.5px] font-medium">{c.name}</div>
                          <div className="text-[12px] text-ink-3">
                            {c.lines.filter((l) => l.included).length} publications
                            {subs.length ? ` · ${confirmed} of ${subs.length} confirmed` : ""}
                          </div>
                        </div>
                        <Badge tone={st.tone} dot>
                          {st.label}
                        </Badge>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-5 py-6 text-[13px] text-ink-3">No campaigns yet. Approve a media plan to create one.</p>
            )}
          </Card>

          <Card>
            <CardHeader title="Spending by publication" description="Committed campaign totals (sample rates)." />
            {spend.length ? (
              <ul className="space-y-3 px-5 py-4">
                {spend.map(([id, v]) => (
                  <li key={id} className="grid grid-cols-[150px_1fr_80px] items-center gap-3 text-[12.5px]" title={`${publicationById(id)?.name}: ${usd(v)}`}>
                    <span className="truncate text-ink-2">{publicationById(id)?.name}</span>
                    <div className="h-2 rounded-full bg-subtle">
                      <div className="h-full rounded-full bg-accent" style={{ width: `${(v / maxSpend) * 100}%` }} />
                    </div>
                    <span className="tnum text-right font-medium">{usd(v)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-6 text-[13px] text-ink-3">Spending appears once a plan is approved.</p>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Next steps" />
            {todo.length ? (
              <ul className="divide-y divide-line">
                {todo.slice(0, 6).map((t) => (
                  <li key={t.text}>
                    <Link href={t.href} className="group flex items-center gap-2 px-5 py-3 text-[13px] hover:bg-subtle/60">
                      <span className="flex-1">{t.text}</span>
                      <ArrowRight size={14} className="text-ink-4 group-hover:text-ink" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-5 py-6 text-[13px] text-ink-3">You&apos;re all caught up.</p>
            )}
          </Card>
          <Card>
            <CardHeader title="Recent plans" action={<Link href="/planner" className="text-[12.5px] text-ink-3 hover:text-ink">All plans</Link>} />
            <ul className="divide-y divide-line">
              {db.plans.slice(0, 5).map((p) => (
                <li key={p.id}>
                  <Link href={`/planner/${p.id}`} className="flex items-center gap-3 px-5 py-3 hover:bg-subtle/60">
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-medium">{p.name}</div>
                      <div className="text-[12px] text-ink-3">
                        {usd(planTotals(p.lines, p.durationMonths).monthly)}/mo · {date(p.updatedAt)}
                      </div>
                    </div>
                    <Badge tone={p.status === "approved" ? "good" : "neutral"}>{p.status === "approved" ? "Approved" : "Draft"}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </Page>
  );
}
