"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { FolderOpen, Trash2, Lock } from "lucide-react";
import type { Asset } from "@/lib/types";
import { bytes, date } from "@/lib/format";
import { Card, EmptyState } from "@/components/ui";
import { Uploader } from "./Uploader";
import { Thumb } from "./campaign/CampaignWorkspace";

export function FileLibrary({ assets: initial, usage, locked }: { assets: Asset[]; usage: Record<string, string[]>; locked: string[] }) {
  const [assets, setAssets] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function remove(a: Asset) {
    if (!confirm(`Delete ${a.name}? This can't be undone.`)) return;
    const res = await fetch(`/api/files/${a.id}`, { method: "DELETE" });
    if (!res.ok) return setError((await res.json()).error);
    setAssets(assets.filter((x) => x.id !== a.id));
    router.refresh();
  }

  return (
    <div className="mt-6 space-y-6">
      <Uploader onUploaded={(a) => setAssets((xs) => [a, ...xs])} />
      {error && <p className="text-[13px] text-critical">{error}</p>}
      {assets.length ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {assets.map((a) => (
            <Card key={a.id} className="overflow-hidden">
              <a href={`/api/files/${a.id}`} target="_blank" className="block aspect-[4/3] bg-subtle">
                {a.mime.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/api/files/${a.id}`} alt={a.name} className="h-full w-full object-contain" />
                ) : (
                  <div className="grid h-full place-items-center">
                    <Thumb asset={a} size={56} />
                  </div>
                )}
              </a>
              <div className="flex items-start gap-2 border-t border-line px-3.5 py-3">
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium" title={a.name}>
                    {a.name}
                  </div>
                  <div className="text-[11.5px] text-ink-3">
                    {bytes(a.size)}
                    {a.width ? ` · ${a.width}×${a.height}px` : a.pdfPageInches ? ` · ${a.pdfPageInches.w}×${a.pdfPageInches.h} in` : ""} · {date(a.createdAt)}
                  </div>
                  {usage[a.id] && <div className="mt-1 truncate text-[11.5px] text-ink-2">Used in {usage[a.id].join(", ")}</div>}
                </div>
                {locked.includes(a.id) ? (
                  <span title="Submitted to a publication — kept for the record" className="p-1 text-ink-4">
                    <Lock size={14} />
                  </span>
                ) : (
                  <button aria-label={`Delete ${a.name}`} onClick={() => remove(a)} className="rounded p-1 text-ink-3 hover:bg-critical-soft hover:text-critical">
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <EmptyState icon={<FolderOpen size={18} />} title="No files yet" description="Upload ad creative here or from a campaign. PDFs and high-resolution images work best for print." />
        </Card>
      )}
    </div>
  );
}
