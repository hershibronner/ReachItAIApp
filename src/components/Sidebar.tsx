"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AIBadge, Aurora } from "./Aurora";
import { LayoutGrid, Compass, Newspaper, Megaphone, Send, FolderOpen, Settings, Menu, X, Sparkles, ArrowRight } from "lucide-react";

const NAV = [
  { href: "/planner", label: "Media Planner", icon: Compass },
  { href: "/dashboard", label: "Dashboard", icon: LayoutGrid },
  { href: "/publications", label: "Publications", icon: Newspaper },
  { href: "/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/distribution", label: "Distribution", icon: Send },
  { href: "/files", label: "Files & Assets", icon: FolderOpen },
];

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const item = (href: string, label: string, Icon: typeof Compass) => {
    const active = path === href || path.startsWith(href + "/");
    return (
      <Link
        key={href}
        href={href}
        onClick={onNavigate}
        className={`flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-[13px] font-medium transition-colors ${
          active ? "bg-surface text-ink shadow-card ring-1 ring-line" : "text-ink-2 hover:bg-black/[0.035] hover:text-ink"
        }`}
      >
        <Icon size={15} strokeWidth={1.8} className={active ? "text-accent" : "text-ink-3"} />
        {label}
        {href === "/planner" && <AIBadge className="ml-auto" />}
      </Link>
    );
  };
  return (
    <nav className="flex flex-1 flex-col gap-0.5">
      {NAV.map((n) => item(n.href, n.label, n.icon))}
      <div className="mt-auto pt-4">{item("/settings", "Settings", Settings)}</div>
    </nav>
  );
}

function Brand() {
  return (
    <Link href="/planner" className="flex items-center gap-2 px-2.5">
      <svg viewBox="0 0 32 32" className="h-7 w-7 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="7" fill="#F2F2F0" />
        <path d="M12 7.5 21.5 16 12 24.5" fill="none" stroke="#2A2724" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-[15px] font-semibold tracking-[-0.02em]">ReachIt<span className="text-ink-3">.io</span></span>
    </Link>
  );
}

export function Sidebar() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[232px] shrink-0 flex-col gap-6 border-r border-line bg-canvas px-3 py-4 md:flex">
        <Brand />
        <NavList />
        <Link href="/planner/new" className="group mx-1 block">
          <Aurora className="rounded-xl p-3 text-white shadow-card transition-transform group-hover:-translate-y-0.5" binary={false}>
            <div className="flex items-center gap-1.5 text-[12.5px] font-semibold"><Sparkles size={13} strokeWidth={2.2} />Plan with AI</div>
            <p className="mt-1 text-[11.5px] leading-snug text-white/85">Describe who you want to reach and get a plan in seconds.</p>
            <span className="mt-2 inline-flex items-center gap-1 text-[11.5px] font-medium">New plan<ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" /></span>
          </Aurora>
        </Link>
        <p className="px-2.5 text-[11px] leading-snug text-ink-3">Demo workspace · sample publication data</p>
      </aside>
      <div className="fixed inset-x-0 top-0 z-30 flex h-12 items-center justify-between border-b border-line bg-canvas/95 px-3 backdrop-blur md:hidden">
        <Brand />
        <button aria-label="Open menu" onClick={() => setOpen(true)} className="rounded-md p-1.5 text-ink-2 hover:bg-black/5">
          <Menu size={18} />
        </button>
      </div>
      <div className="h-12 md:hidden" />
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/20" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-64 flex-col gap-6 bg-canvas px-3 py-4 shadow-pop">
            <div className="flex items-center justify-between">
              <Brand />
              <button aria-label="Close menu" onClick={() => setOpen(false)} className="rounded-md p-1.5 text-ink-2 hover:bg-black/5">
                <X size={18} />
              </button>
            </div>
            <NavList onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
