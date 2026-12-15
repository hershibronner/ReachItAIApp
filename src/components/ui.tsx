import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { DataStatus } from "@/lib/types";
import type { Tone } from "@/lib/status";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
export { cx };

type BtnVariant = "primary" | "secondary" | "ghost" | "danger";
const BTN: Record<BtnVariant, string> = {
  primary: "bg-brand text-white hover:bg-brand-hover disabled:bg-ink-4",
  secondary: "bg-surface text-ink border border-line-strong hover:bg-subtle disabled:text-ink-4",
  ghost: "text-ink-2 hover:bg-black/[0.04] hover:text-ink disabled:text-ink-4",
  danger: "bg-surface text-critical border border-line-strong hover:bg-critical-soft",
};
const SIZE = { sm: "h-7.5 px-3.5 text-[12.5px] gap-1.5", md: "h-9 px-4 text-[13px] gap-2", lg: "h-11 px-6 text-[14px] gap-2" };

export function buttonClass(variant: BtnVariant = "secondary", size: keyof typeof SIZE = "md", extra?: string) {
  return cx(
    "inline-flex items-center justify-center rounded-full font-medium whitespace-nowrap transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed",
    BTN[variant],
    SIZE[size],
    extra
  );
}

export function Button({ variant = "secondary", size = "md", className, ...rest }: ComponentProps<"button"> & { variant?: BtnVariant; size?: keyof typeof SIZE }) {
  return <button className={buttonClass(variant, size, className)} {...rest} />;
}

export function LinkButton({ variant = "secondary", size = "md", className, ...rest }: ComponentProps<typeof Link> & { variant?: BtnVariant; size?: keyof typeof SIZE }) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />;
}

export function Card({ className, children, ...rest }: ComponentProps<"div">) {
  return (
    <div className={cx("rounded-[20px] border border-line bg-surface shadow-card", className)} {...rest}>
      {children}
    </div>
  );
}

export function CardHeader({ title, description, action }: { title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3">
      <div>
        <h3 className="text-[13.5px] font-semibold">{title}</h3>
        {description && <p className="mt-0.5 text-[12.5px] text-ink-3">{description}</p>}
      </div>
      {action}
    </div>
  );
}

const TONE: Record<Tone, string> = {
  neutral: "bg-subtle text-ink-2 border-line",
  accent: "bg-accent-soft text-accent-ink border-transparent",
  good: "bg-good-soft text-good border-transparent",
  warning: "bg-warning-soft text-warning border-transparent",
  critical: "bg-critical-soft text-critical border-transparent",
};

export function Badge({ tone = "neutral", children, className, dot }: { tone?: Tone; children: ReactNode; className?: string; dot?: boolean }) {
  return (
    <span className={cx("inline-flex items-center gap-1.5 rounded-full border px-2 py-[1px] text-[11.5px] font-medium whitespace-nowrap", TONE[tone], className)}>
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

const DATA: Record<DataStatus, { label: string; cls: string; title: string }> = {
  verified: { label: "Verified", cls: "text-good border-good/30", title: "Confirmed with the publisher" },
  estimate: { label: "Estimate", cls: "text-warning border-warning/30", title: "Estimated, not confirmed" },
  sample: { label: "Sample", cls: "text-ink-3 border-line-strong border-dashed", title: "Sample placeholder data — not verified" },
  missing: { label: "Not provided", cls: "text-ink-4 border-line border-dashed", title: "The publisher has not provided this" },
};

export function DataTag({ status, className }: { status: DataStatus; className?: string }) {
  const d = DATA[status];
  return (
    <span title={d.title} className={cx("inline-flex items-center rounded border px-1 font-mono text-[9.5px] leading-[16px] uppercase tracking-[0.06em]", d.cls, className)}>
      {d.label}
    </span>
  );
}

export function PageHeader({ title, description, actions, eyebrow }: { title: ReactNode; description?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="mb-1.5 text-[12.5px] text-ink-3">{eyebrow}</div>}
        <h1 className="font-display text-[26px] leading-tight">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-[13.5px] text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Page({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return <div className={cx("rise aurora-wash mx-auto w-full px-5 py-8 sm:px-8 sm:py-12", wide ? "max-w-[1280px]" : "max-w-[1080px]")}>{children}</div>;
}

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      {icon && <div className="aurora grain relative mb-4 grid h-10 w-10 place-items-center overflow-hidden rounded-xl text-white shadow-card"><span className="relative z-10">{icon}</span></div>}
      <h3 className="text-[14.5px] font-semibold">{title}</h3>
      <p className="mt-1 max-w-sm text-[13px] text-ink-3">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="font-mono text-[10.5px] tracking-[0.06em] text-ink-3 uppercase">{label}</div>
      <div className="tnum mt-1.5 truncate text-[24px] leading-tight font-semibold tracking-[-0.02em]">{value}</div>
      {hint && <div className="mt-0.5 text-[12px] text-ink-3">{hint}</div>}
    </div>
  );
}

export function Monogram({ text, color, size = 32 }: { text: string; color: string; size?: number }) {
  return (
    <span
      aria-hidden
      className="grid shrink-0 place-items-center rounded-md font-semibold tracking-tight text-white"
      style={{ background: color, width: size, height: size, fontSize: text.length > 2 ? size * 0.3 : size * 0.36 }}
    >
      {text}
    </span>
  );
}

export function Label({ children, hint, htmlFor }: { children: ReactNode; hint?: ReactNode; htmlFor?: string }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 block text-[13px] font-medium text-ink">
      {children}
      {hint && <span className="ml-1.5 font-normal text-ink-3">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "h-10 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-[13.5px] text-ink placeholder:text-ink-4 transition-shadow focus:border-ink focus:outline-none focus:ring-3 focus:ring-black/5";

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={cx(inputClass, props.className)} />;
}

export function Select(props: ComponentProps<"select">) {
  return <select {...props} className={cx(inputClass, "appearance-auto pr-2", props.className)} />;
}

export function SampleNotice({ children }: { children?: ReactNode }) {
  return (
    <div className="flex items-start gap-2 rounded-xl border border-dashed border-line-strong bg-surface/60 px-3.5 py-2.5 text-[12.5px] text-ink-2">
      <span className="mt-[3px] inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-ink-3" />
      <span>{children ?? "Publication profiles and rates in this workspace are sample data, not verified with publishers."}</span>
    </div>
  );
}

export function ScoreMeter({ score, className }: { score: number; className?: string }) {
  return (
    <div className={cx("flex items-center gap-2", className)} title={`Match score ${score} of 100`}>
      <div className="h-1.5 w-14 overflow-hidden rounded-full bg-subtle">
        <div className="grow-x h-full rounded-full bg-accent" style={{ width: `${Math.max(4, score)}%` }} />
      </div>
      <span className="tnum text-[12px] font-medium text-ink-2">{score}</span>
    </div>
  );
}
