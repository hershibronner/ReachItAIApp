import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { HeroBanner } from "@/components/planner/HeroBanner";
import { read } from "@/lib/db";
import { PUBLICATIONS } from "@/lib/publications";
import { MARKETS } from "@/lib/taxonomy";
import { Card, EmptyState } from "@/components/ui";
import { PlanList } from "@/components/planner/PlanList";
import { AudiencePreview, BudgetPreview } from "@/components/planner/HeroPreviews";

export const dynamic = "force-dynamic";

function Option({ href, n, title, body, cta, preview }: { href: string; n: string; title: string; body: string; cta: string; preview: React.ReactNode }) {
  return (
    <Card className="flex flex-col overflow-hidden p-2">
      <div className="px-5 pt-5 pb-6">
        <div className="font-mono text-[11px] tracking-[0.06em] text-ink-3 uppercase">Option {n}</div>
        <h2 className="mt-2 text-[19px] font-semibold tracking-[-0.02em]">{title}</h2>
        <p className="mt-1.5 max-w-md text-[13.5px] leading-relaxed text-ink-2">{body}</p>
        <Link
          href={href}
          className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-brand px-5 text-[13.5px] font-medium text-white transition-colors hover:bg-brand-hover"
        >
          {cta} <ArrowRight size={15} />
        </Link>
      </div>
      <div className="mt-auto rounded-[16px] bg-panel p-5 sm:p-7">{preview}</div>
    </Card>
  );
}

export default function PlannerHome() {
  const { plans } = read();
  return (
    <div className="rise mx-auto w-full max-w-[1120px] px-5 py-10 sm:px-8 sm:py-14">
      <HeroBanner pubs={PUBLICATIONS.length} markets={MARKETS.length} />

      <div className="mt-12 font-mono text-[11px] tracking-[0.06em] text-ink-3 uppercase">Choose a starting point</div>
      <h2 className="mt-2 text-[24px] leading-tight font-semibold tracking-[-0.025em]">How would you like to get started?</h2>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Option
          href="/planner/new?path=budget"
          n="A"
          title="I have a budget"
          body="Enter what you want to spend. ReachIt AI chooses the publications that reach your customers and splits the budget between them, explaining each line."
          cta="Plan with my budget"
          preview={<BudgetPreview />}
        />
        <Option
          href="/planner/new?path=audience"
          n="B"
          title="I know who I want to reach"
          body="Describe your audience in plain words. ReachIt AI finds the publications they read, recommends formats and frequency, and proposes a budget you can adjust."
          cta="Start with my audience"
          preview={<AudiencePreview />}
        />
      </div>

      <section className="mt-14">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em]">Your media plans</h2>
          {plans.length > 1 && <span className="text-[12.5px] text-ink-3">Select two or more to compare</span>}
        </div>
        {plans.length ? (
          <PlanList plans={plans} />
        ) : (
          <Card>
            <EmptyState icon={<Compass size={18} />} title="No plans yet" description="Your saved and approved media plans will appear here. Pick an option above to create your first one." />
          </Card>
        )}
      </section>
    </div>
  );
}
