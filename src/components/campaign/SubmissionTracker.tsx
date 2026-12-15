"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import type { Submission, SubmissionStatus } from "@/lib/types";
import { NEXT_STATUSES, SUBMISSION_STATUS, SUBMISSION_STEPS } from "@/lib/status";
import { dateTime } from "@/lib/format";
import { Badge, Button, Input, cx } from "@/components/ui";

export function StatusSteps({ status }: { status: SubmissionStatus }) {
  const step = SUBMISSION_STATUS[status].step;
  const issue = status === "changes_requested";
  return (
    <ol className="flex items-center gap-1" aria-label={`Status: ${SUBMISSION_STATUS[status].label}`}>
      {SUBMISSION_STEPS.map((label, i) => {
        const done = i + 1 <= step;
        return (
          <li key={label} className="flex items-center gap-1" title={label}>
            <span
              className={cx(
                "grid h-4 w-4 place-items-center rounded-full border text-white",
                done ? (issue && i + 1 === step ? "border-warning bg-warning" : "border-ink bg-ink") : "border-line-strong bg-surface"
              )}
            >
              {done && <Check size={10} strokeWidth={3} />}
            </span>
            {i < SUBMISSION_STEPS.length - 1 && <span className={cx("h-px w-4 sm:w-6", i + 1 < step ? "bg-ink" : "bg-line-strong")} />}
          </li>
        );
      })}
    </ol>
  );
}

const ACTION_LABEL: Record<SubmissionStatus, string> = {
  awaiting_fulfillment: "Submitted",
  sent: "Mark sent to publication",
  received: "Mark received",
  changes_requested: "Changes requested",
  confirmed: "Mark confirmed",
  published: "Mark published",
};

/** Manual fulfillment controls — used by the operations team until publisher integrations exist. */
export function FulfillmentControls({ sub }: { sub: Submission }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const next = NEXT_STATUSES[sub.status];
  if (!next.length) return null;
  async function move(status: SubmissionStatus) {
    setBusy(true);
    await fetch(`/api/submissions/${sub.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status, note }) });
    setNote("");
    setBusy(false);
    router.refresh();
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="w-48">
        <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note (optional)" className="h-7 text-[12.5px]" aria-label="Status note" />
      </div>
      {next.map((s) => (
        <Button key={s} size="sm" variant={s === "changes_requested" ? "ghost" : "secondary"} disabled={busy} onClick={() => move(s)}>
          {ACTION_LABEL[s]}
        </Button>
      ))}
    </div>
  );
}

export function SubmissionHistory({ sub }: { sub: Submission }) {
  return (
    <ol className="space-y-1.5 border-l border-line pl-3">
      {[...sub.history].reverse().map((h, i) => (
        <li key={i} className="text-[12px]">
          <span className="font-medium text-ink-2">{SUBMISSION_STATUS[h.status].label}</span>
          <span className="text-ink-3"> · {dateTime(h.at)}</span>
          {h.note && <div className="text-ink-3">{h.note}</div>}
        </li>
      ))}
    </ol>
  );
}

export function SubmissionBadge({ status }: { status: SubmissionStatus }) {
  const s = SUBMISSION_STATUS[status];
  return (
    <Badge tone={s.tone} dot>
      {s.label}
    </Badge>
  );
}
