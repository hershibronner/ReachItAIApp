"use client";
import { useRef, useState } from "react";
import { UploadCloud, Loader2 } from "lucide-react";
import type { Asset } from "@/lib/types";
import { cx } from "./ui";

function imageSize(file: File): Promise<{ width: number; height: number } | null> {
  if (!file.type.startsWith("image/")) return Promise.resolve(null);
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({ width: img.naturalWidth, height: img.naturalHeight });
      URL.revokeObjectURL(url);
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}

export async function uploadFile(file: File): Promise<Asset> {
  const fd = new FormData();
  fd.append("file", file);
  const size = await imageSize(file);
  if (size) {
    fd.append("width", String(size.width));
    fd.append("height", String(size.height));
  }
  const res = await fetch("/api/files", { method: "POST", body: fd });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Upload failed");
  return data;
}

export function Uploader({ onUploaded, compact }: { onUploaded: (a: Asset) => void; compact?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(0);
  const [error, setError] = useState<string | null>(null);

  async function handle(files: FileList | null) {
    if (!files?.length) return;
    setError(null);
    setBusy(files.length);
    for (const f of Array.from(files)) {
      try {
        onUploaded(await uploadFile(f));
      } catch (e) {
        setError(`${f.name}: ${(e as Error).message}`);
      }
      setBusy((b) => b - 1);
    }
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => ref.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && ref.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          handle(e.dataTransfer.files);
        }}
        className={cx(
          "flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed text-center transition-colors focus-visible:ring-3 focus-visible:ring-accent/20 focus-visible:outline-none",
          compact ? "px-4 py-5" : "px-6 py-10",
          over ? "border-accent bg-accent-soft/50" : "border-line-strong bg-subtle/40 hover:border-ink-4"
        )}
      >
        {busy > 0 ? <Loader2 size={20} className="animate-spin text-ink-3" /> : <UploadCloud size={20} className="text-ink-3" />}
        <div className="mt-2 text-[13px] font-medium">{busy > 0 ? "Uploading…" : "Drop your ad here, or click to browse"}</div>
        <div className="mt-0.5 text-[12px] text-ink-3">PDF, JPG or PNG · up to 25 MB</div>
        <input ref={ref} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/*" className="hidden" onChange={(e) => handle(e.target.files)} />
      </div>
      {error && <p className="mt-2 text-[12.5px] text-critical">{error}</p>}
    </div>
  );
}
