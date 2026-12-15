import type { Campaign, Submission, SubmissionStatus } from "./types";

export type Tone = "neutral" | "accent" | "good" | "warning" | "critical";

export const SUBMISSION_STATUS: Record<SubmissionStatus, { label: string; tone: Tone; description: string; step: number }> = {
  awaiting_fulfillment: {
    label: "Submitted",
    tone: "neutral",
    description: "You submitted this ad. Our team has not yet sent it to the publication.",
    step: 1,
  },
  sent: { label: "Sent to publication", tone: "accent", description: "Delivered to the publication. Waiting for them to acknowledge it.", step: 2 },
  received: { label: "Received", tone: "accent", description: "The publication acknowledged receipt. Not yet confirmed for a run date.", step: 3 },
  changes_requested: { label: "Changes requested", tone: "warning", description: "The publication asked for changes before it can run.", step: 3 },
  confirmed: { label: "Confirmed", tone: "good", description: "The publication confirmed it is scheduled to run.", step: 4 },
  published: { label: "Published", tone: "good", description: "Ran in the publication, verified with a proof or tear sheet.", step: 5 },
};

export const SUBMISSION_STEPS = ["Submitted", "Sent", "Received", "Confirmed", "Published"];

/** Allowed next statuses for the manual fulfillment workflow. */
export const NEXT_STATUSES: Record<SubmissionStatus, SubmissionStatus[]> = {
  awaiting_fulfillment: ["sent"],
  sent: ["received", "changes_requested"],
  received: ["confirmed", "changes_requested"],
  changes_requested: ["sent"],
  confirmed: ["published"],
  published: [],
};

export type CampaignStage = "needs_creative" | "ready" | "submitted" | "action_needed" | "running" | "completed";

export const CAMPAIGN_STAGE: Record<CampaignStage, { label: string; tone: Tone }> = {
  needs_creative: { label: "Needs creative", tone: "warning" },
  ready: { label: "Ready to submit", tone: "accent" },
  submitted: { label: "Awaiting confirmation", tone: "neutral" },
  action_needed: { label: "Action needed", tone: "critical" },
  running: { label: "Confirmed", tone: "good" },
  completed: { label: "Completed", tone: "good" },
};

export function campaignStage(c: Campaign, subs: Submission[]): CampaignStage {
  const mine = subs.filter((s) => s.campaignId === c.id);
  if (!mine.length) {
    const included = c.lines.filter((l) => l.included);
    return included.length && included.every((l) => l.fileId) ? "ready" : "needs_creative";
  }
  if (mine.some((s) => s.status === "changes_requested")) return "action_needed";
  if (mine.every((s) => s.status === "published")) return "completed";
  if (mine.some((s) => s.status === "confirmed" || s.status === "published")) return "running";
  return "submitted";
}
