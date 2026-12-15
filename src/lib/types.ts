// ─── Data provenance ────────────────────────────────────────────────────────
// Every fact about a publication carries a status so the UI can say plainly
// whether it was verified with the publisher, estimated, sample, or missing.
export type DataStatus = "verified" | "estimate" | "sample" | "missing";

export type Channel = "print" | "digital";
export type Frequency = "weekly" | "biweekly" | "monthly";

export interface AdFormat {
  id: string;
  name: string; // "Full page", "Half page (horizontal)"
  channel: Channel;
  /** Trim size for print (inches) or pixel size for digital. */
  dimensions?: { w: number; h: number; unit: "in" | "px" };
  bleed?: boolean;
  fileTypes: string[]; // ["PDF", "JPG", "PNG"]
  minDpi?: number;
  specNotes?: string;
  /** Price per unit. null = publisher has not provided a rate. */
  price: number | null;
  priceStatus: DataStatus;
  priceUnit: "insertion" | "week" | "month";
  /** Relative visual weight vs. a full page (1.0). Used for planning only. */
  sizeWeight: number;
}

export interface Publication {
  id: string;
  name: string;
  monogram: string;
  brandColor: string;
  kind: "magazine" | "newspaper" | "shopper" | "digital";
  frequency: Frequency;
  issuesPerMonth: number;
  description: string;
  /** True when the record is fictional, created only to demo the engine. */
  fictional: boolean;
  distribution: {
    primary: string[]; // market ids
    secondary: string[];
    national?: boolean; // distributed widely beyond local markets
    method: string;
    status: DataStatus;
  };
  audiences: { tag: string; strength: "primary" | "secondary" }[];
  audienceStatus: DataStatus;
  categoryAffinity: string[]; // business categories that fit this readership
  readership: { value: number | null; status: DataStatus; source?: string };
  formats: AdFormat[];
  inventory: { status: "open" | "limited" | "waitlist"; note: string; dataStatus: DataStatus };
  materialsDeadline: string;
  contact: { name?: string; email?: string; phone?: string; status: DataStatus };
  website?: string;
  submission: { method: "manual" | "email" | "portal"; note: string };
  notes: string[];
}

// ─── Planning ───────────────────────────────────────────────────────────────
export type PlanMode = "budget" | "audience";
export type Objective = "awareness" | "leads" | "event" | "launch" | "promotion" | "hiring";
export type Focus = "focused" | "balanced" | "broad";
export type ChannelPref = "print" | "digital" | "both";

export interface PlanInputs {
  mode: PlanMode;
  businessName?: string;
  category: string;
  markets: string[];
  audiences: string[];
  ageRange?: [number, number] | null;
  audienceDescription?: string;
  objective: Objective;
  channel: ChannelPref;
  focus: Focus;
  durationMonths: number;
  /** Monthly budget. Required in budget mode; set from the estimate in audience mode. */
  monthlyBudget?: number | null;
}

export interface ScoreBreakdown {
  geo: number; // 0..1
  audience: number;
  category: number;
  fit: number;
  total: number; // 0..100
}

export interface PlanLine {
  publicationId: string;
  formatId: string;
  insertionsPerMonth: number;
  unitPrice: number;
  priceStatus: DataStatus;
  score: number;
  breakdown: ScoreBreakdown;
  reasons: string[];
  cautions: string[];
  allocationNote: string;
  manuallyEdited?: boolean;
}

export interface ConsideredPublication {
  publicationId: string;
  score: number;
  reason: string;
}

export type PlanStatus = "draft" | "approved";

export interface MediaPlan {
  id: string;
  name: string;
  status: PlanStatus;
  inputs: PlanInputs;
  lines: PlanLine[];
  considered: ConsideredPublication[];
  estimatedMonthlyBudget?: number | null; // audience mode: what the engine proposed
  durationMonths: number;
  campaignId?: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Execution ──────────────────────────────────────────────────────────────
export type SubmissionStatus =
  | "awaiting_fulfillment" // advertiser submitted; our team has not yet sent it
  | "sent" // sent to the publication
  | "received" // publication acknowledged receipt
  | "changes_requested"
  | "confirmed" // publication confirmed run dates
  | "published"; // ran, verified by tear sheet / proof

export interface SubmissionEvent {
  status: SubmissionStatus;
  at: string;
  note?: string;
}

export interface Submission {
  id: string;
  campaignId: string;
  publicationId: string;
  formatId: string;
  fileId: string;
  status: SubmissionStatus;
  history: SubmissionEvent[];
  createdAt: string;
}

export interface CampaignLine {
  publicationId: string;
  formatId: string;
  insertionsPerMonth: number;
  unitPrice: number;
  priceStatus: DataStatus;
  fileId?: string | null;
  included: boolean;
}

export interface Campaign {
  id: string;
  name: string;
  planId: string;
  durationMonths: number;
  startMonth: string; // YYYY-MM
  lines: CampaignLine[];
  submittedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  activity: { at: string; text: string }[];
}

export interface Asset {
  id: string;
  name: string;
  mime: string;
  size: number;
  storedAs: string;
  width?: number | null; // pixels, images only
  height?: number | null;
  pdfPageInches?: { w: number; h: number } | null;
  createdAt: string;
}

export interface Settings {
  businessName: string;
  category: string;
  defaultMarkets: string[];
  contactName: string;
  contactEmail: string;
}

export interface DB {
  plans: MediaPlan[];
  campaigns: Campaign[];
  submissions: Submission[];
  assets: Asset[];
  settings: Settings;
}
