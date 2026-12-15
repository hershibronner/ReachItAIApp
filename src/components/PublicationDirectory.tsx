"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { PUBLICATIONS } from "@/lib/publications";
import { AUDIENCES, MARKETS, REGIONS, audienceName, marketName } from "@/lib/taxonomy";
import { usd } from "@/lib/format";
import { Badge, Card, Input, Monogram, Select } from "@/components/ui";

const FREQ = { weekly: "Weekly", biweekly: "Biweekly", monthly: "Monthly" };

export function PublicationDirectory() {
  const [q, setQ] = useState("");
  const [market, setMarket] = useState("");
  const [audience, setAudience] = useState("");
  const list = useMemo(
    () =>
      PUBLICATIONS.filter((p) => {
        if (q && !`${p.name} ${p.description}`.toLowerCase().includes(q.toLowerCase())) return false;
        if (market && !p.distribution.national && !p.distribution.primary.includes(market) && !p.distribution.secondary.includes(market)) return false;
        if (audience && !p.audiences.some((a) => a.tag === audience)) return false;
        return true;
      }),
    [q, market, audience]
  );
  return (
    <>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search size={14} className="absolute top-1/2 left-3 -translate-y-1/2 text-ink-4" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search publications" className="pl-8" aria-label="Search publications" />
        </div>
        <Select value={market} onChange={(e) => setMarket(e.target.value)} className="sm:w-52" aria-label="Filter by market">
          <option value="">All markets</option>
          {REGIONS.map((r) => (
            <optgroup key={r.id} label={r.name}>
              {MARKETS.filter((m) => m.region === r.id).map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </optgroup>
          ))}
        </Select>
        <Select value={audience} onChange={(e) => setAudience(e.target.value)} className="sm:w-56" aria-label="Filter by audience">
          <option value="">All audiences</option>
          {AUDIENCES.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </Select>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {list.map((p) => {
          const prices = p.formats.map((f) => f.price).filter((x): x is number => x != null);
          const markets = p.distribution.national ? ["Wide distribution"] : p.distribution.primary.map(marketName);
          return (
            <Link key={p.id} href={`/publications/${p.id}`} className="group">
              <Card className="h-full p-5 transition-shadow group-hover:shadow-pop">
                <div className="flex items-start gap-3">
                  <Monogram text={p.monogram} color={p.brandColor} size={36} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-[14px] font-semibold">{p.name}</span>
                      {p.fictional && <Badge>Fictional</Badge>}
                    </div>
                    <div className="text-[12.5px] text-ink-3 capitalize">
                      {FREQ[p.frequency]} {p.kind}
                    </div>
                  </div>
                </div>
                <p className="mt-3 line-clamp-2 text-[12.5px] text-ink-2">{p.description}</p>
                <dl className="mt-4 space-y-1.5 text-[12.5px]">
                  <div className="flex gap-2">
                    <dt className="w-20 shrink-0 text-ink-3">Core area</dt>
                    <dd className="truncate">
                      {markets.slice(0, 3).join(", ")}
                      {markets.length > 3 ? ` +${markets.length - 3}` : ""}
                    </dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="w-20 shrink-0 text-ink-3">Readers</dt>
                    <dd className="truncate">{p.audiences.filter((a) => a.strength === "primary").map((a) => audienceName(a.tag)).join(", ")}</dd>
                  </div>
                  <div className="flex gap-2">
                    <dt className="w-20 shrink-0 text-ink-3">Rates</dt>
                    <dd className="tnum">
                      {usd(Math.min(...prices))} – {usd(Math.max(...prices))} <span className="text-ink-3">sample</span>
                    </dd>
                  </div>
                </dl>
              </Card>
            </Link>
          );
        })}
        {!list.length && <p className="col-span-full py-10 text-center text-[13px] text-ink-3">No publications match these filters.</p>}
      </div>
    </>
  );
}
