"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import { Aurora } from "./Aurora";

const SEEN_KEY = "reachit.welcome.seen";

/** First-visit welcome card: aurora panel on the left, intro copy on the right. */
export function WelcomeModal() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!localStorage.getItem(SEEN_KEY)) setOpen(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function close() {
    localStorage.setItem(SEEN_KEY, "1");
    setOpen(false);
  }

  function start() {
    close();
    router.push("/planner/new");
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true" aria-labelledby="welcome-title">
      <div className="welcome-fade absolute inset-0 bg-canvas/70 backdrop-blur-sm" onClick={close} />
      <div className="welcome-pop relative flex w-full max-w-[560px] flex-col gap-5 rounded-[22px] bg-surface p-3 shadow-[0_24px_60px_-20px_rgba(20,20,30,0.22),0_2px_8px_rgba(20,20,30,0.05)] sm:flex-row sm:gap-6">
        <Aurora className="h-44 shrink-0 rounded-[14px] sm:h-auto sm:min-h-[340px] sm:w-[250px]" />

        <div className="flex min-w-0 flex-1 flex-col px-2 pb-2 sm:py-3 sm:pr-3 sm:pl-0">
          <button
            onClick={close}
            aria-label="Close"
            className="absolute top-4 right-4 rounded-full p-1 text-ink-4 transition-colors hover:bg-black/5 hover:text-ink-2"
          >
            <X size={15} />
          </button>
          <p className="text-[15px] text-ink-3">Welcome to ReachIt.io</p>
          <h2 id="welcome-title" className="mt-2 text-[17px] leading-snug font-medium tracking-[-0.01em] text-ink">
            Tell us who you want to reach. We&apos;ll figure out where, how, and how much to advertise.
          </h2>

          <div className="mt-6 flex items-center justify-between gap-3 sm:mt-auto">
            <span className="rounded-full bg-subtle px-4 py-2 text-[13px] text-ink-2">AI media planning</span>
            <button
              onClick={start}
              aria-label="Start a media plan"
              className="grid h-10 w-10 place-items-center rounded-full bg-brand text-white transition-transform hover:scale-105 hover:bg-brand-hover"
            >
              <ArrowRight size={17} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
