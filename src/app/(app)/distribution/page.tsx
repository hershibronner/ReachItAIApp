import Link from "next/link";
import { Send } from "lucide-react";
import { read } from "@/lib/db";
import { publicationById } from "@/lib/publications";
import { SUBMISSION_STATUS } from "@/lib/status";
import { date } from "@/lib/format";
import type { SubmissionStatus } from "@/lib/types";
import { Card, EmptyState, LinkButton, Monogram, Page, PageHeader, cx } from "@/components/ui";
import { FulfillmentControls, StatusSteps, SubmissionBadge } from "@/components/campaign/SubmissionTracker";

export const dynamic = "force-dynamic";

const FILTERS: { id: string; label: string; match: (s: SubmissionStatus) => boolean }[] = [
  { id: "all", label: "All", match: () => true },
  { id: "pending", label: "Awaiting confirmation", match: (s) => ["awaiting_fulfillment", "sent", "received"].includes(s) },
  { id: "changes", label: "Changes requested", match: (s) => s === "changes_requested" },
  { id: "confirmed", label: "Confirmed", match: (s) => s === "confirmed" },
  { id: "published", label: "Published", match: (s) => s === "published" },
];

export default async function Distribution({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f = "all" } = await searchParams;
  const db = read();
  const filter = FILTERS.find((x) => x.id === f) ?? FILTERS[0];
  const subs = db.submissions.filter((s) => filter.match(s.status)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return (
    <Page wide>
      <PageHeader
        title="Distribution"
        description="Every ad submitted to a publication, and where it stands. Submitted is not published — publications confirm each placement individually."
      />
      <div className="mt-6 flex flex-wrap gap-1.5">
        {FILTERS.map((x) => {
          const n = db.submissions.filter((s) => x.match(s.status)).length;
          return (
            <Link
              key={x.id}
              href={x.id === "all" ? "/distribution" : `/distribution?f=${x.id}`}
              className={cx("rounded-full border px-3 py-1 text-[12.5px]", x.id === filter.id ? "border-ink bg-ink text-white" : "border-line-strong bg-surface text-ink-2 hover:text-ink")}
            >
              {x.label} <span className="tnum opacity-60">{n}</span>
            </Link>
          );
        })}
      </div>
      <Card className="mt-4 overflow-hidden">
        {subs.length ? (
          <ul className="divide-y divide-line">
            {subs.map((s) => {
              const pub = publicationById(s.publicationId)!;
              const c = db.campaigns.find((x) => x.id === s.campaignId);
              return (
                <li key={s.id} className="flex flex-col gap-3 px-5 py-4 xl:flex-row xl:items-center">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Monogram text={pub.monogram} color={pub.brandColor} size={30} />
                    <div className="min-w-0">
                      <div className="text-[13.5px] font-semibold">{pub.name}</div>
                      <div className="truncate text-[12px] text-ink-3">
                        <Link href={`/campaigns/${s.campaignId}`} className="hover:underline">
                          {c?.name}
                        </Link>{" "}
                        · submitted {date(s.createdAt)} · via {pub.submission.method === "email" ? "email" : "manual fulfillment"}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <StatusSteps status={s.status} />
                    <SubmissionBadge status={s.status} />
                  </div>
                  <div className="xl:w-[420px] xl:text-right">
                    <div className="xl:inline-block">
                      <FulfillmentControls sub={s} />
                    </div>
                    {s.status === "published" && <span className="text-[12px] text-ink-3">{SUBMISSION_STATUS.published.description}</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState
            icon={<Send size={18} />}
            title={db.submissions.length ? "Nothing in this view" : "No submissions yet"}
            description={db.submissions.length ? "Try another filter." : "When you submit a campaign's ads, each publication's status is tracked here."}
            action={!db.submissions.length && <LinkButton href="/campaigns">Go to campaigns</LinkButton>}
          />
        )}
      </Card>
      <p className="mt-4 text-[12.5px] text-ink-3">
        Fulfillment controls are for the operations team. No publication has a live integration yet; statuses are updated manually as publishers respond.
      </p>
    </Page>
  );
}
